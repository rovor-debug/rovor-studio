"use client";
import { usePathname } from "next/navigation";

export default function FounderProfile() {
  const isFa = (usePathname() || "").startsWith("/fa");
  return (
    <section className={`founder-profile section-wrap${isFa ? " founder-profile--fa" : ""}`} aria-labelledby="founder-title">
      <div className="section-kicker"><span>{isFa ? "۰۴" : "04"}</span><span>{isFa ? "بنیان‌گذار" : "The founder"}</span></div>
      <div className="founder-profile__grid">
        <div className="founder-profile__portrait" role="img" aria-label={isFa ? "جایگاه عکس پرتره بنیان‌گذار" : "Founder portrait placeholder"}>
          <span className="founder-profile__portrait-mark">R</span>
          <span className="founder-profile__portrait-label">{isFa ? "جایگاه عکس پرتره" : "PORTRAIT / IMAGE TO BE ADDED"}</span>
        </div>
        <div className="founder-profile__copy">
          <p className="eyebrow">{isFa ? "ROVOR / بنیان‌گذار و معمار" : "ROVOR / Founder & Architect"}</p>
          <h2 id="founder-title">{isFa ? "معماری با شناخت، دقت و نگاه مستقل." : <>An independent<br /><em>architectural point of view.</em></>}</h2>
          <p>{isFa
            ? "روور از نگاه یک معمار و باور به نقش زمینه، ماده و نور در شکل‌دادن به تجربه‌ی فضا آغاز شده است."
            : "ROVOR is led by an architect whose approach is grounded in context, material, and the way people experience space."}</p>
          <ul>
            <li>{isFa ? "کارشناسی ارشد معماری" : "Master’s degree in Architecture"}</li>
            <li>{isFa ? "دارای صلاحیت حرفه‌ای طراحی معماری" : "Professional qualification in architectural design"}</li>
            <li>{isFa ? "دارای صلاحیت نظارت و اجرا در معماری از سازمان نظام مهندسی ساختمان ایران" : "Professional qualifications in architectural supervision and execution through Iran’s Construction Engineering Organization (Nizam-e Mohandesi)"}</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
