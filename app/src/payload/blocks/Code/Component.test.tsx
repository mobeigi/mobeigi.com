import { render } from '@testing-library/react';
import { CodeBlock } from './Component';

describe('CodeBlock', () => {
  it.each([
    { language: 'shell', lineEnding: 'LF', separator: '\n' },
    { language: 'shell', lineEnding: 'CRLF', separator: '\r\n' },
    { language: 'plaintext', lineEnding: 'LF', separator: '\n' },
    { language: 'plaintext', lineEnding: 'CRLF', separator: '\r\n' },
  ] as const)('renders both lines for $language with $lineEnding', ({ language, separator }) => {
    const code = ['$', 'FINAL_SENTINEL'].join(separator);
    const { container } = render(<CodeBlock blockType="code" code={code} language={language} hideControls />);

    const lines = container.querySelectorAll('.hljs-line');
    expect(Array.from(lines, (line) => line.textContent)).toEqual(['$\n', 'FINAL_SENTINEL']);
  });
});
