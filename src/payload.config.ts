import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { buildConfig } from 'payload';
import sharp from 'sharp';

import { Media } from './collections/Media';
import { Posts } from './collections/Posts';
import { Users } from './collections/Users';
import { Work } from './collections/Work';
import { BlogPage, ContactPage, Home, ServicesPage, WorkPage } from './globals';
import { SiteSettings } from './globals/SiteSettings';
import { siteUrl } from './lib/urls';
import { migrations } from './migrations';
import { seo } from './seoPlugin';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production';

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: dirname },
  },
  collections: [Posts, Work, Media, Users],
  globals: [SiteSettings, Home, ServicesPage, WorkPage, BlogPage, ContactPage],
  localization: {
    locales: ['nl', 'en-US'],
    defaultLocale: 'nl',
    fallback: true,
  },
  editor: lexicalEditor(),
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    migrationDir: path.resolve(dirname, 'migrations'),
    // Applied at startup in production; development pushes the schema directly
    prodMigrations: migrations,
  }),
  maxDepth: 3,
  graphQL: { disable: true },
  cors: isProduction ? [siteUrl] : [],
  csrf: isProduction ? [siteUrl] : [],
  sharp,
  plugins: [seo],
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
});
