/** @jest-environment node */

import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { sharpWithSmallestSizeSelection } from '../../sharpWithSmallestSizeSelection';

const width = 64;
const height = 64;
const cropSize = 56;
const pixels = Buffer.from(Array.from({ length: width * height * 3 }, (_, index) => (index * 137) % 251));
const webpOptions = { lossless: true, effort: 6 };

type UploadResult = {
  data: Record<string, unknown>;
  files: { buffer?: { data: number[] }; sourcePath?: string }[];
};

let staticDir: string;

beforeEach(async () => {
  staticDir = await mkdtemp(path.join(tmpdir(), 'media-upload-'));
});

afterEach(async () => {
  await rm(staticDir, { recursive: true, force: true });
});

const createImage = () => sharp(pixels, { raw: { width, height, channels: 3 } });

const generateMediaFiles = (
  input: Buffer,
  name: string,
  mimetype: string,
  {
    tempFilePath,
    resizeWidth,
    crop,
    targetFormat = 'webp',
  }: { tempFilePath?: string; resizeWidth?: number; crop?: boolean; targetFormat?: 'webp' | 'png' } = {},
) => {
  const args = {
    collection: {
      config: {
        slug: 'media',
        upload: {
          mimeTypes: ['image/*', 'video/*', 'audio/*'],
          formatOptions: { format: targetFormat, options: targetFormat === 'webp' ? webpOptions : undefined },
          resizeOptions: resizeWidth ? { width: resizeWidth } : undefined,
          staticDir,
        },
      },
    },
    data: {},
    operation: 'create',
    overwriteExistingFiles: true,
    req: {
      file: { data: tempFilePath ? '' : input.toString('base64'), name, mimetype, size: input.length, tempFilePath },
      query: crop
        ? {
            uploadEdits: {
              crop: { x: 0, y: 0 },
              widthInPixels: cropSize,
              heightInPixels: cropSize,
              focalPoint: { x: 50, y: 50 },
            },
          }
        : {},
    },
  };

  // Run Payload in Node's native ESM loader; Jest runs this suite as CommonJS.
  const result = spawnSync(process.execPath, [path.join(__dirname, 'mediaUploadFixture.ts')], {
    input: JSON.stringify(args),
    encoding: 'utf8',
    timeout: 5000,
  });
  if (result.error || result.status !== 0) {
    throw result.error ?? new Error(result.stderr);
  }
  return JSON.parse(result.stdout) as UploadResult;
};

it('keeps the original bytes and size when re-encoding a WebP would make it larger', async () => {
  const original = await createImage().webp({ quality: 5 }).toBuffer();
  const reencoded = await sharp(original).webp(webpOptions).toBuffer();
  expect(reencoded.length).toBeGreaterThan(original.length);

  const upload = generateMediaFiles(original, 'photo.png', 'image/png');

  expect(upload.data).toMatchObject({ filename: 'photo.webp', mimeType: 'image/webp', filesize: original.length });
  expect(upload.files[0].buffer).toEqual(original.toJSON());
});

it('keeps the original bytes for a temp-file upload when recompression is larger', async () => {
  const original = await createImage().webp({ quality: 5 }).toBuffer();
  const tempFilePath = path.join(staticDir, 'incoming');
  await writeFile(tempFilePath, original);

  const upload = generateMediaFiles(original, 'photo.webp', 'image/webp', { tempFilePath });

  expect(upload.files[0].buffer).toEqual(original.toJSON());
  expect(await readFile(tempFilePath)).toEqual(original);
  expect(upload.data).toMatchObject({ filesize: original.length });
});

it('uses the re-encoded WebP when it is smaller', async () => {
  const original = await createImage().webp(webpOptions).withMetadata().toBuffer();
  const reencoded = await sharp(original).webp(webpOptions).toBuffer();
  expect(reencoded.length).toBeLessThan(original.length);

  const upload = generateMediaFiles(original, 'photo.webp', 'image/webp');

  expect(upload.data).toMatchObject({ filesize: reencoded.length });
  expect(upload.files[0].buffer).toEqual(reencoded.toJSON());
});

it('keeps the original WebP on a size tie', async () => {
  const original = await createImage().webp(webpOptions).toBuffer();
  const reencoded = await sharp(original).webp(webpOptions).toBuffer();
  expect(reencoded.length).toBe(original.length);

  const output = await sharpWithSmallestSizeSelection(original)
    .rotate()
    .toFormat('webp', webpOptions)
    .toBuffer({ resolveWithObject: true });

  expect(output.data).toBe(original);
});

it('keeps the original PNG when the target is PNG and re-encoding makes it larger', async () => {
  const original = await createImage().png({ palette: true, colours: 16 }).toBuffer();
  const reencoded = await sharp(original).png().toBuffer();
  expect(reencoded.length).toBeGreaterThan(original.length);

  const upload = generateMediaFiles(original, 'photo.png', 'image/png', { targetFormat: 'png' });

  expect(upload.data).toMatchObject({ filename: 'photo.png', mimeType: 'image/png', filesize: original.length });
  expect(upload.files[0].buffer).toEqual(original.toJSON());
});

it('recognizes a same-format AVIF encode when Sharp reports HEIF', async () => {
  const original = await createImage().avif({ quality: 10 }).toBuffer();
  const reencoded = await sharp(original).avif().toBuffer();
  expect(reencoded.length).toBeGreaterThan(original.length);

  const output = await sharpWithSmallestSizeSelection(original).avif().toBuffer({ resolveWithObject: true });

  expect(output.data).toBe(original);
});

it('keeps all frames and records the per-frame height for a smaller animated WebP', async () => {
  const original = await sharp(Buffer.concat([pixels, Buffer.from(pixels).reverse()]), {
    raw: { width, height: height * 2, channels: 3, pageHeight: height },
  })
    .webp({ quality: 5, delay: [100, 100] })
    .toBuffer();
  const reencoded = await sharp(original, { animated: true }).webp(webpOptions).toBuffer();
  expect(reencoded.length).toBeGreaterThan(original.length);

  const upload = generateMediaFiles(original, 'animated.webp', 'image/webp');

  expect(upload.data).toMatchObject({ width, height, filesize: original.length });
  expect(upload.files[0].buffer).toEqual(original.toJSON());
});

it('converts non-WebP images even when the WebP is larger', async () => {
  const original = await createImage().jpeg({ quality: 5 }).toBuffer();
  const converted = await sharp(original).webp(webpOptions).toBuffer();
  expect(converted.length).toBeGreaterThan(original.length);

  const upload = generateMediaFiles(original, 'photo.webp', 'image/jpeg');

  expect(upload.data).toMatchObject({ filename: 'photo.webp', mimeType: 'image/webp', filesize: converted.length });
  expect(upload.files[0].buffer).toEqual(converted.toJSON());
});

it('applies configured resizing even when the resized WebP is larger', async () => {
  const original = await createImage().webp({ quality: 5 }).toBuffer();
  const resized = await sharp(original)
    .resize({ width: width / 2 })
    .webp(webpOptions)
    .toBuffer();
  expect(resized.length).toBeGreaterThan(original.length);

  const upload = generateMediaFiles(original, 'photo.webp', 'image/webp', { resizeWidth: width / 2 });

  expect(upload.data).toMatchObject({ width: width / 2, height: height / 2, filesize: resized.length });
  expect(upload.files[0].buffer).toEqual(resized.toJSON());
});

it('saves the explicit crop even when the original WebP is smaller', async () => {
  const original = await createImage().webp({ quality: 5 }).toBuffer();
  const crop = await sharp(original).extract({ left: 0, top: 0, width: cropSize, height: cropSize }).toBuffer();
  expect(crop.length).toBeGreaterThan(original.length);

  const upload = generateMediaFiles(original, 'photo.webp', 'image/webp', { crop: true });

  expect(upload.data).toMatchObject({ width: cropSize, height: cropSize, filesize: crop.length });
  expect(upload.files[0].buffer).toEqual(crop.toJSON());
});
