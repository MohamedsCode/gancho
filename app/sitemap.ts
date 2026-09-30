import type { MetadataRoute } from "next";
import { getPublicSiteContent } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { settings } = await getPublicSiteContent();
  const url = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  return [
    {
      url: `${url}/`,
      priority: 1,
      images: [new URL(settings.socialImageUrl, url).toString()],
    },
  ];
}
