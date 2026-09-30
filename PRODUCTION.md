# Production checklist

## Required configuration

- Set `DATABASE_URL` to persistent storage. SQLite is suitable for a single persistent server; migrate the Prisma datasource to PostgreSQL before deploying to ephemeral or multi-instance infrastructure.
- Set a long random `AUTH_SECRET` and never expose it through a `NEXT_PUBLIC_` variable.
- Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin without a trailing slash.
- Set one-time `SEED_ADMIN_USERNAME` and `SEED_ADMIN_PASSWORD` values for the initial account. Run the seed once, then change the password in `/admin/settings`.
- Configure persistent image storage with `MEDIA_UPLOAD_DIR` and an HTTPS `MEDIA_PUBLIC_BASE_URL`, or replace the adapter in `lib/media-storage.ts` with the hosting provider's object storage adapter.

## Deployment

1. Back up the database and uploaded media.
2. Install locked dependencies with `npm ci`.
3. Generate the database client with `npm run db:generate`.
4. Apply committed migrations with `npm run db:deploy`.
5. Run `npm run db:seed` only for a new environment.
6. Run `npm run lint`, `npm audit`, and `npm run build`.
7. Start with `npm start` behind HTTPS and a trusted reverse proxy.

## Verification and rollback

- Verify `/`, `/admin/login`, a protected `/admin` redirect, image upload, menu editing, SEO tags, `robots.txt`, `sitemap.xml`, and the themed 404 page.
- Confirm backups can be restored before the first production content edit.
- Roll back the application and database together when a migration changes the schema. Uploaded media should be versioned or retained during rollback.
- Monitor server errors, failed login volume, disk usage, database health, and media-storage availability.
