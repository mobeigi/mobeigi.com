import { isValidElement, ReactElement, ReactNode } from 'react';
import { HeadingElement } from './types';
import { getNodeText } from '../getNodeText';

export const extractHeadings = (node: ReactNode): HeadingElement[] => {
  const headings: HeadingElement[] = [];

  const traverse = (child: ReactNode): void => {
    // Walk the elements without unwrapping promises from async Lexical converters.
    if (typeof child === 'object' && child !== null && Symbol.iterator in child) {
      for (const item of child) traverse(item);
      return;
    }

    if (!isValidElement(child)) return;

    const element = child as ReactElement<{ children?: ReactNode }>;

    // Check if the node is a heading element (h1-h6)
    const type = element.type;
    if (typeof type === 'string' && type.match(/^h[1-6]$/)) {
      const level = parseInt(type[1]);
      const text = getNodeText(element.props.children);

      headings.push({
        text: text || 'Untitled',
        level,
        children: [],
      });
    }

    traverse(element.props.children);
  };

  traverse(node);
  return buildHierarchy(headings);
};

const buildHierarchy = (headings: HeadingElement[]): HeadingElement[] => {
  const root: HeadingElement[] = [];
  const stack: HeadingElement[] = [];

  headings.forEach((heading) => {
    while (stack.length > 0 && stack[stack.length - 1].level >= heading.level) {
      stack.pop();
    }
    if (stack.length === 0) {
      root.push(heading);
    } else {
      stack[stack.length - 1].children.push(heading);
    }
    stack.push(heading);
  });

  return root;
};
