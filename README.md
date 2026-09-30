# Gancho Cafe

A mobile-first public website with a protected content-management dashboard.

## Run locally

```bash
npm install
npm run db:setup
npm run dev
```

Open `http://localhost:3000`.

Before deploying, set the public site origin so canonical URLs, the sitemap and structured data use the final domain:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.ae
```

Use the origin only, without a path or trailing slash.

## Production

```bash
npm run build
npm start
```

Website content, menu data, business details, hours and SEO settings are stored in the database and edited at `/admin`. Local seed credentials come from `SEED_ADMIN_USERNAME` and `SEED_ADMIN_PASSWORD`; change them before production and use the Settings page to rotate the password.

SEO metadata is configured in `app/layout.tsx`, with crawler and install metadata in `app/robots.ts`, `app/sitemap.ts` and `app/manifest.ts`.

Production uses PostgreSQL through `DATABASE_URL`. On Vercel, image uploads use the connected Vercel Blob store through short-lived OIDC credentials. Other hosts can provide `MEDIA_UPLOAD_DIR` and `MEDIA_PUBLIC_BASE_URL` for persistent filesystem storage.
