import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { signOut } from "@/app/admin/actions";
import "../admin.css";

export const metadata = { robots: { index: false, follow: false } };

export default async function ProtectedAdminLayout({ children }) {
  const { admin } = await requireAdmin();
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-wordmark">ROVOR<span> / ADMIN</span></Link>
        <p className="admin-sidebar__label">WORKSPACE</p>
        <nav className="admin-nav">
          <Link href="/admin">Overview <span>↗</span></Link>
          <Link href="/admin/projects">Projects <span>↗</span></Link>
          <Link href="/admin/media">Media library <span>↗</span></Link>
          <Link href="/admin/enquiries">Project enquiries <span>↗</span></Link>
          <Link href="/admin/settings">Settings <span>↗</span></Link>
          <Link href="/" target="_blank">View website <span>↗</span></Link>
        </nav>
        <div className="admin-sidebar__bottom">
          <span>{admin.email || "Studio owner"}</span>
          <form action={signOut}><button type="submit">Sign out ↗</button></form>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar"><span>ROVOR / CONTENT MANAGEMENT</span><span>PRIVATE OWNER WORKSPACE</span></header>
        {children}
      </div>
    </div>
  );
}
