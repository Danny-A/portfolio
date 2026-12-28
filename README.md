# Portfolio

Personal portfolio built with Next.js 16 and [Payload](https://payloadcms.com/)
(CMS in the same app, admin at `/admin`), on Postgres.

## Development

Requires Node 24.22.3+ and Docker.

```bash
docker run -d --name portfolio-postgres -e POSTGRES_USER=portfolio -e POSTGRES_PASSWORD=portfolio-local -e POSTGRES_DB=portfolio -p 127.0.0.1:5436:5432 postgres:16-alpine
```

```bash
cp .env.example .env
```

```bash
pnpm install
```

```bash
pnpm dev
```

## Content model

- Collections: `posts`, `work`, `media`, `users` (`src/collections/`)
- Globals: site settings and one per page (`src/globals/`)
- Languages: `nl` (default) and `en-US`

Publishing in the admin refreshes the site directly; no deploy needed.

## Changing the schema

In development the schema is pushed to the local database automatically. Before
committing:

```bash
pnpm payload migrate:create
```

```bash
pnpm generate:types
```

After adding admin components or editor features:

```bash
pnpm generate:importmap
```

Migrations run automatically when the production server starts. Never point a
development server at the production database.

## Deployment (Coolify)

1. Create a Postgres database in the same project; keep it private and use its
   internal URL.
2. Create the app with the **Dockerfile** build pack, port `3000`.
3. Environment variables:
   - Runtime only: `DATABASE_URL`, `PAYLOAD_SECRET`
   - Build and runtime: `NEXT_PUBLIC_SITE_URL`, `GA_TRACKING_ID`
4. Add a volume mounted at `/app/media`.
5. Health check: HTTP `GET /health`.
6. One replica, no host port mapping.
7. Open `/admin` and create your user before pointing the domain at the app: the
   first visitor can register it.

There are no backups configured: losing the database or volume loses the
content.

## Importing from Contentful (one-off)

Needs the `CONTENTFUL_*` variables in `.env`, an empty database and an empty
local `media/` folder (otherwise the CV gets a new file name).

Local:

```bash
pnpm payload run scripts/import-contentful.ts
```

Production: the Docker image does not contain the script, so run it from your
machine.

1. Make the Coolify database reachable for a moment (temporary public port or
   SSH tunnel).
2. Run the import with that connection string. `NODE_ENV=production` applies the
   migrations instead of pushing the schema:

   ```bash
   NODE_ENV=production DATABASE_URL=postgres://... pnpm payload run scripts/import-contentful.ts
   ```

3. Copy the files in `media/` into the app's `/app/media` volume, owned by
   uid 1001.
4. Close the database port again.

## Scripts

`pnpm dev`, `pnpm build`, `pnpm start`, `pnpm lint`, `pnpm test`,
`pnpm test:coverage`
