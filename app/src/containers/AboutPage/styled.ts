'use client';

import { IconAndTextContainer, IconWrapper } from '@/styles/icon';
import styled from 'styled-components';
import { breakpoints } from '@/styles/breakpoints';

export const ImageWrapper = styled.div`
  width: 750px;
  max-width: 100%;
  margin: 0 auto;

  img {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 0.2em;
  }
`;

export const ProgrammingLanguagesContainer = styled.div`
  display: flex;
  justify-content: space-around;
  gap: 1em;
  color: var(--theme-text-subtle);

  @media (max-width: ${breakpoints.mobile.maxWidth}px) {
    flex-wrap: wrap;
    & span {
      min-width: 16%;
    }
  }
`;

export const ProgrammingLanguageIconAndTextContainer = styled(IconAndTextContainer)`
  flex-direction: column;
  gap: 0.4em;
  svg {
    font-size: 2em;
  }
`;

export const CustomIconWrapper = styled(IconWrapper)`
  svg {
    fill: var(--theme-text-subtle);
  }
`;
