/**
 * Proxies Sharp to choose which image file Payload saves on upload.
 *
 * 1. Run Sharp as usual. If the format changes or an explicit edit is applied, use Sharp's output.
 * 2. Otherwise, use Sharp's output only if it is smaller than the original. On a tie, keep the original.
 */
import { readFile, stat } from 'node:fs/promises';
import sharp, { type OutputInfo, type Sharp, type SharpOptions } from 'sharp';

export const sharpWithSmallestSizeSelection = new Proxy(sharp, {
  apply(factory, thisArg: unknown, args: [unknown?, SharpOptions?]) {
    const [input, options] = args;
    if (typeof input !== 'string' && !Buffer.isBuffer(input)) {
      return Reflect.apply(factory, thisArg, args) as Sharp;
    }

    const pipeline = factory(input, options);
    let hasEdits = options?.page !== undefined || (options?.pages !== undefined && options.pages !== -1);

    const wrapped: Sharp = new Proxy(pipeline, {
      get(target, method) {
        const value: unknown = Reflect.get(target, method);
        if (typeof value !== 'function') return value;

        return (...methodArgs: unknown[]) => {
          const [opts] = methodArgs;
          if (
            method === 'resize' ||
            method === 'trim' ||
            method === 'extract' ||
            (method === 'rotate' && typeof opts === 'number')
          ) {
            hasEdits = true;
          }

          if (
            method === 'toBuffer' &&
            !hasEdits &&
            opts &&
            typeof opts === 'object' &&
            'resolveWithObject' in opts &&
            opts.resolveWithObject === true
          ) {
            return target
              .toBuffer({ resolveWithObject: true })
              .then((encoded) => preferSmallerImage(target, encoded, input));
          }

          const result: unknown = Reflect.apply(value, target, methodArgs);
          // Keep fluent calls such as rotate().toFormat() on the app-owned wrapper.
          return result === target ? wrapped : result;
        };
      },
    });
    return wrapped;
  },
});

async function preferSmallerImage(
  pipeline: Sharp,
  encoded: { data: Buffer; info: OutputInfo },
  input: string | Buffer,
) {
  const originalSize = typeof input === 'string' ? (await stat(input)).size : input.length;
  if (encoded.data.length < originalSize) return encoded;

  const metadata = await pipeline.metadata();
  if (metadata.format !== encoded.info.format) return encoded;

  // Sharp reports both AVIF and HEIC as HEIF. Compare the codec as well as the container.
  if (metadata.format === 'heif') {
    const { compression } = await sharp(encoded.data).metadata();
    if (!compression || compression !== metadata.compression) return encoded;
  }

  const original = typeof input === 'string' ? await readFile(input) : input;
  return {
    data: original,
    info: {
      format: metadata.format,
      size: original.length,
      width: metadata.width,
      height: metadata.height,
      channels: metadata.channels,
      hasAlpha: metadata.hasAlpha,
      premultiplied: false,
      pages: metadata.pages,
      pageHeight: metadata.pageHeight,
    },
  };
}
