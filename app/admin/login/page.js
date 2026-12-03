import "../admin.css";
import Link from "next/link";
import { signIn, requestPasswordReset } from "@/app/admin/actions";

export const metadata = { title: "Owner Login — ROVOR Admin", robots: { index: false, follow: false } };

const messages = {
  missing: "Enter your email and password.",
  invalid: "The email or password is incorrect.",
  unauthorized: "This account is not on the ROVOR administrator list.",
  configuration: "The admin preview is waiting for its Supabase environment settings.",
  callback: "The authentication link could not be verified. Request a new link.",\n  recovery: "The recovery email could not be sent. Check the Supabase redirect URL configuration and try again.",
};

export default async function AdminLogin({ searchParams }) {
  const params = await searchParams;
  const message = messages[params?.error] || "";
  return (
    <main className="admin-login">
      <div className="admin-login__top"><Link href="/" className="admin-wordmark">ROVOR<span> / ADMIN</span></Link><span>PRIVATE STUDIO ACCESS</span></div>
      <section className="admin-login__panel">
        <p className="admin-kicker">OWNER ACCESS / 01</p>
        <h1>Welcome<br /><em>back.</em></h1>
        <p className="admin-login__copy">A private workspace for managing ROVOR projects and visual material.</p>
        {message ? <p className="admin-alert" role="alert">{message}</p> : null}
        {params?.sent ? <p className="admin-alert" role="status">If this email belongs to the owner account, a password recovery link has been sent.</p> : null}
        <form action={signIn} className="admin-form">
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="username" required defaultValue="Asadiroya30@gmail.com" />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
          <button type="submit">Enter workspace <span>↗</span></button>
        </form>
        <form action={requestPasswordReset} className="admin-recovery-form">
          <input type="hidden" name="email" value="Asadiroya30@gmail.com" />
          <button type="submit">Forgot password? Send a recovery link</button>
        </form>
        <p className="admin-login__foot">Access is restricted to the approved studio owner account.</p>
      </section>
      <div className="admin-login__bottom"><span>ROVOR ARCHITECTURE STUDIO</span><Link href="/">RETURN TO WEBSITE ↗</Link></div>
    </main>
  );
}
