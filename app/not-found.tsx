import Image from "next/image";
import Link from "next/link";
import { getPublicSiteContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function NotFound() {
  const { settings } = await getPublicSiteContent();
  return <main className="error-page"><div className="error-hook" aria-hidden="true"><svg viewBox="0 0 110 160"><path d="M76 4c-2 36-11 62-12 88-.7 19-2 43-24 46-18 2-31-10-30-25 .8-11 8-19 18-25" /><path d="m18 88 15-7-3 16" /><circle cx="77" cy="12" r="7" /></svg></div><Image src={settings.logoUrl} alt={settings.cafeName} width={112} height={112} /><span className="eyebrow">404</span><h1>Page not found</h1><p>The page you requested is not available.</p><Link className="button button-primary" href="/">Back to {settings.shortName} <span aria-hidden="true">→</span></Link></main>;
}
