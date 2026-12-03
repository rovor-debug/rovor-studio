"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const initial={name:"",email:"",organization:"",projectType:"Residential architecture",location:"",budget:"",language:"English",timeline:"",brief:""};
const messages={
 en:{name:"Full name",email:"Email address",org:"Company / organization",optional:"Optional",type:"Project type",location:"Project location",budget:"Estimated budget",language:"Preferred language",timeline:"Expected timeline",brief:"Project brief",file:"Supporting file",fileHelp:"Optional · PDF, JPG, PNG or WebP · Max 5 MB",city:"City, country",budgetHint:"Range and currency, if known",timelineHint:"e.g. Starting in spring 2027",briefHint:"Tell us about the project, its goals, scope, and the support you are looking for.",privacy:"Your details will only be used to respond to this enquiry. Do not include confidential or sensitive information.",send:"Send project enquiry",success:"Thank you. Your enquiry has been sent to ROVOR.",selected:"Selected file",types:["Residential architecture","Interior architecture","Commercial / hospitality","Spatial strategy","3D visualization","Other"]},
 fa:{name:"نام و نام خانوادگی",email:"نشانی ایمیل",org:"شرکت / سازمان",optional:"اختیاری",type:"نوع پروژه",location:"موقعیت پروژه",budget:"بودجه‌ی تقریبی",language:"زبان ترجیحی",timeline:"زمان‌بندی موردنظر",brief:"شرح پروژه",file:"فایل‌های تکمیلی",fileHelp:"اختیاری · PDF، JPG، PNG یا WebP · حداکثر ۵ مگابایت",city:"شهر، کشور",budgetHint:"در صورت امکان، بازه و واحد پول",timelineHint:"برای مثال: آغاز از بهار ۱۴۰۶",briefHint:"درباره‌ی پروژه، هدف‌ها، محدوده‌ی خدمات و انتظارات خود توضیح دهید.",privacy:"اطلاعات شما فقط برای پاسخ‌گویی به این درخواست استفاده می‌شود. لطفاً اطلاعات محرمانه یا حساس ارسال نکنید.",send:"ارسال درخواست پروژه",success:"سپاسگزاریم. درخواست شما برای روور ارسال شد.",selected:"فایل انتخاب‌شده",types:["معماری مسکونی","معماری داخلی","تجاری / مهمان‌نوازی","راهبرد فضایی","تصویرسازی سه‌بعدی","سایر"]}
};
const typeValues=["Residential architecture","Interior architecture","Commercial / hospitality","Spatial strategy","3D visualization","Other"];

export default function ProjectEnquiryForm(){
 const isFa=(usePathname()||"").startsWith("/fa"),t=messages[isFa?"fa":"en"];
 const [values,setValues]=useState({...initial,language:isFa?"فارسی":"English"});
 const [file,setFile]=useState(null),[sent,setSent]=useState(false);
 useEffect(()=>{if(new URLSearchParams(window.location.search).get("sent")==="1"){setSent(true);window.history.replaceState({},"",window.location.pathname);}},[]);
 function update(event){const {name,value}=event.target;setValues(current=>({...current,[name]:value}));}
 return <form className="enquiry-form" action="https://formsubmit.co/Gp.rovor@gmail.com" method="POST" encType="multipart/form-data" lang={isFa?"fa":"en"} dir={isFa?"rtl":"ltr"}>
  <input type="hidden" name="_subject" value="New ROVOR project enquiry"/>
  <input type="hidden" name="_template" value="table"/>
  <input type="hidden" name="_next" value={`https://rovorarchitecture.vercel.app${isFa?"/fa/contact":"/contact"}?sent=1`}/>
  <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="enquiry-form__trap" aria-hidden="true"/>
  <div className="enquiry-form__grid">
   <label>{t.name} <span>*</span><input name="name" value={values.name} onChange={update} required maxLength={120} autoComplete="name"/></label>
   <label>{t.email} <span>*</span><input name="email" type="email" value={values.email} onChange={update} required maxLength={254} autoComplete="email"/></label>
   <label>{t.org} <small>{t.optional}</small><input name="organization" value={values.organization} onChange={update} maxLength={160} autoComplete="organization"/></label>
   <label>{t.type} <span>*</span><select name="projectType" value={values.projectType} onChange={update} required>{typeValues.map((value,index)=><option key={value} value={value}>{t.types[index]}</option>)}</select></label>
   <label>{t.location} <span>*</span><input name="location" value={values.location} onChange={update} required maxLength={160} placeholder={t.city}/></label>
   <label>{t.budget} <small>{t.optional}</small><input name="budget" value={values.budget} onChange={update} maxLength={100} placeholder={t.budgetHint}/></label>
   <label>{t.language}<select name="language" value={values.language} onChange={update}><option>English</option><option>فارسی</option></select></label>
   <label>{t.timeline} <small>{t.optional}</small><input name="timeline" value={values.timeline} onChange={update} maxLength={120} placeholder={t.timelineHint}/></label>
  </div>
  <label className="enquiry-form__brief">{t.brief} <span>*</span><textarea name="brief" value={values.brief} onChange={update} required minLength={20} maxLength={5000} rows={6} placeholder={t.briefHint}/></label>
  <label className="enquiry-form__file">{t.file} <small>{t.fileHelp}</small><input type="file" name="attachment" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" onChange={event=>setFile(event.target.files?.[0]||null)}/>{file?<small>{t.selected}: {file.name}</small>:null}</label>
  <div className="enquiry-form__submit"><p>{t.privacy}</p><button type="submit">{t.send} <span>{isFa?"↖":"↗"}</span></button></div>
  {sent?<p className="enquiry-form__message enquiry-form__message--success" role="status">{t.success}</p>:null}
 </form>;
}
