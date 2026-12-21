import { buildConfig } from 'payload';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
// import sharp from 'sharp';
import { sharpWithSmallestSizeSelection } from '@payload/sharpWithSmallestSizeSelection';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor, HTMLConverterFeature, EXPERIMENTAL_TableFeature } from '@payloadcms/richtext-lexical';
import { seoPlugin } from '@payloadcms/plugin-seo';
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs';
import { redirectsPlugin } from '@payloadcms/plugin-redirects';
import { mcpPlugin } from '@payloadcms/plugin-mcp';
import { nodemailerAdapter } from '@payloadcms/email-nodemailer';
import { viewCounterPlugin } from 'payload-view-counter';

import { Users } from '@payload/collections/Users';
import { Media } from '@payload/collections/Media';
import { Files } from '@payload/collections/Files';
import { PrivateFiles } from '@payload/collections/PrivateFiles';
import { Posts } from '@payload/collections/Posts';
import { revalidatePost } from '@payload/collections/Posts/hooks/revalidatePost';
import { Category } from '@payload/collections/Category';
import { Comments } from '@payload/collections/Comments';
import { Projects } from '@payload/collections/Projects';
import { Resume } from '@payload/globals/Resume';

import { revalidateRedirects } from '@payload/hooks/revalidateRedirects';
import { requireEnvVar } from '@/utils/env';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Files, PrivateFiles, Posts, Category, Comments, Projects],
  db: postgresAdapter({
    migrationDir: './src/payload/migrations',
    pool: {
      host: requireEnvVar(process.env.PAYLOAD_DATABASE_HOST, 'PAYLOAD_DATABASE_HOST'),
      port: Number(requireEnvVar(process.env.PAYLOAD_DATABASE_PORT, 'PAYLOAD_DATABASE_PORT')),
      user: requireEnvVar(process.env.PAYLOAD_DATABASE_USER, 'PAYLOAD_DATABASE_USER'),
      password: requireEnvVar(process.env.PAYLOAD_DATABASE_PASS, 'PAYLOAD_DATABASE_PASS'),
      database: requireEnvVar(process.env.PAYLOAD_DATABASE_DATABASE_NAME, 'PAYLOAD_DATABASE_DATABASE_NAME'),
    },
  }),
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => {
      return [
        ...defaultFeatures,
        EXPERIMENTAL_TableFeature(),
        HTMLConverterFeature({
          converters: ({ defaultConverters }) => [...defaultConverters],
        }),
      ];
    },
  }),
  email: nodemailerAdapter({
    defaultFromAddress: requireEnvVar(process.env.PAYLOAD_FROM_EMAIL_ADDRESS, 'PAYLOAD_FROM_EMAIL_ADDRESS'),
    defaultFromName: requireEnvVar(process.env.PAYLOAD_FROM_NAME, 'PAYLOAD_FROM_NAME'),
    transportOptions: {
      host: requireEnvVar(process.env.SMTP_HOST, 'SMTP_HOST'),
      port: requireEnvVar(process.env.SMTP_PORT, 'SMTP_PORT'),
      auth: {
        user: requireEnvVar(process.env.SMTP_USER, 'SMTP_USER'),
        pass: requireEnvVar(process.env.SMTP_PASS, 'SMTP_PASS'),
      },
    },
  }),
  globals: [Resume],
  secret: requireEnvVar(process.env.PAYLOAD_SECRET, 'PAYLOAD_SECRET'),
  // Restore when Payload can keep the smaller same-format upload: https://github.com/mobeigi/mobeigi.com/issues/270
  // sharp: sharp,
  sharp: sharpWithSmallestSizeSelection,
  telemetry: false,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  plugins: [
    seoPlugin({}),
    nestedDocsPlugin({
      collections: ['category'],
      generateLabel: (_, doc) => doc.title as string,
      // TODO: Can this type be improved?
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
    }),
    nestedDocsPlugin({
      collections: ['comments'],
      generateLabel: (_, doc) => doc.displayName as string,
      // TODO: Can this type be improved?
      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
      generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.id}`, ''),
    }),
    redirectsPlugin({
      collections: [Posts.slug, Category.slug],
      overrides: {
        hooks: {
          afterChange: [revalidateRedirects],
        },
      },
    }),
    mcpPlugin({
      collections: {
        [Users.slug]: { enabled: { find: true } },
        [Media.slug]: { enabled: true },
        [Files.slug]: { enabled: true },
        [PrivateFiles.slug]: { enabled: true },
        [Posts.slug]: { enabled: true },
        [Category.slug]: { enabled: true },
        [Comments.slug]: { enabled: true },
        [Projects.slug]: { enabled: true },
        redirects: { enabled: true },
      },
      globals: {
        [Resume.slug]: { enabled: true },
      },
    }),
    viewCounterPlugin({
      trustForwardedFor: true,
      collections: {
        posts: {
          counters: [{ name: 'views', excludeCrawlers: true, dedupe: {} }],
          canEdit: () => true,
          afterManualCountUpdate: async ({ req, id }) => {
            const post = await req.payload.findByID({
              collection: 'posts',
              id,
              depth: 0,
              disableErrors: true,
              overrideAccess: false,
              req,
            });
            if (post) await revalidatePost(req, post);
          },
        },
      },
    }),
  ],
});
