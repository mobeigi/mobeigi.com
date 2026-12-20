'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { StylelessButton } from './button';

// IconWrapper
export const IconWrapper = styled.span`
  display: inline-flex;
  justify-content: center;
  align-items: center;

  svg {
    fill: var(--theme-text-base);

    width: auto;
    height: 1em;
  }
`;

export const IconWrapperButton = styled(IconWrapper).attrs({ as: StylelessButton, type: 'button' })`
  color: inherit;
  font: inherit;

  &:focus-visible {
    outline: 0.125em solid currentColor;
    outline-offset: 0.125em;
  }
`;

// Bubble style
export const IconWrapperBubble = styled(IconWrapper)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  padding: 0.1em;
  transition: background-color 0.3s ease;
  cursor: pointer;
  user-select: none;

  &:hover {
    background-color: color-mix(in srgb, var(--theme-text-base-highlight) 15%, transparent);

    svg {
      fill: var(--theme-text-base-highlight);
    }
  }

  &:hover:active {
    background-color: color-mix(in srgb, var(--theme-text-base-highlight) 30%, transparent);
  }
`;

export const IconWrapperBubbleButton = styled(IconWrapperBubble).attrs({ as: StylelessButton })``;

export const IconWrapperBubbleLink = styled(IconWrapperBubble).attrs({ as: 'a' })``;

export const IconWrapperBubbleNextLink = styled(IconWrapperBubble).attrs({ as: Link })``;

// Tile style
export const IconWrapperTileButton = styled.button`
  display: grid;
  flex-shrink: 0;
  place-items: center;
  inline-size: 1.5em;
  block-size: 1.5em;
  padding: 0;
  border: 0.07em solid var(--theme-container-accent);
  border-radius: 0.25em;
  background: var(--theme-container-background);
  color: var(--theme-text-base);

  &:hover {
    background: var(--theme-element-background);
  }

  &:focus {
    box-shadow: none;
  }

  &:focus-visible {
    outline: 0.125em solid var(--theme-text-subtle);
    outline-offset: 0.125em;
  }

  > svg {
    inline-size: 1em;
    block-size: 1em;
  }

  @media (scripting: none) {
    display: none;
  }
`;

// Other
export const IconAndTextContainer = styled.span`
  display: flex;
  gap: 0.2em;
  justify-content: center;
  align-items: center;
`;
