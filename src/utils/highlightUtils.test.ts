import { describe, expect, it } from 'vitest';
import type { TextHighlight } from '../types/exam';
import {
  addHighlightSpan,
  getSegmentsLogicalLength,
  parseMathSegments,
  removeHighlightRange,
  removeHighlightSpan,
  sliceSegmentsWithHighlights,
} from './highlightUtils';

describe('parseMathSegments & getSegmentsLogicalLength', () => {
  it('parses text, inline math, and display math segments accurately', () => {
    const segments = parseMathSegments(
      'Cho $f(x) = x^2$ và $$I = \\int_0^1 x\\,dx$$ xong.',
    );
    expect(segments).toEqual([
      { type: 'text', value: 'Cho ' },
      { type: 'inline', value: 'f(x) = x^2' },
      { type: 'text', value: ' và ' },
      { type: 'display', value: 'I = \\int_0^1 x\\,dx' },
      { type: 'text', value: ' xong.' },
    ]);
    // 4 + 1 + 4 + 1 + 6 = 16
    expect(getSegmentsLogicalLength(segments)).toBe(16);
  });
});

describe('addHighlightSpan & removeHighlightSpan', () => {
  it('merges overlapping and adjacent spans of the same color', () => {
    let spans: TextHighlight[] = [];
    spans = addHighlightSpan(spans, {
      id: 'h1',
      start: 2,
      end: 6,
      color: 'yellow',
    });
    spans = addHighlightSpan(spans, {
      id: 'h2',
      start: 6,
      end: 10,
      color: 'yellow',
    });
    expect(spans).toEqual([{ id: 'h1', start: 2, end: 10, color: 'yellow' }]);

    spans = addHighlightSpan(spans, {
      id: 'h3',
      start: 8,
      end: 14,
      color: 'yellow',
    });
    expect(spans).toEqual([{ id: 'h1', start: 2, end: 14, color: 'yellow' }]);
  });

  it('splits an existing span when a different color is applied inside it', () => {
    const initial: TextHighlight[] = [
      { id: 'h1', start: 0, end: 12, color: 'yellow' },
    ];
    const next = addHighlightSpan(initial, {
      id: 'h2',
      start: 4,
      end: 8,
      color: 'pink',
    });
    expect(next).toEqual([
      { id: 'h1', start: 0, end: 4, color: 'yellow' },
      { id: 'h2', start: 4, end: 8, color: 'pink' },
      { id: 'h1__r', start: 8, end: 12, color: 'yellow' },
    ]);
  });

  it('trims overlapping edges cleanly when a different color partially overlaps', () => {
    const initial: TextHighlight[] = [
      { id: 'h1', start: 2, end: 8, color: 'yellow' },
    ];
    const next = addHighlightSpan(initial, {
      id: 'h2',
      start: 5,
      end: 11,
      color: 'green',
    });
    expect(next).toEqual([
      { id: 'h1', start: 2, end: 5, color: 'yellow' },
      { id: 'h2', start: 5, end: 11, color: 'green' },
    ]);
  });

  it('removes spans by id and by range immutably', () => {
    const initial: TextHighlight[] = [
      { id: 'h1', start: 0, end: 10, color: 'yellow' },
      { id: 'h2', start: 12, end: 18, color: 'green' },
    ];
    const withoutH1 = removeHighlightSpan(initial, 'h1');
    expect(withoutH1).toEqual([{ id: 'h2', start: 12, end: 18, color: 'green' }]);
    expect(initial).toHaveLength(2);

    const erased = removeHighlightRange(initial, 3, 7);
    expect(erased).toEqual([
      { id: 'h1', start: 0, end: 3, color: 'yellow' },
      { id: 'h1__r', start: 7, end: 10, color: 'yellow' },
      { id: 'h2', start: 12, end: 18, color: 'green' },
    ]);
  });
});

describe('sliceSegmentsWithHighlights', () => {
  it('slices plain text and marks atomic KaTeX segments without splitting math tokens', () => {
    // Logical coords:
    // "Cho "      -> [0, 4)
    // inline x^2  -> [4, 5)
    // " là số"    -> [5, 11)
    const segments = parseMathSegments('Cho $x^2$ là số');
    const spans: TextHighlight[] = [
      { id: 'h1', start: 2, end: 8, color: 'yellow' },
    ];

    const sliced = sliceSegmentsWithHighlights(segments, spans);
    expect(sliced).toEqual([
      { type: 'text', value: 'Ch', start: 0, end: 2 },
      {
        type: 'text',
        value: 'o ',
        start: 2,
        end: 4,
        highlight: spans[0],
      },
      {
        type: 'inline',
        value: 'x^2',
        start: 4,
        end: 5,
        highlight: spans[0],
      },
      {
        type: 'text',
        value: ' là',
        start: 5,
        end: 8,
        highlight: spans[0],
      },
      { type: 'text', value: ' số', start: 8, end: 11 },
    ]);
  });

  it('leaves KaTeX unhighlighted when highlight spans stay strictly outside math tokens', () => {
    const segments = parseMathSegments('Cho $x^2$ là số');
    const spans: TextHighlight[] = [
      { id: 'h1', start: 6, end: 11, color: 'green' },
    ];

    const sliced = sliceSegmentsWithHighlights(segments, spans);
    expect(sliced[1]).toEqual({
      type: 'inline',
      value: 'x^2',
      start: 4,
      end: 5,
    });
    expect(sliced[3]).toEqual({
      type: 'text',
      value: 'là số',
      start: 6,
      end: 11,
      highlight: spans[0],
    });
  });
});
