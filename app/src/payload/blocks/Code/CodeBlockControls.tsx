'use client';

import { useEffect, useId, useRef, useState } from 'react';
import CheckSvg from '@/assets/icons/boxicons/bx-check.svg';
import CopySvg from '@/assets/icons/boxicons/bx-copy.svg';
import ExpandSvg from '@/assets/icons/boxicons/bx-expand.svg';
import ShrinkSvg from '@/assets/icons/boxicons/bx-shrink.svg';
import XSvg from '@/assets/icons/boxicons/bx-x.svg';
import { CodeBlockActions, CodeBlockFrame, CodeBlockLanguage, CodeBlockViewport, CopyStatusMessage } from './styled';
import type { CodeBlockControlsProps } from './types';

export const CodeBlockControls = ({ code, language, children }: CodeBlockControlsProps) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const viewportId = useId();
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<{ copied: boolean; message: string }>();

  useEffect(() => {
    const viewport = viewportRef.current;
    const content = viewport?.firstElementChild;
    if (expanded || !viewport || !content) return;

    const measureOverflow = () => setCanExpand(viewport.scrollHeight > viewport.clientHeight);
    measureOverflow();

    const observer = new ResizeObserver(measureOverflow);
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, [expanded]);

  useEffect(() => {
    if (!copyFeedback) return;

    const timeout = window.setTimeout(() => setCopyFeedback(undefined), 1800);
    return () => window.clearTimeout(timeout);
  }, [copyFeedback]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopyFeedback({ copied: true, message: 'Copied' });
    } catch {
      setCopyFeedback({ copied: false, message: 'Copy failed' });
    }
  };

  const toggleExpanded = () => {
    setExpanded(!expanded);
    if (expanded) {
      window.requestAnimationFrame(() => frameRef.current?.scrollIntoView({ block: 'nearest' }));
    }
  };

  const expandLabel = expanded ? 'Collapse code' : 'Show full code';
  const ExpandIcon = expanded ? ShrinkSvg : ExpandSvg;
  let CopyIcon = CopySvg;
  if (copyFeedback) {
    CopyIcon = copyFeedback.copied ? CheckSvg : XSvg;
  }

  return (
    <CodeBlockFrame ref={frameRef}>
      <CodeBlockViewport
        ref={viewportRef}
        id={viewportId}
        data-expanded={expanded}
        data-clipped={canExpand && !expanded}
      >
        {children}
      </CodeBlockViewport>
      <CodeBlockActions>
        <CodeBlockLanguage data-language={language} aria-hidden="true" />
        {canExpand && (
          <button
            type="button"
            data-tooltip-id="global-tooltip"
            data-tooltip-content={expandLabel}
            aria-label={expandLabel}
            aria-controls={viewportId}
            aria-expanded={expanded}
            onClick={toggleExpanded}
          >
            <ExpandIcon aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          data-tooltip-id="global-tooltip"
          data-tooltip-content={copyFeedback?.message ?? 'Copy code'}
          aria-label="Copy code"
          onClick={() => void copyCode()}
        >
          <CopyIcon aria-hidden="true" />
        </button>
        <CopyStatusMessage role="status">{copyFeedback?.message}</CopyStatusMessage>
      </CodeBlockActions>
    </CodeBlockFrame>
  );
};
