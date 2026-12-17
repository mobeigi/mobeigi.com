'use client';

import styled from 'styled-components';

export const CodeBlockFrame = styled.div`
  position: relative;
  margin-block: 1em;
  padding-block-end: 2rem;
  border: 0.1em solid color-mix(in srgb, var(--theme-code-accent) 15%, transparent);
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
    max-block-size: min(26rem, 50vh);
    overflow: clip;
  }

  &[data-clipped='true'] {
    mask-image: linear-gradient(to bottom, #000 calc(100% - 3.5em), transparent);
  }

  & > pre {
    margin: 0;
  }

  & > pre > code {
    padding-block-end: 0.35rem;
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
  inset-block-end: 0.3rem;
  inset-inline: 1em 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  overflow-anchor: none;

  & > button {
    display: grid;
    flex-shrink: 0;
    place-items: center;
    inline-size: 1.6rem;
    block-size: 1.6rem;
    padding: 0;
    border: 1px solid color-mix(in srgb, var(--theme-code-accent) 30%, transparent);
    border-radius: 0.25rem;
    background: var(--highlightjs-base00);
    color: var(--highlightjs-base05);

    &:hover {
      background: var(--highlightjs-base01);
    }

    &:focus {
      box-shadow: none;
    }

    &:focus-visible {
      outline: 2px solid var(--theme-text-subtle);
      outline-offset: 2px;
    }
  }

  & > button > svg {
    inline-size: 1rem;
    block-size: 1rem;
  }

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
  font-size: 0.75rem;
  line-height: 1;
  text-overflow: ellipsis;
  user-select: none;
  white-space: nowrap;

  &::before {
    content: attr(data-language);
  }
`;

export const CopyStatusMessage = styled.span`
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  user-select: none;
  white-space: nowrap;
`;
