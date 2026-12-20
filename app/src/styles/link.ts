'use client';

import styled, { css } from 'styled-components';
import Link from 'next/link';

export const baseLinkStyles = css`
  color: var(--theme-text-base);
  &:hover {
    color: var(--theme-text-base-highlight);

    svg {
      fill: var(--theme-text-base-highlight);
    }
  }
`;

export const StyledBaseLink = styled(Link)`
  ${baseLinkStyles}
`;

export const subtleLinkStyles = css`
  color: var(--theme-text-subtle);
  &:hover {
    color: var(--theme-text-subtle-highlight);

    svg {
      fill: var(--theme-text-subtle-highlight);
    }
  }
`;

export const StyledSublteLink = styled(Link)`
  ${subtleLinkStyles}
`;

export const linkStyles = css`
  color: var(--theme-text-link);
  &:hover {
    color: var(--theme-text-link-highlight);

    svg {
      fill: var(--theme-text-link-highlight);
    }
  }
`;

export const StyledLink = styled(Link)`
  ${linkStyles}
`;
