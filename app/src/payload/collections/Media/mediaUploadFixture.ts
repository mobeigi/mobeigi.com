import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { generateFileData } from '../../../../node_modules/payload/dist/uploads/generateFileData.js';

const { sharpWithSmallestSizeSelection } = createRequire(import.meta.url)(
  '../../sharpWithSmallestSizeSelection.ts',
) as typeof import('../../sharpWithSmallestSizeSelection');

type UploadArgs = Parameters<typeof generateFileData>[0];
type FixtureArgs = Omit<UploadArgs, 'req'> & {
  req: Pick<UploadArgs['req'], 'query'> & {
    file: Omit<NonNullable<UploadArgs['req']['file']>, 'data'> & { data: string };
  };
};

const args = JSON.parse(readFileSync(0, 'utf8')) as FixtureArgs;
if (process.platform === 'win32' && args.req.file.tempFilePath) {
  // Let Payload write back to the temp path after Sharp has processed it.
  sharpWithSmallestSizeSelection.cache({ files: 0 });
}
const result = await generateFileData({
  ...args,
  req: {
    ...args.req,
    file: { ...args.req.file, data: Buffer.from(args.req.file.data, 'base64') },
    payload: { config: { sharp: sharpWithSmallestSizeSelection }, logger: { error: console.error } },
  } as unknown as UploadArgs['req'],
});

process.stdout.write(JSON.stringify(result));
