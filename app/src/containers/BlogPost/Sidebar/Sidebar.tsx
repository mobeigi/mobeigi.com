'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { HeadingElement } from '@/utils/react/extractHeadings';
import { SidebarContainer, TableOfContentsNav, SectionHeading, tocFade } from './styled';
import { SidebarProps } from './types';

const MAX_VISIBLE_DEPTH = 2;
const HEADING_ACTIVATION_BUFFER_PX = 8;
const SCROLL_EDGE_TOLERANCE_PX = 1;

type FragmentJump = {
  target: HTMLElement;
  landedAt?: number;
};

const indexVisiblePaths = (headings: HeadingElement[]) => {
  const paths = new Map<string, HeadingElement[]>();

  const visit = (heading: HeadingElement, path: HeadingElement[]) => {
    const visiblePath = path.length < MAX_VISIBLE_DEPTH ? [...path, heading] : path;
    // Fragments resolve to the first element when a post has repeated heading IDs.
    if (!paths.has(heading.text)) paths.set(heading.text, visiblePath);
    heading.children.forEach((child) => visit(child, visiblePath));
  };

  headings.forEach((heading) => visit(heading, []));
  return paths;
};

const getFragmentId = () => {
  const fragment = window.location.hash.slice(1);
  try {
    return decodeURIComponent(fragment);
  } catch {
    return fragment;
  }
};

export const Sidebar = ({ headings }: SidebarProps) => {
  const navRef = useRef<HTMLElement>(null);
  const [activeHeadingId, setActiveHeadingId] = useState<string | null>(null);
  const [overflow, setOverflow] = useState({ top: false, bottom: false });
  const visiblePaths = useMemo(() => indexVisiblePaths(headings), [headings]);
  const activePath = activeHeadingId ? visiblePaths.get(activeHeadingId) : undefined;
  const currentHeading = activePath?.at(-1);
  const hasHeadings = headings.length > 0;

  useEffect(() => {
    const contents = document.getElementById('blogpost-contents');
    if (!contents) return;

    const articleHeadings = Array.from(
      contents.querySelectorAll<HTMLElement>('h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]'),
    ).filter((heading) => visiblePaths.has(heading.id));
    const firstHeading = articleHeadings[0];
    const lastHeading = articleHeadings.at(-1);
    if (!firstHeading || !lastHeading) return;

    const nav = navRef.current;
    let fragmentJump: FragmentJump | null = null;

    const syncToScroll = () => {
      const scrollMargin = parseFloat(getComputedStyle(firstHeading).scrollMarginTop) || 0;
      const activationLine = scrollMargin + HEADING_ACTIVATION_BUFFER_PX;
      const scrollingElement = document.scrollingElement;
      const scrollY = window.scrollY;
      const maxScroll = scrollingElement
        ? Math.max(0, scrollingElement.scrollHeight - scrollingElement.clientHeight)
        : Infinity;

      if (fragmentJump) {
        const targetTop = fragmentJump.target.getBoundingClientRect().top;
        const landingPosition = Math.max(0, Math.min(scrollY + targetTop - scrollMargin, maxScroll));
        const atDestination = Math.abs(scrollY - landingPosition) <= SCROLL_EDGE_TOLERANCE_PX;
        const { landedAt } = fragmentJump;
        const scrolledAway = landedAt !== undefined && Math.abs(scrollY - landedAt) > SCROLL_EDGE_TOLERANCE_PX;

        if (atDestination && !scrolledAway) {
          // Keep the jump target active even if the article-end fallback would select another heading.
          fragmentJump.landedAt ??= scrollY;
          setActiveHeadingId(fragmentJump.target.id);
          return;
        }

        if (landedAt !== undefined) fragmentJump = null;
      }

      let currentId = null;

      for (const heading of articleHeadings) {
        if (heading.getBoundingClientRect().top > activationLine) break;
        currentId = heading.id;
      }

      // The article can end well before the page does (for example, above comments).
      const atPageBottom = scrollY > 0 && maxScroll - scrollY <= SCROLL_EDGE_TOLERANCE_PX;
      const atArticleEnd = currentId !== null && contents.getBoundingClientRect().bottom <= window.innerHeight / 2;
      if (atPageBottom || atArticleEnd) currentId = lastHeading.id;

      setActiveHeadingId(currentId);
    };

    const syncToFragment = () => {
      const fragmentId = getFragmentId();
      const target = articleHeadings.find((heading) => heading.id === fragmentId);
      fragmentJump = target ? { target } : null;
      syncToScroll();
    };

    const handleScrollEnd = () => {
      if (!fragmentJump || fragmentJump.landedAt !== undefined) return;
      syncToScroll();
      if (fragmentJump?.landedAt === undefined) fragmentJump = null;
    };

    const handleNavClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a') : null;
      // A repeat click on the current fragment doesn't trigger hashchange.
      if (link?.hash === window.location.hash) syncToFragment();
    };

    window.addEventListener('scroll', syncToScroll, { passive: true });
    window.addEventListener('resize', syncToScroll);
    window.addEventListener('hashchange', syncToFragment);
    document.addEventListener('scrollend', handleScrollEnd);
    nav?.addEventListener('click', handleNavClick);
    syncToFragment();

    return () => {
      window.removeEventListener('scroll', syncToScroll);
      window.removeEventListener('resize', syncToScroll);
      window.removeEventListener('hashchange', syncToFragment);
      document.removeEventListener('scrollend', handleScrollEnd);
      nav?.removeEventListener('click', handleNavClick);
    };
  }, [visiblePaths]);

  useEffect(() => {
    const nav = navRef.current;
    const list = nav?.firstElementChild;
    if (!nav || !list) return;

    const syncOverflow = () => {
      const maxScrollTop = nav.scrollHeight - nav.clientHeight;
      const canScroll = nav.clientHeight > 0 && maxScrollTop > SCROLL_EDGE_TOLERANCE_PX;
      const top = canScroll && nav.scrollTop > SCROLL_EDGE_TOLERANCE_PX;
      const bottom = canScroll && maxScrollTop - nav.scrollTop > SCROLL_EDGE_TOLERANCE_PX;
      setOverflow((previous) => (previous.top === top && previous.bottom === bottom ? previous : { top, bottom }));
    };

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(syncOverflow);
    observer?.observe(nav);
    observer?.observe(list);
    nav.addEventListener('scroll', syncOverflow, { passive: true });
    syncOverflow();

    return () => {
      observer?.disconnect();
      nav.removeEventListener('scroll', syncOverflow);
    };
  }, [hasHeadings]);

  useEffect(() => {
    const nav = navRef.current;
    if (!currentHeading || !nav?.clientHeight || nav.scrollHeight <= nav.clientHeight) return;

    const link = nav.querySelector('[aria-current="location"]');
    if (!link) return;

    const viewport = nav.getBoundingClientRect();
    const linkBounds = link.getBoundingClientRect();
    const fadeSize = Math.min(tocFade.sizePx, nav.clientHeight * tocFade.maxViewportFraction);
    const visibleTop = viewport.top + fadeSize;
    const visibleBottom = viewport.bottom - fadeSize;
    if (linkBounds.top < visibleTop) {
      nav.scrollTop += linkBounds.top - visibleTop;
    } else if (linkBounds.bottom > visibleBottom) {
      nav.scrollTop += linkBounds.bottom - visibleBottom;
    }
  }, [currentHeading]);

  const renderHeadings = (items: HeadingElement[], depth: number, expanded = true) => (
    <ol data-expanded={expanded}>
      {items.map((item, index) => {
        const isActive = activePath?.[depth - 1] === item;
        const isCurrent = currentHeading === item;

        return (
          <li key={index} data-active={isActive}>
            <a href={`#${encodeURIComponent(item.text)}`} aria-current={isCurrent ? 'location' : undefined}>
              {item.text}
            </a>
            {depth < MAX_VISIBLE_DEPTH &&
              item.children.length > 0 &&
              renderHeadings(item.children, depth + 1, isActive)}
          </li>
        );
      })}
    </ol>
  );

  return hasHeadings ? (
    <SidebarContainer>
      <SectionHeading>Contents</SectionHeading>
      <TableOfContentsNav
        ref={navRef}
        id="blogpost-table-of-contents-nav"
        aria-label="Table of contents"
        data-overflow-top={overflow.top}
        data-overflow-bottom={overflow.bottom}
      >
        {renderHeadings(headings, 1)}
      </TableOfContentsNav>
    </SidebarContainer>
  ) : null;
};
