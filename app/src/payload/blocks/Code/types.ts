import type { CodeBlock as CodeBlockType } from '@/payload-types';
import type { ReactNode } from 'react';

export type CodeBlockProps = CodeBlockType & {
  hideControls?: boolean;
};

export type CodeBlockControlsProps = {
  code: string;
  language: string;
  children: ReactNode;
};
