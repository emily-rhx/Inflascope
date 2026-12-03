import Link from "next/link";
import type { ReactNode } from "react";
import { BarChart3, Eye, Images, LayoutDashboard, LogOut, Search, UserRoundPen } from "lucide-react";
import { Logo } from "./logo";
import type { SessionUser } from "@/lib/auth";

export function DashboardShell({ user, title, children }: { user: SessionUser; title: string; children: ReactNode }) {
  const links = user.role === "creator"
    ? [
        ["My profile", "/creator/profile", LayoutDashboard],
        ["Edit profile", "/creator/onboarding", UserRoundPen],
        ["Live campaigns", "/creator/campaigns", Images],
        ["Reviews & reputation", "/creator/profile#reputation", BarChart3],
        ["Brand view", "/creator/profile", Eye],
      ]
    : user.role === "brand"
      ? [["Overview", "/brand/dashboard", LayoutDashboard], ["Testing campaigns", "/brand/dashboard#campaigns", BarChart3], ["Saved Insiders", "/brand/dashboard#saved", Images], ["Account & billing", "/brand/dashboard#billing", UserRoundPen]]
      : [["Overview", "/admin/dashboard", LayoutDashboard], ["Applications", "/admin/dashboard#applications", UserRoundPen], ["Moderation log", "/admin/dashboard#log", BarChart3]];
  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="dashboard-logo"><Logo /></div>
        <div className="account-chip"><span>{user.displayName.slice(0, 1).toUpperCase()}</span><div><strong>{user.displayName}</strong><small>{user.role}</small></div></div>
        <nav aria-label="Dashboard navigation">
          {links.map(([label, href, Icon]) => <Link key={label as string} href={href as string}><Icon size={17} />{label as string}</Link>)}
        </nav>
        <div className="sidebar-bottom">
          <Link href="/creators"><Search size={17} /> Browse Insiders</Link>
          <form action="/api/auth/logout" method="post"><button type="submit"><LogOut size={17} /> Log out</button></form>
        </div>
      </aside>
      <main className="dashboard-main">
        <header className="dashboard-top"><div><span className="eyebrow">{user.role === "creator" ? "Insider workspace" : `${user.role} area`}</span><h1>{title}</h1></div><Link className="text-link" href="https://inflascope.co.uk/">Back to website</Link></header>
        {children}
      </main>
      <nav className="dashboard-mobile-nav" aria-label="Mobile workspace navigation">
        {links.slice(0, 4).map(([label, href, Icon]) => <Link key={label as string} href={href as string}><Icon size={20} /><span>{label as string}</span></Link>)}
      </nav>
    </div>
  );
}
