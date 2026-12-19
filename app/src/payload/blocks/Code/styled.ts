'use client';

import styled from 'styled-components';

export const CodeBlockFrame = styled.div`
  position: relative;
  margin-block: 1em;
  padding-block-end: 2em;
  border: 0.1em solid color-mix(in srgb, var(--theme-element-accent) 15%, transparent);
  border-radius: 0.4em;
  background: var(--highlightjs-base00);
  scroll-margin-block-start: var(--header-height, 0px);

  /* Without JavaScript the controls are hidden, so remove the space reserved for them. */
  @media (scripting: none) {
    padding-block-end: 0;
  }
`;

export const CodeBlockViewport = styled.div`
  &[data-expanded='false'] {
    max-block-size: min(26em, 50vh);
    overflow: clip;
  }

  &[data-clipped='true'] {
    mask-image: linear-gradient(to bottom, #000 calc(100% - 3.5em), transparent);
  }

  & > pre {
    margin: 0;
  }

  & > pre > code {
    padding-block-end: 0.35em;
    border: 0;
    background: transparent;
  }

  /* Without JavaScript there is no Expand button, so show the full snippet. */
  @media (scripting: none) {
    &[data-expanded='false'] {
      max-block-size: none;
      overflow: visible;
    }

    & > pre > code {
      padding-block-end: 1em;
    }
  }
`;

export const CodeBlockActions = styled.div`
  position: absolute;
  inset-block-end: 0.3em;
  inset-inline: 1em 0.5em;
  display: flex;
  align-items: center;
  gap: 0.25em;
  overflow-anchor: none;

  /* Hide the controls when JavaScript is disabled and the buttons cannot work. */
  @media (scripting: none) {
    display: none;
  }
`;

export const CodeBlockLanguage = styled.span`
  flex: 1;
  min-inline-size: 0;
  overflow: hidden;
  color: var(--theme-text-subtle);
  font-size: 0.75em;
  line-height: 1;
  text-overflow: ellipsis;
  user-select: none;
  white-space: nowrap;

  &::before {
    content: attr(data-language);
  }
`;
