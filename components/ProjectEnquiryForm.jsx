"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

const BUCKET = "rovor-enquiries";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const initial = {
  name: "", email: "", organization: "", projectType: "Residential architecture",
  location: "", budget: "", language: "English", timeline: "", brief: "",
};
const messages = {
  en: {
    name: "Full name", email: "Email address", org: "Company / organization", optional: "Optional",
    type: "Project type", location: "Project location", budget: "Estimated budget",
    language: "Preferred language", timeline: "Expected timeline", brief: "Project brief",
    file: "Supporting file", fileHelp: "Optional · PDF, JPG, PNG or WebP · Max 5 MB",
    city: "City, country", budgetHint: "Range and currency, if known",
    timelineHint: "e.g. Starting in spring 2027",
    briefHint: "Tell us about the project, its goals, scope, and the support you are looking for.",
    privacy: "Your details will only be used to respond to this enquiry. Do not include confidential or sensitive information.",
    send: "Send project enquiry", sending: "Sending…",
    success: "Thank you. Your enquiry has been received by ROVOR.",
    error: "We could not submit your enquiry. Please try again or email Gp.rovor@gmail.com directly.",
    fileError: "Please choose a PDF, JPG, PNG or WebP file smaller than 5 MB.",
    types: ["Residential architecture", "Interior architecture", "Commercial / hospitality", "Spatial strategy", "3D visualization", "Other"],
  },
  fa: {
    name: "نام و نام خانوادگی", email: "نشانی ایمیل", org: "شرکت / سازمان", optional: "اختیاری",
    type: "نوع پروژه", location: "موقعیت پروژه", budget: "بودجه‌ی تقریبی",
    language: "زبان ترجیحی", timeline: "زمان‌بندی موردنظر", brief: "شرح پروژه",
    file: "فایل‌های تکمیلی", fileHelp: "اختیاری · PDF، JPG، PNG یا WebP · حداکثر ۵ مگابایت",
    city: "شهر، کشور", budgetHint: "در صورت امکان، بازه و واحد پول",
    timelineHint: "برای مثال: آغاز از بهار ۱۴۰۶",
    briefHint: "درباره‌ی پروژه، هدف‌ها، محدوده‌ی خدمات و انتظارات خود توضیح دهید.",
    privacy: "اطلاعات شما فقط برای پاسخ‌گویی به این درخواست استفاده می‌شود. لطفاً اطلاعات محرمانه یا حساس ارسال نکنید.",
    send: "ارسال درخواست پروژه", sending: "در حال ارسال…",
    success: "سپاسگزاریم. درخواست شما با موفقیت در روور ثبت شد.",
    error: "ارسال درخواست انجام نشد. دوباره تلاش کنید یا مستقیماً به Gp.rovor@gmail.com ایمیل بزنید.",
    fileError: "لطفاً یک فایل PDF، JPG، PNG یا WebP کوچک‌تر از ۵ مگابایت انتخاب کنید.",
    types: ["معماری مسکونی", "معماری داخلی", "تجاری / مهمان‌نوازی", "راهبرد فضایی", "تصویرسازی سه‌بعدی", "سایر"],
  },
};
const typeValues = ["Residential architecture", "Interior architecture", "Commercial / hospitality", "Spatial strategy", "3D visualization", "Other"];

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("The enquiry service is not configured.");
  return createBrowserClient(url, key);
}

export default function ProjectEnquiryForm() {
  const isFa = (usePathname() || "").startsWith("/fa");
  const t = messages[isFa ? "fa" : "en"];
  const [values, setValues] = useState({ ...initial, language: isFa ? "فارسی" : "English" });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [success, setSuccess] = useState(false);

  function update(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    if (file && (!ALLOWED_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE)) {
      setStatus(t.fileError);
      return;
    }
    setBusy(true);
    setStatus("");
    setSuccess(false);
    let uploadedPath = null;
    try {
      const supabase = getSupabase();
      if (file) {
        const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
        uploadedPath = `incoming/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from(BUCKET).upload(uploadedPath, file, {
          contentType: file.type,
          cacheControl: "3600",
          upsert: false,
        });
        if (uploadError) throw uploadError;
      }

      const { error: insertError } = await supabase.from("project_enquiries").insert({
        name: values.name.trim(),
        email: values.email.trim(),
        organization: values.organization.trim() || null,
        project_type: values.projectType,
        location: values.location.trim(),
        budget: values.budget.trim() || null,
        language: values.language,
        timeline: values.timeline.trim() || null,
        brief: values.brief.trim(),
        attachment_path: uploadedPath,
        attachment_name: file?.name || null,
        attachment_type: file?.type || null,
        attachment_size: file?.size || null,
      });
      if (insertError) throw insertError;

      setSuccess(true);
      setStatus(t.success);
      setValues({ ...initial, language: isFa ? "فارسی" : "English" });
      setFile(null);
      event.currentTarget.reset();
    } catch (error) {
      if (uploadedPath) {
        try { await getSupabase().storage.from(BUCKET).remove([uploadedPath]); } catch {}
      }
      console.error("ROVOR enquiry submission failed:", error);
      setStatus(t.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="enquiry-form" onSubmit={handleSubmit} lang={isFa ? "fa" : "en"} dir={isFa ? "rtl" : "ltr"}>
      <div className="enquiry-form__grid">
        <label>{t.name} <span>*</span><input name="name" value={values.name} onChange={update} required minLength={2} maxLength={120} autoComplete="name" disabled={busy} /></label>
        <label>{t.email} <span>*</span><input name="email" type="email" value={values.email} onChange={update} required maxLength={254} autoComplete="email" disabled={busy} /></label>
        <label>{t.org} <small>{t.optional}</small><input name="organization" value={values.organization} onChange={update} maxLength={160} autoComplete="organization" disabled={busy} /></label>
        <label>{t.type} <span>*</span><select name="projectType" value={values.projectType} onChange={update} required disabled={busy}>{typeValues.map((value, index) => <option key={value} value={value}>{t.types[index]}</option>)}</select></label>
        <label>{t.location} <span>*</span><input name="location" value={values.location} onChange={update} required minLength={2} maxLength={160} placeholder={t.city} disabled={busy} /></label>
        <label>{t.budget} <small>{t.optional}</small><input name="budget" value={values.budget} onChange={update} maxLength={100} placeholder={t.budgetHint} disabled={busy} /></label>
        <label>{t.language}<select name="language" value={values.language} onChange={update} disabled={busy}><option>English</option><option>فارسی</option></select></label>
        <label>{t.timeline} <small>{t.optional}</small><input name="timeline" value={values.timeline} onChange={update} maxLength={120} placeholder={t.timelineHint} disabled={busy} /></label>
      </div>
      <label className="enquiry-form__brief">{t.brief} <span>*</span><textarea name="brief" value={values.brief} onChange={update} required minLength={20} maxLength={5000} rows={6} placeholder={t.briefHint} disabled={busy} /></label>
      <label className="enquiry-form__file">{t.file} <small>{t.fileHelp}</small><input type="file" name="attachment" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => setFile(event.target.files?.[0] || null)} />{file ? <small>{file.name}</small> : null}</label>
      <div className="enquiry-form__submit"><p>{t.privacy}</p><button type="submit" disabled={busy}>{busy ? t.sending : t.send} <span>{isFa ? "↖" : "↗"}</span></button></div>
      {status ? <p className={`enquiry-form__message ${success ? "enquiry-form__message--success" : "enquiry-form__message--error"}`} role="status" aria-live="polite">{status}</p> : null}
    </form>
  );
}
