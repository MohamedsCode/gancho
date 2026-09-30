"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { PublicMenuItem, PublicSiteContent } from "@/lib/content";

function Hook({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 110 160" aria-hidden="true"><path className="hook-line" d="M76 4c-2 36-11 62-12 88-.7 19-2 43-24 46-18 2-31-10-30-25 .8-11 8-19 18-25" /><path className="hook-point" d="m18 88 15-7-3 16" /><circle cx="77" cy="12" r="7" /></svg>;
}

function Icon({ name }: { name: "menu" | "pin" | "instagram" | "arrow" | "clock" }) {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (name === "menu") return <svg {...common}><path d="M4 7h16M4 12h16M4 17h10" /></svg>;
  if (name === "pin") return <svg {...common}><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
  if (name === "instagram") return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></svg>;
  if (name === "clock") return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
  return <svg {...common}><path d="M5 12h14m-5-5 5 5-5 5" /></svg>;
}

function Logo({ content, compact = false }: { content: PublicSiteContent; compact?: boolean }) {
  return <a className={`logo ${compact ? "logo-compact" : ""}`} href="#home" aria-label={`${content.settings.cafeName} home`}><Image src={content.settings.logoUrl} alt={content.settings.cafeName} width={512} height={512} priority sizes={compact ? "52px" : "90px"} /></a>;
}

function Loader({ hidden }: { hidden: boolean }) {
  return <div className={`loader ${hidden ? "loader-hidden" : ""}`} aria-hidden="true"><Hook /></div>;
}

function Header({ content }: { content: PublicSiteContent }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    return () => document.body.classList.remove("nav-open");
  }, [open]);
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    const closeOnDesktop = () => { if (window.innerWidth >= 700) setOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnDesktop);
    return () => { window.removeEventListener("keydown", closeOnEscape); window.removeEventListener("resize", closeOnDesktop); };
  }, []);
  const links = [["Home", "#home"], ["Menu", "#menu"], ["Find us", "#find-us"], ...(content.settings.beanzUrl ? [["Beanz", "#beanz"]] : []), ...(content.settings.instagramUrl ? [["Instagram", "#instagram"]] : [])];
  return <>
    <header className={`site-header ${scrolled ? "is-scrolled" : ""} ${open ? "menu-is-open" : ""}`}>
      <Logo content={content} compact />
      <nav className="desktop-nav" aria-label="Main navigation">{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav>
      <button className={`menu-toggle ${open ? "is-open" : ""}`} onClick={() => setOpen((current) => !current)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}><span /><span /></button>
    </header>
    <div ref={menuRef} id="mobile-menu" className={`mobile-menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
      {links.map(([label, href], index) => <a key={href} href={href} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} style={{ "--i": index } as React.CSSProperties}>{label}<Icon name="arrow" /></a>)}
      <span>{content.hours.status.today}</span>
    </div>
  </>;
}

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); } }, { threshold: 0.12 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

function Hero({ content }: { content: PublicSiteContent }) {
  const { hero, location, hours } = content;
  return <main id="home"><section className="hero"><div className="hero-copy">
    <span className="eyebrow hero-eyebrow">{hero.eyebrow || [content.settings.cafeName, location.city].filter(Boolean).join(" · ")}</span>
    {hero.promoEnabled && hero.promoBadge && <span className="promo-badge">{hero.promoBadge}</span>}
    <h1>{hero.title}{hero.emphasizedText && <><br /><em>{hero.emphasizedText}</em></>}</h1>
    {hero.subtitle && <p>{hero.subtitle}</p>}
    <div className="hero-actions">{hero.primaryCtaText && hero.primaryCtaHref && <a className="button button-primary" href={hero.primaryCtaHref}>{hero.primaryCtaText} <Icon name="arrow" /></a>}{hero.secondaryCtaText && hero.secondaryCtaHref && <a className="button button-quiet" href={hero.secondaryCtaHref}>{hero.secondaryCtaText}</a>}</div>
    <div className="hero-details">{location.heroLocation && <div className="hours-pill"><Icon name="pin" /><span><b>{location.heroLocation}</b></span></div>}<div className="hours-pill"><Icon name="clock" /><span><b>{hours.status.today}</b></span></div></div>
  </div><div className="hero-visual">{hero.imageUrl && <div className="hero-photo"><Image src={hero.imageUrl} alt={hero.imageAlt || ""} fill priority sizes="(max-width: 767px) 92vw, 50vw" /></div>}<Hook className="hero-hook" /><span className="sun-dot" /></div></section></main>;
}

function ProductImage({ item, className, fill = false }: { item: PublicMenuItem; className: string; fill?: boolean }) {
  if (!item.imageUrl) return <div className={`${className} image-placeholder`} aria-label="Image not set" />;
  return fill ? <div className={className}><Image src={item.imageUrl} alt={item.imageAlt || item.name} fill sizes="(max-width: 699px) 75vw, 30vw" /></div> : <Image className={className} src={item.imageUrl} alt={item.imageAlt || item.name} width={82} height={82} />;
}

function Favorites({ content }: { content: PublicSiteContent }) {
  if (!content.trending.length) return null;
  return <section className="section favorites" aria-labelledby="favorites-title"><Reveal className="section-heading"><span className="eyebrow">Menu</span><h2 id="favorites-title">Trending 🔥</h2></Reveal><div className="favorites-track">{content.trending.map((item) => <article className="favorite-card" key={item.id}><ProductImage item={item} className="favorite-photo" fill /><h3>{item.name}</h3>{item.description && <p>{item.description}</p>}<strong>{content.settings.currency} {item.price.toFixed(2)}</strong></article>)}</div><a className="text-link" href="#menu">View full menu <Icon name="arrow" /></a></section>;
}

function HookTransition() {
  return <div className="hook-transition" aria-hidden="true"><svg viewBox="0 0 1440 230" preserveAspectRatio="none"><path d="M0 65 C240 10 350 190 635 116 C850 60 1010 88 1185 35 C1280 6 1380 48 1440 16" /><path className="pull" d="M1185 35c-4 57-3 117-45 140-36 20-70-8-53-35 8-12 22-14 35-13" /><path className="tip" d="m1087 140 9-26 19 18" /></svg></div>;
}

function SkylineTransition() {
  return <div className="skyline-transition" aria-hidden="true">
    <Image
      className="skyline-art"
      src="/images/abu-dhabi-skyline.png"
      alt=""
      fill
      sizes="100vw"
    />
  </div>;
}

function Menu({ content }: { content: PublicSiteContent }) {
  const categories = [...(content.trending.length ? [{ id: "trending", name: "Trending 🔥", slug: "trending", items: content.trending }] : []), ...content.menu];
  const [active, setActive] = useState(categories[0]?.id ?? "");
  const selected = categories.find((category) => category.id === active) ?? categories[0];
  return <section className="menu-section" id="menu" aria-labelledby="menu-title"><div className="menu-intro"><span className="eyebrow">{content.settings.cafeName}</span><h2 id="menu-title">Menu</h2><p>Prices shown in {content.settings.currency}.</p></div>{categories.length ? <><div className="category-tabs" role="tablist" aria-label="Menu categories">{categories.map((category) => <button key={category.id} role="tab" aria-selected={selected?.id === category.id} onClick={() => setActive(category.id)}>{category.name}</button>)}</div><div className="menu-list" role="tabpanel" key={selected?.id}>{selected?.items.map((item, index) => <article className="menu-item" key={item.id} style={{ "--delay": `${index * 55}ms` } as React.CSSProperties}><div className="menu-item-copy"><span>{item.name}{item.isTrending && <small>{item.badge || "Trending 🔥"}</small>}</span>{item.description && <p>{item.description}</p>}<strong>{content.settings.currency} {item.price.toFixed(2)}</strong></div><ProductImage item={item} className="menu-item-image" /></article>)}</div></> : <p>No menu items are currently available.</p>}</section>;
}

function Location({ content }: { content: PublicSiteContent }) {
  const { location, hours } = content;
  if (!location.isVisible) return null;
  return <section className="location-section" id="find-us" aria-labelledby="location-title"><div className="location-content"><Reveal><span className="eyebrow">Location</span><h2 id="location-title">Find {content.settings.shortName}</h2></Reveal><div className="address-card"><Icon name="pin" /><div><strong>{location.locationName}</strong><span>{location.address.map((line, index) => <span key={`${line}-${index}`}>{line}{index < location.address.length - 1 && <br />}</span>)}</span></div></div><div className="open-card"><div><span>Opening hours · {hours.status.label}</span><strong>{hours.status.today}</strong>{hours.status.note && <small>{hours.status.note}</small>}</div></div><details className="weekly-hours"><summary>Weekly hours</summary>{hours.weekly.map((entry) => <div key={entry.day}><span>{entry.day}</span><strong>{entry.hours}</strong>{entry.note && <small>{entry.note}</small>}</div>)}</details>{location.directionsUrl && <a className="button button-primary wide" href={location.directionsUrl} target="_blank" rel="noreferrer">Get directions <Icon name="arrow" /></a>}</div>{location.mapEmbedUrl && <div className="map-wrap"><iframe title={`Map showing ${location.locationName}`} src={location.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><Hook className="map-hook" /></div>}</section>;
}

function Social({ content }: { content: PublicSiteContent }) {
  const { settings } = content;
  if (!settings.beanzUrl && !settings.instagramUrl) return null;
  return <section className="social-grid">{settings.beanzUrl && <a className="beanz-card" id="beanz" href={settings.beanzUrl} target="_blank" rel="noreferrer"><div className="beanz-label">BEANZ APP</div>{settings.beanzTitle && <h2>{settings.beanzTitle}</h2>}{settings.beanzDescription && <p>{settings.beanzDescription}</p>}{settings.beanzCta && <span className="beanz-cta">{settings.beanzCta}</span>}<span className="round-arrow"><Icon name="arrow" /></span></a>}{settings.instagramUrl && <a className="instagram-card" id="instagram" href={settings.instagramUrl} target="_blank" rel="noreferrer">{settings.instagramImageUrl && <div className="instagram-photo"><Image src={settings.instagramImageUrl} alt={settings.cafeName} fill sizes="(max-width: 767px) 92vw, 45vw" /></div>}<div className="instagram-copy"><Icon name="instagram" /><span><small>Instagram</small>{settings.instagramUsername && <strong>{settings.instagramUsername}</strong>}</span><Icon name="arrow" /></div></a>}</section>;
}

function About({ content }: { content: PublicSiteContent }) {
  const { about } = content;
  if (!about.isVisible) return null;
  return <section className="about"><Hook /><Reveal>{about.eyebrow && <span className="eyebrow">{about.eyebrow}</span>}<h2>{about.heading}</h2><p>{about.body}</p></Reveal>{about.imageUrl && <div className="about-media"><Image src={about.imageUrl} alt={about.imageAlt || ""} fill sizes="(max-width: 699px) 86vw, 560px" /></div>}</section>;
}

function Footer({ content }: { content: PublicSiteContent }) {
  const { settings, location, hours } = content;
  return <footer><div className="footer-top"><Logo content={content} /></div><div className="footer-details"><p><strong>{settings.cafeName}</strong><br />{location.address.map((line, index) => <span key={`${line}-${index}`}>{line}{index < location.address.length - 1 && <br />}</span>)}</p><p><strong>Opening hours</strong><br />{hours.status.today}</p><p>{settings.instagramUrl && <><a href={settings.instagramUrl} target="_blank" rel="noreferrer">Instagram ↗</a><br /></>}{settings.beanzUrl && <><a href={settings.beanzUrl} target="_blank" rel="noreferrer">{settings.beanzCta || settings.beanzTitle} ↗</a><br /></>}{settings.phone && <><a href={`tel:${settings.phone}`}>{settings.phone}</a><br /></>}{settings.whatsapp && <><a href={settings.whatsapp.startsWith("http") ? settings.whatsapp : `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp ↗</a><br /></>}{settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}</p></div></footer>;
}

function MobileNav({ content }: { content: PublicSiteContent }) {
  return <nav className="bottom-nav" aria-label="Quick navigation"><a href="#menu"><Icon name="menu" /><span>Menu</span></a><a href="#find-us"><Icon name="pin" /><span>Find us</span></a>{content.settings.instagramUrl && <a href={content.settings.instagramUrl} target="_blank" rel="noreferrer"><Icon name="instagram" /><span>Instagram</span></a>}</nav>;
}

export default function GanchoSite({ content }: { content: PublicSiteContent }) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => setLoaded(true), 760); return () => window.clearTimeout(timer); }, []);
  return <><Loader hidden={loaded} /><div className={`page ${loaded ? "page-ready" : ""}`}><Header content={content} /><Hero content={content} /><Favorites content={content} /><HookTransition /><Menu content={content} /><Location content={content} /><Social content={content} /><About content={content} /><SkylineTransition /><Footer content={content} /><MobileNav content={content} /></div></>;
}
