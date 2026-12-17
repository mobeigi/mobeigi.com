import { getCodeLineCount, parseLineRanges, validateHighlightLines } from './lineRanges';

describe('getCodeLineCount', () => {
  it.each(['\n', '\r\n', '\r'])('counts blank lines and ignores the final line ending (%j)', (newline) => {
    expect(getCodeLineCount(['first', '', 'last', ''].join(newline))).toBe(3);
  });

  it('distinguishes an empty snippet from a single terminated line', () => {
    expect(getCodeLineCount('')).toBe(0);
    expect(getCodeLineCount('hello\n')).toBe(1);
    expect(getCodeLineCount('hello\n\n')).toBe(2);
  });
});

describe('parseLineRanges', () => {
  it.each([undefined, null, '', '   '])('accepts empty input (%j)', (value) => {
    expect(parseLineRanges(value)).toEqual({ ok: true, ranges: [] });
  });

  it('sorts single lines and ranges while accepting spaces and adjacent ranges', () => {
    expect(parseLineRanges('13 - 14, 5-10, 1, 3-4')).toEqual({
      ok: true,
      ranges: [
        { start: 1, end: 1 },
        { start: 3, end: 4 },
        { start: 5, end: 10 },
        { start: 13, end: 14 },
      ],
    });
  });

  it.each(['-2', '1.5', '1,,3', '2-', 3])('rejects invalid input (%j) with the format example', (value) => {
    expect(parseLineRanges(value)).toEqual({
      ok: false,
      errorMessage: 'Enter line numbers or ranges, such as 1,3,5-10,13-14.',
    });
  });

  it.each(['0', '1-0', '9007199254740993'])('rejects nonpositive or unsafe line numbers (%s)', (value) => {
    expect(parseLineRanges(value)).toEqual({ ok: false, errorMessage: 'Line numbers must be positive integers.' });
  });

  it('rejects reversed ranges', () => {
    expect(parseLineRanges('10-5')).toEqual({
      ok: false,
      errorMessage: 'The end of a line range cannot come before its start.',
    });
  });

  it.each(['1,1', '1-5,3-4', '5-8,1-5'])('rejects duplicate or overlapping lines (%s)', (value) => {
    expect(parseLineRanges(value)).toEqual({ ok: false, errorMessage: 'Line numbers and ranges cannot overlap.' });
  });
});

describe('validateHighlightLines', () => {
  it('accepts ranges within the snippet', () => {
    expect(validateHighlightLines('1-3', 'first\n\nlast\n')).toBe(true);
  });

  it('returns the parser error for invalid ranges', () => {
    expect(validateHighlightLines('1,1', 'first\nlast')).toBe('Line numbers and ranges cannot overlap.');
  });

  it('rejects references past the end of the snippet', () => {
    expect(validateHighlightLines('1-3', 'first\r\nlast\r\n')).toBe(
      "Line 3 doesn't exist. This code block has 2 lines.",
    );
  });
});
