const NO_LINE_START = /^[，。！？、；：）》」』】〕〉］｝”’％…．,.!?;:%)\]}]$/u;
const NO_LINE_END = /^[（《「『【〔〈［｛“‘([{]$/u;

/** Group punctuation with its neighbor before wrapping, even across styled spans. */
export function wrapImageSpans<T extends { text: string }>(
  spans: readonly T[],
  width: number,
  measure: (char: string, span: T) => number
): T[][] {
  const chars = spans.flatMap((span) => Array.from(span.text, (char) => ({ char, span })));
  const lines: T[][] = [];
  let line: T[] = [];
  let lineWidth = 0;
  let previousSpan: T | undefined;

  for (let start = 0; start < chars.length;) {
    let end = start;
    let groupWidth = 0;
    do {
      const { char, span } = chars[end];
      groupWidth += measure(char, span);
      end++;
    } while (end < chars.length && (NO_LINE_END.test(chars[end - 1].char) || NO_LINE_START.test(chars[end].char)));

    if (line.length && lineWidth + groupWidth > width) {
      lines.push(line);
      line = [];
      lineWidth = 0;
      previousSpan = undefined;
    }
    for (let i = start; i < end; i++) {
      const { char, span } = chars[i];
      if (span === previousSpan) line[line.length - 1].text += char;
      else line.push({ ...span, text: char });
      previousSpan = span;
    }
    lineWidth += groupWidth;
    start = end;
  }
  if (line.length) lines.push(line);
  return lines.length ? lines : [[...spans]];
}
