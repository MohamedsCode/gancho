import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import { groupedWeeklyHours, hoursStatus } from "@/lib/hours";

export type PublicMenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  imageAlt: string | null;
  isTrending: boolean;
  badge: string | null;
};

export type PublicSiteContent = Awaited<ReturnType<typeof getPublicSiteContent>>;

export const getPublicSiteContent = cache(async () => {
  const [settings, hero, about, location, hours, specials, categories, trending] = await Promise.all([
    db.siteSettings.findUniqueOrThrow({ where: { id: "main" } }),
    db.heroContent.findUniqueOrThrow({ where: { id: "main" } }),
    db.aboutContent.findUniqueOrThrow({ where: { id: "main" } }),
    db.location.findUniqueOrThrow({ where: { id: "main" } }),
    db.openingHour.findMany({ orderBy: { displayOrder: "asc" } }),
    db.specialHour.findMany({ where: { date: { gte: new Date(new Date().getFullYear(), 0, 1) } }, orderBy: { date: "asc" } }),
    db.menuCategory.findMany({
      where: { isVisible: true },
      orderBy: { displayOrder: "asc" },
      include: { items: { where: { isAvailable: true }, orderBy: { displayOrder: "asc" } } },
    }),
    db.menuItem.findMany({ where: { isAvailable: true, isTrending: true }, orderBy: [{ trendingOrder: "asc" }, { name: "asc" }] }),
  ]);

  const serializeItem = (item: (typeof trending)[number]): PublicMenuItem => ({
    id: item.id,
    name: item.name,
    description: item.description,
    price: Number(item.price),
    imageUrl: item.imageUrl,
    imageAlt: item.imageAlt,
    isTrending: item.isTrending,
    badge: item.badge,
  });

  const status = hoursStatus(hours, specials, settings.timezone);
  const heroLocation = [location.venueName, location.building].filter(Boolean).join(" · ") + (location.campus ? ` (${location.campus})` : "");
  const address = [location.addressLine1, location.addressLine2, [location.venueName, location.building].filter(Boolean).join(" · "), [location.district, location.city].filter(Boolean).join(", ")].filter(Boolean);
  const directionsUrl = location.mapsUrl || (location.latitude !== null && location.longitude !== null ? `https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}` : null);
  const mapEmbedUrl = location.mapsEmbedUrl || (location.latitude !== null && location.longitude !== null ? `https://www.google.com/maps?q=${location.latitude},${location.longitude}&z=17&output=embed` : null);

  return {
    settings: {
      cafeName: settings.cafeName,
      shortName: settings.shortName,
      currency: settings.defaultCurrency,
      timezone: settings.timezone,
      siteTitle: settings.siteTitle,
      siteDescription: settings.siteDescription,
      logoUrl: settings.logoUrl,
      socialImageUrl: settings.socialImageUrl,
      instagramUrl: settings.instagramEnabled ? settings.instagramUrl : null,
      instagramUsername: settings.instagramUsername,
      instagramImageUrl: settings.instagramImageUrl,
      beanzUrl: settings.beanzEnabled ? settings.beanzUrl : null,
      beanzTitle: settings.beanzTitle,
      beanzDescription: settings.beanzDescription,
      beanzCta: settings.beanzCta,
      phone: settings.phone,
      whatsapp: settings.whatsapp,
      email: settings.email,
    },
    hero,
    about,
    location: {
      ...location,
      heroLocation,
      address,
      directionsUrl,
      mapEmbedUrl,
    },
    hours: {
      status,
      weekly: groupedWeeklyHours(hours),
    },
    menu: categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      items: category.items.map(serializeItem),
    })),
    trending: trending.map(serializeItem),
  };
});
