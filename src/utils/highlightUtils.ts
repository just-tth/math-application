import type { TextHighlight } from '../types/exam';

export type MathSegment =
  | { type: 'text'; value: string }
  | { type: 'inline'; value: string }
  | { type: 'display'; value: string };

export interface HighlightedSegment {
  type: 'text' | 'inline' | 'display';
  value: string;
  start: number;
  end: number;
  highlight?: TextHighlight;
}

/**
 * Splits a string containing LaTeX delimiters (`$$...$$` display and `$...$` inline)
 * into safe typed segments. Plain text stays as raw strings (no HTML injection).
 */
export function parseMathSegments(input: string): MathSegment[] {
  const segments: MathSegment[] = [];
  const regex = /(\$\$[\s\S]+?\$\$|\$(?!\$)(?:\\.|[^$\\])+\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        value: input.slice(lastIndex, match.index),
      });
    }

    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({
        type: 'display',
        value: token.slice(2, -2).trim(),
      });
    } else {
      segments.push({
        type: 'inline',
        value: token.slice(1, -1).trim(),
      });
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < input.length) {
    segments.push({
      type: 'text',
      value: input.slice(lastIndex),
    });
  }

  return segments;
}

/**
 * Returns the logical length of a parsed segment list where plain-text characters
 * each have length 1 and every inline/display KaTeX block is an atomic token of length 1.
 */
export function getSegmentsLogicalLength(segments: MathSegment[]): number {
  let total = 0;
  for (const seg of segments) {
    total += seg.type === 'text' ? seg.value.length : 1;
  }
  return total;
}

/**
 * Sorts spans, enforces non-overlapping invariants, and merges adjacent spans of the same color.
 */
function coalesceSpans(spans: TextHighlight[]): TextHighlight[] {
  const sorted = spans
    .filter((span) => span.end > span.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const merged: TextHighlight[] = [];
  for (const span of sorted) {
    const prev = merged[merged.length - 1];
    if (prev && prev.color === span.color && prev.end >= span.start) {
      prev.end = Math.max(prev.end, span.end);
    } else {
      merged.push({ ...span });
    }
  }
  return merged;
}

/**
 * Adds a highlight span immutably:
 * - Overwrites any overlapping portion of existing spans (splitting or trimming them cleanly)
 * - Coalesces overlapping/adjacent spans of the same color
 * - Always returns a sorted, strictly non-overlapping array
 */
export function addHighlightSpan(
  spans: TextHighlight[],
  newSpan: TextHighlight,
): TextHighlight[] {
  const start = Math.max(0, Math.floor(newSpan.start));
  const end = Math.max(0, Math.floor(newSpan.end));
  if (end <= start) {
    return spans.map((s) => ({ ...s }));
  }

  const normalizedNew: TextHighlight = {
    id: newSpan.id,
    start,
    end,
    color: newSpan.color,
  };

  const next: TextHighlight[] = [];

  for (const existing of spans) {
    if (existing.end <= start || existing.start >= end) {
      // Completely outside newSpan
      next.push({ ...existing });
    } else {
      // Overlaps with newSpan: keep left and/or right remainder
      if (existing.start < start) {
        next.push({
          ...existing,
          end: start,
        });
      }
      if (existing.end > end) {
        next.push({
          ...existing,
          id: existing.start < start ? `${existing.id}__r` : existing.id,
          start: end,
        });
      }
    }
  }

  next.push(normalizedNew);
  return coalesceSpans(next);
}

/**
 * Removes a highlight span by id immutably.
 */
export function removeHighlightSpan(
  spans: TextHighlight[],
  highlightId: string,
): TextHighlight[] {
  return spans.filter((span) => span.id !== highlightId);
}

/**
 * Removes any highlight coverage within `[start, end)` immutably (for range eraser).
 */
export function removeHighlightRange(
  spans: TextHighlight[],
  start: number,
  end: number,
): TextHighlight[] {
  const s = Math.max(0, Math.floor(start));
  const e = Math.max(0, Math.floor(end));
  if (e <= s) {
    return spans.map((item) => ({ ...item }));
  }

  const next: TextHighlight[] = [];
  for (const existing of spans) {
    if (existing.end <= s || existing.start >= e) {
      next.push({ ...existing });
    } else {
      if (existing.start < s) {
        next.push({ ...existing, end: s });
      }
      if (existing.end > e) {
        next.push({
          ...existing,
          id: existing.start < s ? `${existing.id}__r` : existing.id,
          start: e,
        });
      }
    }
  }
  return coalesceSpans(next);
}

/**
 * Slices plain text segments and marks atomic KaTeX segments against highlight spans
 * so `MathText` can render `<mark>` purely in React JSX with zero direct DOM mutation.
 */
export function sliceSegmentsWithHighlights(
  segments: MathSegment[],
  spans: TextHighlight[],
): HighlightedSegment[] {
  const normalizedSpans = coalesceSpans(spans);
  const result: HighlightedSegment[] = [];
  let cursor = 0;

  for (const seg of segments) {
    if (seg.type !== 'text') {
      const segStart = cursor;
      const segEnd = cursor + 1;
      const covering = normalizedSpans.find(
        (span) => span.start <= segStart && span.end >= segEnd,
      );
      result.push({
        type: seg.type,
        value: seg.value,
        start: segStart,
        end: segEnd,
        ...(covering ? { highlight: covering } : {}),
      });
      cursor = segEnd;
      continue;
    }

    const segStart = cursor;
    const segEnd = cursor + seg.value.length;

    if (seg.value.length === 0) {
      continue;
    }

    // Collect relevant spans overlapping [segStart, segEnd)
    const overlapping = normalizedSpans.filter(
      (span) => span.end > segStart && span.start < segEnd,
    );

    if (overlapping.length === 0) {
      result.push({
        type: 'text',
        value: seg.value,
        start: segStart,
        end: segEnd,
      });
      cursor = segEnd;
      continue;
    }

    let localPos = segStart;
    for (const span of overlapping) {
      const hlStart = Math.max(segStart, span.start);
      const hlEnd = Math.min(segEnd, span.end);

      if (hlStart > localPos) {
        result.push({
          type: 'text',
          value: seg.value.slice(localPos - segStart, hlStart - segStart),
          start: localPos,
          end: hlStart,
        });
      }

      if (hlEnd > hlStart) {
        result.push({
          type: 'text',
          value: seg.value.slice(hlStart - segStart, hlEnd - segStart),
          start: hlStart,
          end: hlEnd,
          highlight: span,
        });
      }

      localPos = hlEnd;
    }

    if (localPos < segEnd) {
      result.push({
        type: 'text',
        value: seg.value.slice(localPos - segStart, segEnd - segStart),
        start: localPos,
        end: segEnd,
      });
    }

    cursor = segEnd;
  }

  return result;
}
