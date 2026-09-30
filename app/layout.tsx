import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/lilita-one/400.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { getPublicSiteContent } from "@/lib/content";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getPublicSiteContent();
  return {
    metadataBase: new URL(siteUrl),
    title: settings.siteTitle,
    description: settings.siteDescription,
    applicationName: settings.cafeName,
    publisher: settings.cafeName,
    category: "Cafe",
    icons: {
      icon: [{ url: "/favicon.ico", sizes: "64x64", type: "image/x-icon" }, { url: settings.logoUrl, sizes: "512x512", type: "image/png" }],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    alternates: { canonical: "/" },
    formatDetection: { telephone: false, email: false, address: false },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  };
}

export const viewport: Viewport = { themeColor: "#F1CF98", colorScheme: "light", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-AE"><body>{children}</body></html>;
}
