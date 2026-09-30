import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const categories = [
  {
    name: "Cold",
    slug: "cold",
    items: [
      ["Cloud Latte", "cloud-latte", 25, "/images/menu/cloud-latte.webp", "A smooth iced latte, naturally sweetened with our signature syrup and topped with a light, creamy cloud.", true],
      ["Freddo Espresso", "freddo-espresso", 20, "/images/menu/freddo-espresso.webp", "A bold double espresso, shaken over ice and naturally sweetened with our signature syrup. (No Milk)", false],
      ["Dirty Cocoa", "dirty-cocoa", 23, "/images/menu/dirty-cocoa.webp", "A smooth rich iced chocolate milk drink, naturally sweetened with our signature syrup and topped with a light, creamy cloud.", false],
      ["Iced Spanish Latte", "iced-spanish-latte", 22, "/images/menu/iced-spanish-latte.webp", null, false],
      ["Espresso with ice cube", "espresso-with-ice-cube", 16, "/images/menu/espresso-ice-cube.webp", null, false],
      ["Iced Americano", "iced-americano", 18, "/images/menu/iced-americano.webp", null, false],
      ["Iced V60", "iced-v60", 25, "/images/menu/iced-v60.webp", null, true],
    ],
  },
  {
    name: "Hot",
    slug: "hot",
    items: [
      ["Flat White", "flat-white", 25, "/images/menu/flat-white.webp", null, false],
      ["Spanish Flat White", "spanish-flat-white", 27, "/images/menu/flat-white.webp", null, false],
      ["Cortado", "cortado", 22, "/images/menu/cortado.webp", null, false],
      ["Spanish Cortado", "spanish-cortado", 24, "/images/menu/cortado.webp", null, false],
      ["Hot V60", "hot-v60", 25, "/images/menu/hot-v60.webp", null, false],
      ["Hot Americano", "hot-americano", 18, "/images/menu/hot-americano.webp", null, false],
      ["Espresso", "espresso", 16, "/images/menu/espresso.webp", null, false],
    ],
  },
  {
    name: "Acai Smoothies",
    slug: "acai-smoothies",
    items: [
      ["Acai Smoothie", "acai-smoothie", 27, "/images/menu/acai-smoothie.webp", null, true],
    ],
  },
  {
    name: "Cookies",
    slug: "cookies",
    items: [
      ["Chocolate Cookie", "chocolate-cookie", 15, "/images/menu/chocolate-cookie.webp", "A rich chocolate cookie with a gooey Kinder-filled centre, freshly baked every morning.", false],
      ["Red Velvet Cookie", "red-velvet-cookie", 15, "/images/menu/red-velvet-cookie.webp", "A soft red velvet cookie loaded with white chocolate chips, freshly baked every morning.", false],
      ["Classic Cookie", "classic-cookie", 15, "/images/menu/classic-cookie.webp", "A classic soft cookie loaded with milk chocolate chips, freshly baked every morning.", false],
    ],
  },
] as const;

async function main() {
  const username = process.env.SEED_ADMIN_USERNAME;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!username || !password) throw new Error("SEED_ADMIN_USERNAME and SEED_ADMIN_PASSWORD are required.");

  const passwordHash = await bcrypt.hash(password, 12);
  await db.adminUser.upsert({
    where: { username },
    update: {},
    create: { username, passwordHash },
  });

  await db.siteSettings.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      cafeName: "Gancho Cafe",
      shortName: "Gancho",
      defaultCurrency: "AED",
      timezone: "Asia/Dubai",
      siteTitle: "Gancho Cafe",
      siteDescription: "Gancho Cafe.",
      logoUrl: "/icon.png",
      socialImageUrl: "/opengraph-image.png",
      instagramUrl: "https://www.instagram.com/gancho.ae/",
      instagramUsername: "@gancho.ae",
      instagramImageUrl: "/images/gancho-cafe.webp",
      beanzUrl: "https://prod.beanz.ae/app/shops/3yfb41o7bh",
      beanzTitle: "Find us on Beanz",
      beanzCta: "Find us on Beanz",
    },
  });

  await db.heroContent.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      eyebrow: null,
      title: "Good things",
      emphasizedText: "are cooking.",
      imageUrl: "/images/gancho-drop.webp",
      imageAlt: "Gancho Acai Smoothie",
      primaryCtaText: "View menu",
      primaryCtaHref: "#menu",
      secondaryCtaText: "Find us",
      secondaryCtaHref: "#find-us",
    },
  });

  await db.aboutContent.upsert({
    where: { id: "main" },
    update: {},
    create: { id: "main", eyebrow: "About Gancho", heading: "About Gancho", body: "[About Gancho here]" },
  });

  await db.location.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      locationName: "Gancho Cafe",
      venueName: "Khalifa University",
      building: "Building L",
      campus: "Main Campus",
      district: "Hadbat Al Za’faranah",
      city: "Abu Dhabi",
      region: "Abu Dhabi",
      country: "AE",
      latitude: 24.447382,
      longitude: 54.394934,
      mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=24.447382,54.394934&travelmode=driving",
      mapsEmbedUrl: "https://www.google.com/maps?q=24.447382,54.394934&z=17&output=embed",
    },
  });

  for (let day = 0; day < 7; day += 1) {
    await db.openingHour.upsert({
      where: { dayOfWeek: day },
      update: {},
      create: { dayOfWeek: day, displayOrder: day, isOpen: true, openTime: "08:00", closeTime: "17:00" },
    });
  }

  for (let categoryIndex = 0; categoryIndex < categories.length; categoryIndex += 1) {
    const source = categories[categoryIndex];
    const category = await db.menuCategory.upsert({
      where: { slug: source.slug },
      update: { name: source.name, displayOrder: categoryIndex },
      create: { name: source.name, slug: source.slug, displayOrder: categoryIndex },
    });
    for (let itemIndex = 0; itemIndex < source.items.length; itemIndex += 1) {
      const [name, slug, price, imageUrl, description, isTrending] = source.items[itemIndex];
      const trendingOrder = slug === "acai-smoothie" ? 0 : slug === "iced-v60" ? 1 : slug === "cloud-latte" ? 2 : null;
      await db.menuItem.upsert({
        where: { slug },
        update: { name, price, imageUrl, description, isTrending, trendingOrder, categoryId: category.id, displayOrder: itemIndex },
        create: { name, slug, price, imageUrl, imageAlt: name, description, isTrending, trendingOrder, categoryId: category.id, displayOrder: itemIndex },
      });
    }
  }
}

main()
  .then(() => console.log("Gancho content and admin account seeded."))
  .finally(() => db.$disconnect());
