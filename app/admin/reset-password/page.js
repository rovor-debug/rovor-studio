import "../admin.css";
import { updatePassword } from "@/app/admin/actions";
export const metadata = { title: "Reset Password — ROVOR Admin", robots: { index: false, follow: false } };
export default async function ResetPassword({ searchParams }) {
  const params = await searchParams;
  return <main className="admin-login"><div className="admin-login__top"><span className="admin-wordmark">ROVOR<span> / ADMIN</span></span><span>PRIVATE STUDIO ACCESS</span></div><section className="admin-login__panel"><p className="admin-kicker">OWNER ACCESS / PASSWORD</p><h1>Set a new<br/><em>password.</em></h1><p className="admin-login__copy">Use at least 10 characters for your new account password.</p>{params?.error ? <p className="admin-alert">Password must be at least 10 characters. If the link expired, request a new one.</p> : null}<form action={updatePassword} className="admin-form"><label htmlFor="password">New password</label><input id="password" name="password" type="password" minLength={10} autoComplete="new-password" required/><button type="submit">Update password ↗</button></form></section><div className="admin-login__bottom">ROVOR ARCHITECTURE STUDIO</div></main>;
}
