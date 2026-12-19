'use client';

import { useEffect, useState } from 'react';
import CheckSvg from '@/assets/icons/boxicons/bx-check.svg';
import CopySvg from '@/assets/icons/boxicons/bx-copy.svg';
import XSvg from '@/assets/icons/boxicons/bx-x.svg';
import { IconWrapperTileButton } from '@/styles/icon';
import { CopyStatusMessage } from './styled';
import type { CopyButtonProps } from './types';

export const CopyButton = ({ value, label }: CopyButtonProps) => {
  const [feedback, setFeedback] = useState<{ copied: boolean; message: string }>();

  useEffect(() => {
    if (!feedback) return;

    const timeout = window.setTimeout(() => setFeedback(undefined), 1800);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback({ copied: true, message: 'Copied' });
    } catch {
      setFeedback({ copied: false, message: 'Copy failed' });
    }
  };

  let Icon = CopySvg;
  if (feedback) {
    Icon = feedback.copied ? CheckSvg : XSvg;
  }

  return (
    <>
      <IconWrapperTileButton
        type="button"
        data-tooltip-id="global-tooltip"
        data-tooltip-content={feedback?.message ?? label}
        aria-label={label}
        onClick={() => void copy()}
      >
        <Icon aria-hidden="true" />
      </IconWrapperTileButton>
      <CopyStatusMessage role="status">{feedback?.message}</CopyStatusMessage>
    </>
  );
};
