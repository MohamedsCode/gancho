"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logoutAction } from "../auth-actions";

const links = [
  ["Dashboard", "/admin"], ["Hero", "/admin/hero"], ["Menu", "/admin/menu"], ["Trending", "/admin/trending"],
  ["About", "/admin/about"], ["Location", "/admin/location"], ["Opening hours", "/admin/hours"], ["Social links", "/admin/socials"],
  ["Beanz", "/admin/beanz"], ["Media", "/admin/media"], ["Settings", "/admin/settings"],
];

export default function AdminSidebar({ username }: { username: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  return <>
    <button className="admin-mobile-toggle" type="button" aria-expanded={open} aria-controls="admin-sidebar" onClick={() => setOpen((value) => !value)}><span /><span /><span /><b>{open ? "Close" : "Menu"}</b></button>
    {open && <button className="admin-sidebar-overlay" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside id="admin-sidebar" className={`admin-sidebar ${open ? "is-open" : ""}`}><Link className="admin-brand" href="/admin"><Image src="/icon.png" alt="" width={84} height={84} /><span><strong>Gancho</strong><small>{username}</small></span></Link><nav className="admin-nav" aria-label="Admin navigation">{links.map(([label, href]) => <Link className={pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`)) ? "is-active" : ""} key={href} href={href}>{label}</Link>)}</nav><form className="admin-logout-form" action={logoutAction}><button className="admin-logout" type="submit">Log out</button></form></aside>
  </>;
}
