"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

const initial={name:"",email:"",organization:"",projectType:"Residential architecture",location:"",budget:"",language:"English",timeline:"",brief:""};
const types=["Residential architecture","Interior architecture","Commercial / hospitality","Spatial strategy","3D visualization","Other"];
const copy={
 en:{name:"Full name",email:"Email address",org:"Company / organization",optional:"Optional",type:"Project type",location:"Project location",budget:"Estimated budget",language:"Preferred language",timeline:"Expected timeline",brief:"Project brief",file:"Supporting file",fileHelp:"Optional · PDF, JPG, PNG or WebP · Max 5 MB",city:"City, country",budgetHint:"Range and currency, if known",timelineHint:"e.g. Starting in spring 2027",briefHint:"Tell us about the project, its goals, scope, and the support you are looking for.",privacy:"Your details will only be used to respond to this enquiry. Do not include confidential or sensitive information.",send:"Send project enquiry",sending:"Sending…",success:"Thank you. Your enquiry has been received by ROVOR.",error:"We could not submit your enquiry. Please try again or email the studio directly.",fileError:"Please choose a PDF, JPG, PNG or WebP file no larger than 5 MB.",required:"Please complete all required fields and provide a project brief of at least 20 characters.",selected:"Selected file",types},
 fa:{name:"نام و نام خانوادگی",email:"نشانی ایمیل",org:"شرکت / سازمان",optional:"اختیاری",type:"نوع پروژه",location:"موقعیت پروژه",budget:"بودجه‌ی تقریبی",language:"زبان ترجیحی",timeline:"زمان‌بندی موردنظر",brief:"شرح پروژه",file:"فایل‌های تکمیلی",fileHelp:"اختیاری · PDF، JPG، PNG یا WebP · حداکثر ۵ مگابایت",city:"شهر، کشور",budgetHint:"در صورت امکان، بازه و واحد پول",timelineHint:"برای مثال: آغاز از بهار ۱۴۰۶",briefHint:"درباره‌ی پروژه، هدف‌ها، محدوده‌ی خدمات و انتظارات خود توضیح دهید.",privacy:"اطلاعات شما فقط برای پاسخ‌گویی به این درخواست استفاده می‌شود. لطفاً اطلاعات محرمانه یا حساس ارسال نکنید.",send:"ارسال درخواست پروژه",sending:"در حال ارسال…",success:"سپاسگزاریم. درخواست شما با موفقیت به روور رسید.",error:"ارسال درخواست انجام نشد. لطفاً دوباره تلاش کنید یا مستقیماً به استودیو ایمیل بزنید.",fileError:"لطفاً یک فایل PDF، JPG، PNG یا WebP با حجم حداکثر ۵ مگابایت انتخاب کنید.",required:"لطفاً فیلدهای ضروری را کامل کنید و شرح پروژه را حداقل در ۲۰ نویسه بنویسید.",selected:"فایل انتخاب‌شده",types:["معماری مسکونی","معماری داخلی","تجاری / مهمان‌نوازی","راهبرد فضایی","تصویرسازی سه‌بعدی","سایر"]}
};

export default function ProjectEnquiryForm(){
 const isFa=(usePathname()||"").startsWith("/fa"),t=copy[isFa?"fa":"en"];
 const [values,setValues]=useState({...initial,language:isFa?"فارسی":"English"});
 const [file,setFile]=useState(null),[state,setState]=useState("idle"),[message,setMessage]=useState("");
 const supabase=()=>createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
 function update(e){const {name,value}=e.target;setValues(v=>({...v,[name]:value}));}
 async function submit(e){
  e.preventDefault(); if(state==="sending")return;
  if(e.currentTarget.elements.website_url?.value.trim()){setState("success");setMessage(t.success);return;}
  if(!values.name.trim()||!values.email.trim()||!values.projectType||!values.location.trim()||values.brief.trim().length<20){setState("error");setMessage(t.required);return;}
  if(file&&(file.size>5*1024*1024||!["application/pdf","image/jpeg","image/png","image/webp"].includes(file.type))){setState("error");setMessage(t.fileError);return;}
  setState("sending");setMessage("");
  try{
   const client=supabase();let attachment=null;
   if(file){
    const safeName=file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g,"-").slice(-100)||"attachment";
    const path="incoming/"+crypto.randomUUID()+"-"+safeName;
    const {error:uploadError}=await client.storage.from("rovor-enquiries").upload(path,file,{contentType:file.type,cacheControl:"3600",upsert:false});
    if(uploadError)throw uploadError;
    attachment={attachment_path:path,attachment_name:file.name,attachment_type:file.type,attachment_size:file.size};
   }
   const {error}=await client.from("project_enquiries").insert({
    name:values.name.trim(),email:values.email.trim(),organization:values.organization.trim()||null,
    project_type:values.projectType,location:values.location.trim(),budget:values.budget.trim()||null,
    language:values.language,timeline:values.timeline.trim()||null,brief:values.brief.trim(),...attachment
   });
   if(error){if(attachment?.attachment_path)await client.storage.from("rovor-enquiries").remove([attachment.attachment_path]);throw error;}
   setState("success");setMessage(t.success);setValues({...initial,language:isFa?"فارسی":"English"});setFile(null);
   const input=e.currentTarget.querySelector('input[type="file"]');if(input)input.value="";
  }catch(err){console.error("ROVOR enquiry submission failed",err);setState("error");setMessage(t.error);}
 }
 return <form className="enquiry-form" onSubmit={submit} lang={isFa?"fa":"en"} dir={isFa?"rtl":"ltr"}>
  <div className="enquiry-form__trap" aria-hidden="true"><label>Leave this field empty<input name="website_url" tabIndex={-1} autoComplete="off"/></label></div>
  <div className="enquiry-form__grid">
   <label>{t.name} <span>*</span><input name="name" value={values.name} onChange={update} required maxLength={120} autoComplete="name"/></label>
   <label>{t.email} <span>*</span><input name="email" type="email" value={values.email} onChange={update} required maxLength={254} autoComplete="email"/></label>
   <label>{t.org} <small>{t.optional}</small><input name="organization" value={values.organization} onChange={update} maxLength={160} autoComplete="organization"/></label>
   <label>{t.type} <span>*</span><select name="projectType" value={values.projectType} onChange={update} required>{types.map((v,i)=><option key={v} value={v}>{t.types[i]}</option>)}</select></label>
   <label>{t.location} <span>*</span><input name="location" value={values.location} onChange={update} required maxLength={160} placeholder={t.city}/></label>
   <label>{t.budget} <small>{t.optional}</small><input name="budget" value={values.budget} onChange={update} maxLength={100} placeholder={t.budgetHint}/></label>
   <label>{t.language}<select name="language" value={values.language} onChange={update}><option>English</option><option>فارسی</option></select></label>
   <label>{t.timeline} <small>{t.optional}</small><input name="timeline" value={values.timeline} onChange={update} maxLength={120} placeholder={t.timelineHint}/></label>
  </div>
  <label className="enquiry-form__brief">{t.brief} <span>*</span><textarea name="brief" value={values.brief} onChange={update} required minLength={20} maxLength={5000} rows={6} placeholder={t.briefHint}/></label>
  <label className="enquiry-form__file">{t.file} <small>{t.fileHelp}</small><input type="file" name="attachment" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" onChange={e=>setFile(e.target.files?.[0]||null)}/>{file?<small>{t.selected}: {file.name}</small>:null}</label>
  <div className="enquiry-form__submit"><p>{t.privacy}</p><button type="submit" disabled={state==="sending"}>{state==="sending"?t.sending:t.send} <span>{isFa?"↖":"↗"}</span></button></div>
  {message?<p className={`enquiry-form__message enquiry-form__message--${state}`} role="status" aria-live="polite">{message}</p>:null}
 </form>;
}
