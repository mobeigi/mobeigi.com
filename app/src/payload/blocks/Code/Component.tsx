import { type CodeBlock as CodeBlockType } from '@/payload-types';
import hljs from 'highlight.js';
import { getHighlightedLines } from './highlightedLines';
import { getCodeLineCount, parseLineRanges, type LineRange } from './lineRanges';

export const CodeBlock = ({ language, code, showLineNumbers, highlightLines }: CodeBlockType) => {
  // Apply server-side syntax highlighting with Highlight.js
  const highlightResult = language === 'auto' ? hljs.highlightAuto(code) : hljs.highlight(code, { language });
  const lineRangeResult = parseLineRanges(highlightLines);
  const lineNumbersEnabled = showLineNumbers ?? false;
  const hljsClassNames = ['hljs', highlightResult.language, 'hljs-lines', lineNumbersEnabled && 'hljs-numbered']
    .filter(Boolean)
    .join(' ');

  return (
    <pre>
      <code className={hljsClassNames}>
        <CodeLines
          html={highlightResult.value}
          lineCount={getCodeLineCount(code)}
          showLineNumbers={lineNumbersEnabled}
          highlightedRanges={lineRangeResult.ok ? lineRangeResult.ranges : []}
        />
      </code>
    </pre>
  );
};

const CodeLines = ({
  html,
  lineCount,
  showLineNumbers,
  highlightedRanges,
}: {
  html: string;
  lineCount: number;
  showLineNumbers: boolean;
  highlightedRanges: LineRange[];
}) => {
  const lines = getHighlightedLines(html);

  return lines.slice(0, lineCount).map((line, index) => {
    const lineNumber = index + 1;
    const isHighlighted = highlightedRanges.some(({ start, end }) => start <= lineNumber && lineNumber <= end);
    const hasLineBreak = index < lines.length - 1;

    return (
      <span className={`hljs-line${isHighlighted ? ' hljs-line-highlighted' : ''}`} key={lineNumber}>
        {showLineNumbers && <span className="hljs-line-number" aria-hidden="true" data-line-number={lineNumber} />}
        <span className="hljs-line-content">
          {line}
          {hasLineBreak && '\n'}
        </span>
      </span>
    );
  });
};
