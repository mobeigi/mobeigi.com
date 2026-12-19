'use client';

import styled from 'styled-components';
import DownloadSvg from '@/assets/icons/boxicons/bx-arrow-in-down-square-half.svg';
import { breakpoints } from '@/styles/breakpoints';
import { PrimaryButton } from '@/styles/button';
import { ButtonLabel } from '@/styles/spinner';

export const DownloadButton = styled(PrimaryButton)`
  box-sizing: border-box;
  flex: none;
  max-inline-size: 100%;
  gap: 0.35em;

  @media (max-width: ${breakpoints.mobile.maxWidth}px) {
    inline-size: 100%;
  }

  @media (scripting: none) {
    display: none;
  }
`;

export const DownloadLabel = styled(ButtonLabel)`
  display: inline-flex;
  align-items: center;
  gap: 0.35em;
`;

export const DownloadIcon = styled(DownloadSvg)`
  inline-size: 1.1em;
  block-size: 1.1em;
  flex: none;
  fill: currentColor;
`;

export const DownloadWithoutScript = styled('noscript')`
  @media (scripting: none) {
    display: contents;
  }
`;
