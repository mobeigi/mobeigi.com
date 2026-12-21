import type { CollectionConfig } from 'payload';

import path from 'node:path';

import { anyone } from '@payload/access/anyone';
import { authenticated } from '@payload/access/authenticated';
import { fileRisks } from './fileRisk';
import { revalidateFileAfterChange } from './hooks/revalidateFile';
import { setUploadMetadata } from './hooks/setUploadMetadata';

const filesDirectory = path.resolve('public/uploads/files');

export const Files: CollectionConfig = {
  slug: 'files',
  labels: { singular: 'File', plural: 'Files' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  hooks: {
    beforeValidate: [setUploadMetadata(filesDirectory)],
    afterChange: [revalidateFileAfterChange],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
    },
    {
      name: 'risk',
      type: 'select',
      required: true,
      defaultValue: 'unknown',
      options: Object.entries(fileRisks).map(([value, { label }]) => ({ label, value })),
      admin: {
        description: 'Risk assessment of the file’s safety.',
      },
    },
    {
      name: 'filePassword',
      type: 'text',
      label: 'Password',
      admin: {
        description: 'Password to open the file, shown in plaintext on the download card.',
      },
    },
    {
      name: 'sha256',
      type: 'text',
      label: 'SHA-256 checksum',
      admin: { readOnly: true },
      validate: (value: string | null | undefined) =>
        !value || /^[a-f0-9]{64}$/.test(value) || 'Enter a 64-character lowercase SHA-256 checksum.',
    },
  ],
  upload: {
    // Upload to a public directory in Next.js making them publicly accessible even outside of Payload
    staticDir: filesDirectory,
  },
};
