import { defaultTreeAdapter, parseFragment, type DefaultTreeAdapterTypes } from 'parse5';
import type { ReactNode } from 'react';

const splitNodesIntoLines = (nodes: DefaultTreeAdapterTypes.ChildNode[]): ReactNode[][] => {
  const lines: ReactNode[][] = [];
  let currentLine: ReactNode[] = [];

  for (const [index, node] of nodes.entries()) {
    let segments: ReactNode[];

    if (defaultTreeAdapter.isTextNode(node)) {
      segments = node.value.split('\n');
    } else if (defaultTreeAdapter.isElementNode(node)) {
      const className = node.attrs.find(({ name }) => name === 'class')?.value;

      // Reopen multiline tokens on each line, preserving nested Highlight.js classes.
      segments = splitNodesIntoLines(node.childNodes).map((children) => (
        <span key={index} className={className}>
          {children}
        </span>
      ));
    } else {
      continue;
    }

    for (const [segmentIndex, segment] of segments.entries()) {
      if (segmentIndex > 0) {
        lines.push(currentLine);
        currentLine = [];
      }

      currentLine.push(segment);
    }
  }

  return [...lines, currentLine];
};

export const getHighlightedLines = (html: string) => splitNodesIntoLines(parseFragment(html).childNodes);
