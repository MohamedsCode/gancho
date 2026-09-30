import GanchoSite from "@/components/GanchoSite";
import { getPublicSiteContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Page() {
  const content = await getPublicSiteContent();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const { settings, location } = content;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: `${siteUrl}/`, name: settings.cafeName, alternateName: settings.shortName, description: settings.siteDescription, inLanguage: "en-AE", publisher: { "@id": `${siteUrl}/#cafe` } },
      { "@type": "CafeOrCoffeeShop", "@id": `${siteUrl}/#cafe`, name: settings.cafeName, alternateName: settings.shortName, description: settings.siteDescription, url: `${siteUrl}/`, logo: new URL(settings.logoUrl, siteUrl).toString(), image: new URL(settings.socialImageUrl, siteUrl).toString(), menu: `${siteUrl}/#menu`, address: { "@type": "PostalAddress", streetAddress: [location.venueName, location.building].filter(Boolean).join(", "), addressLocality: location.city || undefined, addressRegion: location.region || undefined, addressCountry: location.country || undefined }, geo: location.latitude !== null && location.longitude !== null ? { "@type": "GeoCoordinates", latitude: location.latitude, longitude: location.longitude } : undefined, sameAs: [settings.instagramUrl, settings.beanzUrl].filter(Boolean) },
    ],
  };
  const socialImage = new URL(settings.socialImageUrl, siteUrl).toString();
  return <>
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="en_AE" />
    <meta property="og:url" content={`${siteUrl}/`} />
    <meta property="og:site_name" content={settings.cafeName} />
    <meta property="og:title" content={settings.siteTitle} />
    <meta property="og:description" content={settings.siteDescription} />
    <meta property="og:image" content={socialImage} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content={settings.cafeName} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <GanchoSite content={content} />
  </>;
}
