export type LineRange = { start: number; end: number };

type LineRangesResult = { ok: true; ranges: LineRange[] } | { ok: false; errorMessage: string };

export const getCodeLineCount = (code: string) =>
  code ? code.split(/\r\n?|\n/).length - (/[\r\n]$/.test(code) ? 1 : 0) : 0;

const invalidFormat = 'Enter line numbers or ranges, such as 1,3,5-10,13-14.';

export const parseLineRanges = (value: unknown): LineRangesResult => {
  if (value === null || value === undefined) return { ok: true, ranges: [] };
  if (typeof value !== 'string') return { ok: false, errorMessage: invalidFormat };
  if (!value.trim()) return { ok: true, ranges: [] };

  const ranges: LineRange[] = [];
  for (const entry of value.split(',')) {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(entry.trim());
    if (!match) return { ok: false, errorMessage: invalidFormat };

    const start = Number(match[1]);
    const end = match[2] === undefined ? start : Number(match[2]);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 1 || end < 1) {
      return { ok: false, errorMessage: 'Line numbers must be positive integers.' };
    }
    if (end < start) return { ok: false, errorMessage: 'The end of a line range cannot come before its start.' };

    ranges.push({ start, end });
  }

  ranges.sort((a, b) => a.start - b.start);
  if (ranges.some((range, index) => index > 0 && range.start <= ranges[index - 1].end)) {
    return { ok: false, errorMessage: 'Line numbers and ranges cannot overlap.' };
  }

  return { ok: true, ranges };
};

export const validateHighlightLines = (value: unknown, code: string) => {
  const result = parseLineRanges(value);
  if (!result.ok) return result.errorMessage;

  const lastLine = result.ranges.at(-1)?.end;
  if (lastLine === undefined) return true;

  const lineCount = getCodeLineCount(code);
  return lastLine <= lineCount || `Line ${lastLine} doesn't exist. This code block has ${lineCount} lines.`;
};
