import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import type { CollectionBeforeValidateHook } from 'payload';
import type { File } from '@/payload-types';

const hashFile = async (filePath: string) => {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(filePath)) {
    hash.update(chunk as Buffer);
  }
  return hash.digest('hex');
};

export const setUploadMetadata =
  (filesDirectory: string): CollectionBeforeValidateHook<File> =>
  async ({ data, operation, originalDoc, req }) => {
    if (!data) return data;

    if (!req.file) {
      if (operation !== 'update' || !originalDoc || originalDoc.sha256 || data.sha256) return data;

      const { filename } = originalDoc;
      if (!filename || filename === '.' || filename === '..' || /[/\\:]/.test(filename)) return data;

      try {
        return { ...data, sha256: await hashFile(path.join(filesDirectory, filename)) };
      } catch (err) {
        req.payload.logger.warn({ err, fileId: originalDoc.id, msg: 'Could not backfill the file checksum.' });
        return data;
      }
    }

    // Payload has already processed the upload (including image edits) by this point.
    const sha256 = req.file.tempFilePath
      ? await hashFile(req.file.tempFilePath)
      : createHash('sha256').update(req.file.data).digest('hex');
    if (originalDoc && sha256 !== originalDoc.sha256) {
      return { ...data, sha256, risk: 'unknown' };
    }

    return { ...data, sha256 };
  };
