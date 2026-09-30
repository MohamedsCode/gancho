"use server";

import { unlink } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ActionState } from "./components/AdminForm";

const text = (max = 500) => z.string().trim().min(1, "This field is required.").max(max);
const optionalText = (max = 500) => z.string().trim().max(max).transform((value) => value || null);
const optionalUrl = z.string().trim().max(2048).refine((value) => !value || value.startsWith("/") || /^https?:\/\//i.test(value), "Use an https:// URL or a site path beginning with /.").transform((value) => value || null);
const optionalHref = z.string().trim().max(2048).refine((value) => !value || value.startsWith("#") || value.startsWith("/") || /^https?:\/\//i.test(value), "Use an anchor, site path, or https:// URL.").transform((value) => value || null);
const checkbox = z.preprocess((value) => value === "on" || value === "true", z.boolean());

function failure(error: unknown): ActionState {
  if (error instanceof z.ZodError) return { error: error.issues[0]?.message || "Check the form fields." };
  console.error(error);
  return { error: "The change could not be saved. Please try again." };
}

function refresh(pathname: string) {
  revalidatePath(pathname);
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/manifest.webmanifest");
}

export async function updateHero(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const data = z.object({ eyebrow: optionalText(), title: text(), emphasizedText: optionalText(), subtitle: optionalText(1000), imageUrl: optionalUrl, imageAlt: optionalText(), primaryCtaText: optionalText(), primaryCtaHref: optionalHref, secondaryCtaText: optionalText(), secondaryCtaHref: optionalHref, promoBadge: optionalText(), promoEnabled: checkbox }).parse(Object.fromEntries(formData));
    await db.heroContent.update({ where: { id: "main" }, data });
    refresh("/admin/hero");
    return { success: "Hero saved." };
  } catch (error) { return failure(error); }
}

export async function updateAbout(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const data = z.object({ eyebrow: optionalText(), heading: text(), body: text(5000), imageUrl: optionalUrl, imageAlt: optionalText(), isVisible: checkbox }).parse(Object.fromEntries(formData));
    await db.aboutContent.update({ where: { id: "main" }, data });
    refresh("/admin/about");
    return { success: "About section saved." };
  } catch (error) { return failure(error); }
}

export async function updateLocation(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const coordinate = z.string().trim().refine((value) => !value || Number.isFinite(Number(value)), "Enter a valid coordinate.").transform((value) => value ? Number(value) : null);
    const data = z.object({ locationName: text(), venueName: optionalText(), building: optionalText(), campus: optionalText(), addressLine1: optionalText(), addressLine2: optionalText(), district: optionalText(), city: optionalText(), region: optionalText(), country: optionalText(10), latitude: coordinate, longitude: coordinate, mapsUrl: optionalUrl, mapsEmbedUrl: optionalUrl, isVisible: checkbox }).parse(Object.fromEntries(formData));
    await db.location.update({ where: { id: "main" }, data });
    refresh("/admin/location");
    return { success: "Location saved." };
  } catch (error) { return failure(error); }
}

export async function updateSocial(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const user = await requireAdmin();
    const data = z.object({ instagramUrl: optionalUrl, instagramUsername: optionalText(), instagramImageUrl: optionalUrl, instagramEnabled: checkbox, phone: optionalText(), whatsapp: optionalText(), email: z.string().trim().max(200).refine((value) => !value || z.email().safeParse(value).success, "Enter a valid email.").transform((value) => value || null) }).parse(Object.fromEntries(formData));
    await db.siteSettings.update({ where: { id: "main" }, data: { ...data, updatedBy: user.username } });
    refresh("/admin/social");
    return { success: "Social and contact details saved." };
  } catch (error) { return failure(error); }
}

export async function updateBeanz(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const user = await requireAdmin();
    const data = z.object({ beanzUrl: optionalUrl, beanzTitle: optionalText(), beanzDescription: optionalText(1000), beanzCta: optionalText(), beanzEnabled: checkbox }).parse(Object.fromEntries(formData));
    await db.siteSettings.update({ where: { id: "main" }, data: { ...data, updatedBy: user.username } });
    refresh("/admin/beanz");
    return { success: "Beanz section saved." };
  } catch (error) { return failure(error); }
}

export async function updateSettings(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const user = await requireAdmin();
    const requiredUrl = z.string().trim().min(1, "This URL is required.").max(2048).refine((value) => value.startsWith("/") || /^https?:\/\//i.test(value), "Use an https:// URL or a site path beginning with /.");
    const data = z.object({ cafeName: text(), shortName: text(), defaultCurrency: text(10), timezone: text(100), siteTitle: text(120), siteDescription: text(320), logoUrl: requiredUrl, socialImageUrl: requiredUrl }).parse(Object.fromEntries(formData));
    try { new Intl.DateTimeFormat("en-US", { timeZone: data.timezone }).format(); } catch { return { error: "Enter a valid IANA timezone, such as Asia/Dubai." }; }
    await db.siteSettings.update({ where: { id: "main" }, data: { ...data, updatedBy: user.username } });
    refresh("/admin/settings");
    return { success: "Site settings and SEO saved." };
  } catch (error) { return failure(error); }
}

export async function updateHours(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const time = z.string().trim().regex(/^$|^(?:[01]\d|2[0-3]):[0-5]\d$/, "Use a valid 24-hour time.").transform((value) => value || null);
    const rows = Array.from({ length: 7 }, (_, day) => z.object({ isOpen: checkbox, openTime: time, closeTime: time, secondOpenTime: time, secondCloseTime: time, note: optionalText() }).parse({ isOpen: formData.get(`day-${day}-open`), openTime: formData.get(`day-${day}-start`) || "", closeTime: formData.get(`day-${day}-end`) || "", secondOpenTime: formData.get(`day-${day}-start2`) || "", secondCloseTime: formData.get(`day-${day}-end2`) || "", note: formData.get(`day-${day}-note`) || "" }));
    for (const row of rows) {
      if (row.isOpen && (!row.openTime || !row.closeTime)) return { error: "Every open day needs an opening and closing time." };
      if (Boolean(row.secondOpenTime) !== Boolean(row.secondCloseTime)) return { error: "A second period needs both an opening and closing time." };
    }
    await db.$transaction(rows.map((row, dayOfWeek) => db.openingHour.upsert({ where: { dayOfWeek }, update: { ...row, displayOrder: dayOfWeek }, create: { ...row, dayOfWeek, displayOrder: dayOfWeek } })));
    refresh("/admin/hours");
    return { success: "Weekly hours saved." };
  } catch (error) { return failure(error); }
}

export async function saveSpecialHours(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const specialTime = z.string().trim().regex(/^$|^(?:[01]\d|2[0-3]):[0-5]\d$/, "Use a valid 24-hour time.").transform((value) => value || null);
    const data = z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), isClosed: checkbox, openTime: specialTime, closeTime: specialTime, secondOpenTime: specialTime, secondCloseTime: specialTime, note: optionalText() }).parse(Object.fromEntries(formData));
    if (!data.isClosed && (!data.openTime || !data.closeTime)) return { error: "Enter opening and closing times, or mark the date closed." };
    if (Boolean(data.secondOpenTime) !== Boolean(data.secondCloseTime)) return { error: "A second period needs both an opening and closing time." };
    const date = new Date(`${data.date}T00:00:00.000Z`);
    await db.specialHour.upsert({ where: { date }, update: { ...data, date: undefined }, create: { ...data, date } });
    refresh("/admin/hours");
    return { success: "Special hours saved." };
  } catch (error) { return failure(error); }
}

export async function deleteSpecialHours(formData: FormData) {
  await requireAdmin();
  const id = z.string().cuid().parse(formData.get("id"));
  await db.specialHour.delete({ where: { id } });
  refresh("/admin/hours");
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function saveCategory(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const data = z.object({ id: z.string().optional(), name: text(100), isVisible: checkbox }).parse(Object.fromEntries(formData));
    const slug = slugify(data.name);
    if (!slug) return { error: "Enter a category name that can be used in a URL." };
    if (data.id) await db.menuCategory.update({ where: { id: data.id }, data: { name: data.name, slug, isVisible: data.isVisible } });
    else {
      const aggregate = await db.menuCategory.aggregate({ _max: { displayOrder: true } });
      await db.menuCategory.create({ data: { name: data.name, slug, isVisible: data.isVisible, displayOrder: (aggregate._max.displayOrder ?? -1) + 1 } });
    }
    refresh("/admin/menu");
    return { success: data.id ? "Category saved." : "Category added." };
  } catch (error) { return failure(error); }
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  const id = z.string().cuid().parse(formData.get("id"));
  const count = await db.menuItem.count({ where: { categoryId: id } });
  if (count) redirect("/admin/menu?error=category-not-empty");
  await db.menuCategory.delete({ where: { id } });
  refresh("/admin/menu");
}

export async function moveCategory(formData: FormData) {
  await requireAdmin();
  const { id, direction } = z.object({ id: z.string().cuid(), direction: z.enum(["up", "down"]) }).parse(Object.fromEntries(formData));
  const categories = await db.menuCategory.findMany({ orderBy: { displayOrder: "asc" } });
  const index = categories.findIndex((entry) => entry.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index >= 0 && target >= 0 && target < categories.length) await db.$transaction([db.menuCategory.update({ where: { id }, data: { displayOrder: categories[target].displayOrder } }), db.menuCategory.update({ where: { id: categories[target].id }, data: { displayOrder: categories[index].displayOrder } })]);
  refresh("/admin/menu");
}

export async function saveMenuItem(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const data = z.object({ id: z.string().optional(), name: text(150), slug: optionalText(180), description: optionalText(3000), price: z.coerce.number().nonnegative().max(100000), imageUrl: optionalUrl, imageAlt: optionalText(), categoryId: z.string().cuid(), isAvailable: checkbox, isTrending: checkbox, isFeatured: checkbox, badge: optionalText(100) }).parse(Object.fromEntries(formData));
    const slug = slugify(data.slug || data.name);
    const { id, ...values } = data;
    if (id) await db.menuItem.update({ where: { id }, data: { ...values, slug } });
    else {
      const aggregate = await db.menuItem.aggregate({ where: { categoryId: data.categoryId }, _max: { displayOrder: true } });
      const trendingAggregate = data.isTrending ? await db.menuItem.aggregate({ where: { isTrending: true }, _max: { trendingOrder: true } }) : null;
      await db.menuItem.create({ data: { ...values, slug, displayOrder: (aggregate._max.displayOrder ?? -1) + 1, trendingOrder: data.isTrending ? (trendingAggregate?._max.trendingOrder ?? -1) + 1 : null } });
    }
    refresh("/admin/menu");
    refresh("/admin/trending");
    return { success: id ? "Menu item saved." : "Menu item added." };
  } catch (error) { return failure(error); }
}

export async function deleteMenuItem(formData: FormData) {
  await requireAdmin();
  const id = z.string().cuid().parse(formData.get("id"));
  await db.menuItem.delete({ where: { id } });
  refresh("/admin/menu");
  refresh("/admin/trending");
}

export async function moveMenuItem(formData: FormData) {
  await requireAdmin();
  const { id, direction } = z.object({ id: z.string().cuid(), direction: z.enum(["up", "down"]) }).parse(Object.fromEntries(formData));
  const item = await db.menuItem.findUniqueOrThrow({ where: { id } });
  const siblings = await db.menuItem.findMany({ where: { categoryId: item.categoryId }, orderBy: { displayOrder: "asc" } });
  const index = siblings.findIndex((entry) => entry.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index >= 0 && target >= 0 && target < siblings.length) await db.$transaction([db.menuItem.update({ where: { id }, data: { displayOrder: siblings[target].displayOrder } }), db.menuItem.update({ where: { id: siblings[target].id }, data: { displayOrder: siblings[index].displayOrder } })]);
  refresh("/admin/menu");
}

export async function toggleTrending(formData: FormData) {
  await requireAdmin();
  const id = z.string().cuid().parse(formData.get("id"));
  const item = await db.menuItem.findUniqueOrThrow({ where: { id } });
  const aggregate = !item.isTrending ? await db.menuItem.aggregate({ where: { isTrending: true }, _max: { trendingOrder: true } }) : null;
  await db.menuItem.update({ where: { id }, data: { isTrending: !item.isTrending, trendingOrder: item.isTrending ? null : (aggregate?._max.trendingOrder ?? -1) + 1 } });
  refresh("/admin/menu");
  refresh("/admin/trending");
}

export async function moveTrending(formData: FormData) {
  await requireAdmin();
  const { id, direction } = z.object({ id: z.string().cuid(), direction: z.enum(["up", "down"]) }).parse(Object.fromEntries(formData));
  const items = await db.menuItem.findMany({ where: { isTrending: true }, orderBy: [{ trendingOrder: "asc" }, { name: "asc" }] });
  const index = items.findIndex((entry) => entry.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index >= 0 && target >= 0 && target < items.length) await db.$transaction([db.menuItem.update({ where: { id }, data: { trendingOrder: target } }), db.menuItem.update({ where: { id: items[target].id }, data: { trendingOrder: index } })]);
  refresh("/admin/trending");
  refresh("/");
}

export async function deleteMedia(formData: FormData) {
  await requireAdmin();
  const id = z.string().cuid().parse(formData.get("id"));
  const asset = await db.mediaAsset.findUniqueOrThrow({ where: { id } });
  const [hero, about, item, settings] = await Promise.all([db.heroContent.count({ where: { imageUrl: asset.url } }), db.aboutContent.count({ where: { imageUrl: asset.url } }), db.menuItem.count({ where: { imageUrl: asset.url } }), db.siteSettings.count({ where: { OR: [{ logoUrl: asset.url }, { socialImageUrl: asset.url }, { instagramImageUrl: asset.url }] } })]);
  if (hero + about + item + settings > 0) redirect("/admin/media?error=in-use");
  if (asset.url.startsWith("/uploads/")) {
    const root = path.resolve(process.cwd(), "public", "uploads");
    const target = path.resolve(root, asset.url.slice("/uploads/".length));
    if (target.startsWith(`${root}${path.sep}`)) await unlink(target).catch(() => undefined);
  }
  await db.mediaAsset.delete({ where: { id } });
  refresh("/admin/media");
}
