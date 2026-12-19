'use client';

import { useEffect, useId, useRef, useState } from 'react';
import ExpandSvg from '@/assets/icons/boxicons/bx-expand.svg';
import ShrinkSvg from '@/assets/icons/boxicons/bx-shrink.svg';
import CopyButton from '@/components/CopyButton';
import { IconWrapperTileButton } from '@/styles/icon';
import { CodeBlockActions, CodeBlockFrame, CodeBlockLanguage, CodeBlockViewport } from './styled';
import type { CodeBlockControlsProps } from './types';

export const CodeBlockControls = ({ code, language, children }: CodeBlockControlsProps) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const viewportId = useId();
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);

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

  const toggleExpanded = () => {
    setExpanded(!expanded);
    if (expanded) {
      window.requestAnimationFrame(() => frameRef.current?.scrollIntoView({ block: 'nearest' }));
    }
  };

  const expandLabel = expanded ? 'Collapse code' : 'Show full code';
  const ExpandIcon = expanded ? ShrinkSvg : ExpandSvg;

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
          <IconWrapperTileButton
            type="button"
            data-tooltip-id="global-tooltip"
            data-tooltip-content={expandLabel}
            aria-label={expandLabel}
            aria-controls={viewportId}
            aria-expanded={expanded}
            onClick={toggleExpanded}
          >
            <ExpandIcon aria-hidden="true" />
          </IconWrapperTileButton>
        )}
        <CopyButton value={code} label="Copy code" />
      </CodeBlockActions>
    </CodeBlockFrame>
  );
};
