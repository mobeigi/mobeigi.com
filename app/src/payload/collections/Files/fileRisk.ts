import type { File } from '@/payload-types';

export const fileRisks = {
  unknown: {
    label: 'Unknown',
    description: 'This file has not been checked for safety.',
  },
  safe: {
    label: 'Safe',
    description: 'This file has been checked and no known threats were found.',
  },
  'potentially-unwanted': {
    label: 'Potentially Unwanted',
    description: 'This file may contain unwanted software or behaviours.',
  },
  malicious: {
    label: 'Malicious',
    description: 'This file is known to be malicious.',
  },
} as const satisfies Record<File['risk'], { label: string; description: string }>;
