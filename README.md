# Gancho Cafe

The website for [Gancho](https://gancho-nine.vercel.app), a small coffee spot on the Khalifa University campus in
Abu Dhabi. I love supporting small businesses and the people who start them, so I built and set this up for them
completely free.

![The Gancho homepage](docs/screenshots/site.jpg)

## The site

It's made for phones first, since that's how most people find a cafe. You get the latest drop up top, a trending
section, the full menu with prices, opening hours, directions and their Instagram, all in Gancho's own look.

<p>
  <img src="docs/screenshots/site-phone.jpg" alt="The homepage on a phone" width="260">
  &nbsp;&nbsp;
  <img src="public/media/gancho-mobile-ad-preview.gif" alt="A short vertical ad made from the site" width="260">
</p>

A few small touches:

- The "Open now" badge is worked out live in Abu Dhabi time, and it handles holidays and special hours, including
  hours that run past midnight.
- It can be installed to a phone's home screen like an app.
- Search engines get proper structured data for a coffee shop, plus a sitemap and preview images for when the link
  is shared.
- I also put together a short vertical ad for their Instagram (the GIF above). A script records the real site and
  turns it into a video, so the ad updates whenever the menu does.

## The backend

The owners don't have to touch code. Everything on the site, from the menu, prices and photos to the hours, location
and links, is edited from a dashboard at `/admin`.

![The admin dashboard](docs/screenshots/admin-dashboard.jpg)

<p>
  <img src="docs/screenshots/admin-menu.jpg" alt="Editing the menu" width="49%">
  <img src="docs/screenshots/admin-hours.jpg" alt="Editing opening hours" width="49%">
</p>

- Menu items can be added, reordered, hidden or marked as trending, and the site updates straight away.
- Photos are resized and converted to WebP when uploaded, so the site stays fast on mobile data.
- The login uses hashed passwords and secure session cookies, and locks for 15 minutes after five wrong passwords.

## Under the hood

Next.js 16 and React 19, with PostgreSQL through Prisma, Zod for validating every form, and Vercel for hosting, with
images stored in Vercel Blob. There's a short [production checklist](PRODUCTION.md) for deploying it somewhere new.
