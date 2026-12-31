import { fireEvent, render, screen, within } from '@testing-library/react';
import extractHeadings from '@/utils/react/extractHeadings';
import { Sidebar } from './Sidebar';

const article = (
  <section id="blogpost-contents">
    <h2 id="Overview">Overview</h2>
    <h2 id="General checks">General checks</h2>
    <h4 id="Connection">Connection</h4>
    <h4 id="Auth #1">Auth #1</h4>
    <h5 id="Details">Details</h5>
    <h2 id="Next section">Next section</h2>
    <h3 id="Example">Example</h3>
  </section>
);

const renderSidebar = () => {
  render(
    <>
      {article}
      <Sidebar headings={extractHeadings(article)} />
    </>,
  );
  return within(screen.getByRole('navigation', { name: 'Table of contents' }));
};

const mockHeadingScroll = (articleBottom = 2000) => {
  const headingOrder = ['Overview', 'General checks', 'Connection', 'Auth #1', 'Details', 'Next section', 'Example'];
  let scrollOffset = 0;
  const scrollY = jest.replaceProperty(window, 'scrollY', 0);
  jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    if (this.id === 'blogpost-contents') return new DOMRect(0, -scrollOffset, 100, articleBottom);
    return new DOMRect(0, (headingOrder.indexOf(this.id) + 1) * 100 - scrollOffset, 100, 20);
  });
  return (offset: number) => {
    scrollOffset = offset;
    scrollY.replaceValue(offset);
    fireEvent.scroll(window);
  };
};

const mockPageScrollLimit = (maxScroll: number) => {
  const scrollingElement = document.documentElement;
  Object.defineProperty(document, 'scrollingElement', { configurable: true, value: scrollingElement });
  jest.spyOn(scrollingElement, 'clientHeight', 'get').mockReturnValue(window.innerHeight);
  jest.spyOn(scrollingElement, 'scrollHeight', 'get').mockReturnValue(window.innerHeight + maxScroll);
};

const navigateToFragment = (fragment: string) => {
  window.history.replaceState(null, '', fragment);
  fireEvent(window, new HashChangeEvent('hashchange'));
};

describe('Sidebar', () => {
  afterEach(() => {
    window.history.replaceState(null, '', window.location.pathname);
    Reflect.deleteProperty(document, 'scrollingElement');
    jest.restoreAllMocks();
  });

  it('expands just the current branch and marks the visible parent of a deeper heading', () => {
    const scrollTo = mockHeadingScroll();
    const toc = renderSidebar();
    const generalChecks = toc.getByText('General checks');
    const connection = toc.getByText('Connection').closest('a');
    const auth = toc.getByText('Auth #1').closest('a');
    const example = toc.getByText('Example').closest('a');

    expect(connection?.closest('ol')?.dataset.expanded).toBe('false');
    expect(toc.queryByText('Details')).toBeNull();

    scrollTo(200);
    expect(generalChecks.getAttribute('aria-current')).toBe('location');
    expect(connection?.closest('ol')?.dataset.expanded).toBe('true');
    expect(auth?.closest('ol')?.dataset.expanded).toBe('true');
    expect(example?.closest('ol')?.dataset.expanded).toBe('false');

    scrollTo(500);
    expect(generalChecks.closest('li')?.dataset.active).toBe('true');
    expect(generalChecks.hasAttribute('aria-current')).toBe(false);
    expect(auth?.getAttribute('aria-current')).toBe('location');
    expect(auth?.textContent).toBe('Auth #1');

    scrollTo(700);
    expect(connection?.closest('ol')?.dataset.expanded).toBe('false');
    expect(example?.getAttribute('aria-current')).toBe('location');
  });

  it('opens a deep-linked branch once reached and waits for scroll after a fragment change', () => {
    const scrollTo = mockHeadingScroll();
    window.history.replaceState(null, '', '#Auth%20%231');
    const toc = renderSidebar();
    const auth = toc.getByText('Auth #1').closest('a');

    expect(auth?.getAttribute('href')).toBe('#Auth%20%231');
    expect(auth?.closest('ol')?.dataset.expanded).toBe('false');

    scrollTo(400);
    expect(auth?.getAttribute('aria-current')).toBe('location');

    navigateToFragment('#Next%20section');

    expect(auth?.getAttribute('aria-current')).toBe('location');
    expect(auth?.closest('ol')?.dataset.expanded).toBe('true');
    expect(toc.getByText('Example').closest('ol')?.dataset.expanded).toBe('false');

    scrollTo(600);

    expect(toc.getByRole('link', { name: 'Next section' }).getAttribute('aria-current')).toBe('location');
    expect(auth?.closest('ol')?.dataset.expanded).toBe('false');
  });

  it('marks the last heading once the article ends halfway up the viewport', () => {
    const halfwayScrollOffset = 550;
    const scrollTo = mockHeadingScroll(halfwayScrollOffset + window.innerHeight / 2);
    const toc = renderSidebar();
    const lastHeading = toc.getByText('Example').closest('a');
    const earlierHeading = toc.getByText('Auth #1').closest('a');

    scrollTo(halfwayScrollOffset - 1);
    expect(earlierHeading?.getAttribute('aria-current')).toBe('location');

    scrollTo(halfwayScrollOffset);
    expect(lastHeading?.getAttribute('aria-current')).toBe('location');

    scrollTo(halfwayScrollOffset - 1);
    expect(earlierHeading?.getAttribute('aria-current')).toBe('location');
  });

  it('keeps a fragment destination active near the end until the reader scrolls away', () => {
    const scrollTo = mockHeadingScroll(850);
    const toc = renderSidebar();
    const destination = toc.getByRole('link', { name: 'Next section' });
    const lastHeading = toc.getByText('Example').closest('a');

    navigateToFragment('#Next%20section');
    scrollTo(600);
    expect(destination.getAttribute('aria-current')).toBe('location');

    scrollTo(620);
    expect(lastHeading?.getAttribute('aria-current')).toBe('location');
  });

  it('drops a fragment jump when scrolling stops short of the destination', () => {
    const scrollTo = mockHeadingScroll(850);
    const toc = renderSidebar();
    const lastHeading = toc.getByText('Example').closest('a');

    navigateToFragment('#Next%20section');
    scrollTo(400);
    fireEvent(document, new Event('scrollend'));

    scrollTo(600);
    expect(lastHeading?.getAttribute('aria-current')).toBe('location');
  });

  it('uses the final heading on a later manual visit to the bottom despite a leftover fragment', () => {
    const scrollTo = mockHeadingScroll();
    mockPageScrollLimit(500);
    const toc = renderSidebar();
    const destination = toc.getByRole('link', { name: 'Next section' });
    const lastHeading = toc.getByText('Example').closest('a');

    navigateToFragment('#Next%20section');
    scrollTo(500);
    expect(destination.getAttribute('aria-current')).toBe('location');

    scrollTo(400);
    scrollTo(500);
    expect(lastHeading?.getAttribute('aria-current')).toBe('location');

    fireEvent.click(destination);
    expect(destination.getAttribute('aria-current')).toBe('location');
  });

  it('highlights a fragment on a page with no room to scroll', () => {
    mockHeadingScroll();
    mockPageScrollLimit(0);
    const toc = renderSidebar();
    const destination = toc.getByRole('link', { name: 'Next section' });

    navigateToFragment('#Next%20section');

    expect(destination.getAttribute('aria-current')).toBe('location');
  });

  it('reveals a newly active link without resetting the reader’s sidebar scroll', () => {
    const scrollTo = mockHeadingScroll();
    const toc = renderSidebar();
    const nav = screen.getByRole('navigation', { name: 'Table of contents' });
    const auth = toc.getByText('Auth #1');
    jest.spyOn(nav, 'clientHeight', 'get').mockReturnValue(300);
    jest.spyOn(nav, 'scrollHeight', 'get').mockReturnValue(600);
    nav.getBoundingClientRect = () => new DOMRect(0, 20, 100, 300);
    auth.getBoundingClientRect = () => new DOMRect(0, 340, 100, 20);

    scrollTo(400);
    expect(nav.scrollTop).toBe(112);

    nav.scrollTop = 10;
    scrollTo(500);
    expect(nav.scrollTop).toBe(10);
  });

  it('fades only the edges with more entries beyond them', () => {
    renderSidebar();
    const nav = screen.getByRole('navigation', { name: 'Table of contents' });
    jest.spyOn(nav, 'clientHeight', 'get').mockReturnValue(100);
    const scrollHeight = jest.spyOn(nav, 'scrollHeight', 'get').mockReturnValue(200);
    const fades = () => [nav.dataset.overflowTop, nav.dataset.overflowBottom];

    expect(fades()).toEqual(['false', 'false']);

    fireEvent.scroll(nav);
    expect(fades()).toEqual(['false', 'true']);

    nav.scrollTop = 50;
    fireEvent.scroll(nav);
    expect(fades()).toEqual(['true', 'true']);

    nav.scrollTop = 100;
    fireEvent.scroll(nav);
    expect(fades()).toEqual(['true', 'false']);

    scrollHeight.mockReturnValue(100);
    nav.scrollTop = 0;
    fireEvent.scroll(nav);
    expect(fades()).toEqual(['false', 'false']);
  });

  it('keeps all top-level links and all children of a large active branch', () => {
    const manyHeadings = (
      <section id="blogpost-contents">
        <h1 id="First section">First section</h1>
        {Array.from({ length: 20 }, (_, index) => (
          <h2 key={index} id={`Child ${index}`}>
            {`Child ${index}`}
          </h2>
        ))}
        {Array.from({ length: 99 }, (_, index) => (
          <h1 key={index} id={`Section ${index}`}>
            {`Section ${index}`}
          </h1>
        ))}
      </section>
    );
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.id === 'blogpost-contents') return new DOMRect(0, 0, 100, 2000);
      return new DOMRect(0, this.id === 'First section' ? 0 : 100, 100, 20);
    });
    render(
      <>
        {manyHeadings}
        <Sidebar headings={extractHeadings(manyHeadings)} />
      </>,
    );

    const toc = within(screen.getByRole('navigation', { name: 'Table of contents' }));
    expect(toc.getAllByRole('link')).toHaveLength(120);
  });
});
