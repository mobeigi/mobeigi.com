'use client';

import styled from 'styled-components';

export const tocFade = { sizePx: 72, maxViewportFraction: 0.25 };
const tocFadeSize = `min(${tocFade.sizePx}px, ${tocFade.maxViewportFraction * 100}%)`;

export const SidebarContainer = styled.section`
  display: flex;
  flex-direction: column;
  min-block-size: 0;

  padding-left: 1em;
  padding-right: 1em;
  padding-top: 1em;
  padding-bottom: 1em;
  box-sizing: border-box;
`;

export const SectionHeading = styled.h2`
  /* Style as h5 */
  font-size: 1.25em;

  margin-top: 0;
  margin-bottom: 1em;
`;

export const TableOfContentsNav = styled.nav`
  overflow-y: auto;
  scrollbar-width: none;
  overflow-wrap: anywhere;

  &::-webkit-scrollbar {
    display: none;
  }

  &[data-overflow-top='true'] {
    mask-image: linear-gradient(to bottom, transparent, #000 ${tocFadeSize});
  }

  &[data-overflow-bottom='true'] {
    mask-image: linear-gradient(to bottom, #000 calc(100% - ${tocFadeSize}), transparent);
  }

  &[data-overflow-top='true'][data-overflow-bottom='true'] {
    mask-image: linear-gradient(
      to bottom,
      transparent,
      #000 ${tocFadeSize},
      #000 calc(100% - ${tocFadeSize}),
      transparent
    );
  }

  ol {
    display: flex;
    flex-direction: column;
    gap: 1em;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  ol[data-expanded='false']:not(:has(:focus-visible)) {
    display: none;
  }

  li {
    padding: 0;
  }

  > ol > li {
    border-inline-start: 0.22em solid transparent;
    padding-inline-start: 0.65em;
  }

  > ol > li[data-active='true'] {
    border-inline-start-color: var(--theme-text-link);
  }

  ol ol {
    margin-block-start: 0.5em;
    padding-inline-start: 1em;
    gap: 0.5em;
  }

  li a {
    color: var(--theme-text-subtle);
    transition: color 50ms ease-in-out;
  }

  li a:hover {
    color: var(--theme-text-subtle-highlight);
  }

  li[data-active='true'] > a {
    color: var(--theme-text-link);
  }
`;
