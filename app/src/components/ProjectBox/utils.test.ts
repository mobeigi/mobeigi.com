import { getUrlLabel } from './utils';

describe('getUrlLabel', () => {
  it('includes the path at the limit and drops it when the label exceeds the limit', () => {
    const url = 'https://www.example.com/docs/';

    expect(getUrlLabel(url, 16)).toBe('example.com/docs');
    expect(getUrlLabel(url, 15)).toBe('example.com');
  });

  it('keeps the hostname when even the hostname exceeds the limit', () => {
    expect(getUrlLabel('https://example.com/docs/', 5)).toBe('example.com');
  });

  it.each([
    ['https://mobeigi.dev/flappysiavash/?lang=en#play', 'mobeigi.dev/flappysiavash'],
    ['https://www.example.co.uk/', 'example.co.uk'],
    ['https://www.docs.example.co.uk/guide/', 'www.docs.example.co.uk/guide'],
    ['https://www.github.io/', 'www.github.io'],
    ['//lichess-tailor.mobeigi.io/', 'lichess-tailor.mobeigi.io'],
  ])('formats %s as %s', (url, label) => {
    expect(getUrlLabel(url, 32)).toBe(label);
  });

  it.each(['/projects/', 'mailto:hello@example.com'])('keeps %s when there is no hostname', (url) => {
    expect(getUrlLabel(url, 32)).toBe(url);
  });
});
