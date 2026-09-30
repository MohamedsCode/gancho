import type { MetadataRoute } from "next";
import { getPublicSiteContent } from "@/lib/content";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { settings } = await getPublicSiteContent();
  return {
    name: settings.cafeName,
    short_name: settings.shortName,
    description: settings.siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#F1CF98",
    theme_color: "#631425",
    lang: "en-AE",
    icons: [
      { src: settings.logoUrl, sizes: "512x512", type: "image/png" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
