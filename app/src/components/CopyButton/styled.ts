'use client';

import styled from 'styled-components';

export const CopyStatusMessage = styled.span`
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  user-select: none;
  white-space: nowrap;
`;
