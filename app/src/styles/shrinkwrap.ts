// Based on Roman Komarov (Kizu)'s shrinkwrap technique: https://kizu.dev/shrinkwrap-solution/
'use client';

import { createElement, useId, type CSSProperties, type ReactNode } from 'react';
import styled, { keyframes } from 'styled-components';

interface ShrinkwrapProps {
  /** Inline content that can wrap inside a span. */
  children: ReactNode;
  /** CSS length independent of this element's own size. Container units need a query container. */
  limit: string;
  className?: string;
}

const measureStart = keyframes`
  from { --shrinkwrap-start: 0; }
  to { --shrinkwrap-start: 1; }
`;

const measureEnd = keyframes`
  from { --shrinkwrap-end: 0; }
  to { --shrinkwrap-end: 1; }
`;

const Content = styled.span``;
const Source = styled.span``;
const Probe = styled.span``;

const Label = styled.span`
  @property --shrinkwrap-start {
    syntax: '<number>';
    initial-value: 0;
    inherits: true;
  }

  @property --shrinkwrap-end {
    syntax: '<number>';
    initial-value: 0;
    inherits: true;
  }

  display: block;
  min-inline-size: 0;
  overflow-wrap: anywhere;
  text-wrap: balance;

  & > ${Content} > ${Probe} {
    display: none;
  }

  @supports (timeline-scope: --shrinkwrap) and (inset-inline: anchor(inside, 0px)) and
    (inline-size: round(down, 1.5px, 1px)) {
    --shrinkwrap-measuring-width: round(down, max(0px, var(--shrinkwrap-limit)), 1px);
    --shrinkwrap-range: 10000px;
    --shrinkwrap-width: calc((var(--shrinkwrap-start) - var(--shrinkwrap-end)) * var(--shrinkwrap-range));

    overflow: hidden;
    flex: none;
    box-sizing: content-box;
    inline-size: clamp(0px, var(--shrinkwrap-width), var(--shrinkwrap-measuring-width));
    min-inline-size: max(0px, var(--shrinkwrap-width));
    timeline-scope: var(--shrinkwrap-reference);
    animation:
      ${measureStart} linear both,
      ${measureEnd} linear both;
    animation-range:
      0 var(--shrinkwrap-range),
      contain contain var(--shrinkwrap-range);
    animation-timeline: var(--shrinkwrap-reference);

    & > ${Content} {
      display: block;
      position: relative;
      overflow: hidden;
      inline-size: var(--shrinkwrap-measuring-width);
      min-inline-size: min-content;
      inset-inline-start: min(
        0px,
        calc(var(--shrinkwrap-start) * var(--shrinkwrap-range) - var(--shrinkwrap-measuring-width))
      );
    }

    & > ${Content} > ${Source} {
      anchor-name: var(--shrinkwrap-reference);
    }

    & > ${Content} > ${Probe} {
      display: block;
      position: absolute;
      position-anchor: var(--shrinkwrap-reference);
      inset-block: 0;
      inset-inline: anchor(inside, 0px);
      view-timeline: var(--shrinkwrap-reference) inline;
      pointer-events: none;
    }
  }
`;

export const Shrinkwrap = ({ children, limit, className }: ShrinkwrapProps) => {
  const id = useId();
  const style: CSSProperties & Record<`--shrinkwrap-${string}`, string> = {
    '--shrinkwrap-limit': limit,
    '--shrinkwrap-reference': `--shrinkwrap-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`,
  };

  return createElement(
    Label,
    { className, style },
    createElement(Content, null, createElement(Source, null, children), createElement(Probe, { 'aria-hidden': true })),
  );
};
