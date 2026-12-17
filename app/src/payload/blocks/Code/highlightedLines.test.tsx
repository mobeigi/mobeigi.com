/** @jest-environment node */

import { renderToStaticMarkup } from 'react-dom/server';
import { getHighlightedLines } from './highlightedLines';

describe('getHighlightedLines', () => {
  it('preserves blank lines and the segment after a trailing newline', () => {
    expect(getHighlightedLines('first\r\n\r\nlast\r\n')).toEqual([['first'], [''], ['last'], ['']]);
  });

  it('reads escaped HTML as literal code text', () => {
    expect(getHighlightedLines('&lt;tag&gt; &amp; text')).toEqual([['<tag> & text']]);
  });

  it('preserves nested syntax spans when they cross a newline', () => {
    const html = '<span class="language-bash"><span class="hljs-string">first\nsecond</span> tail</span>';
    const lines = getHighlightedLines(html).map((line) => renderToStaticMarkup(<>{line}</>));

    expect(lines).toEqual([
      '<span class="language-bash"><span class="hljs-string">first</span></span>',
      '<span class="language-bash"><span class="hljs-string">second</span> tail</span>',
    ]);
  });
});
