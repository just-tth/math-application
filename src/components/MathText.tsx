import { useCallback, useMemo, useRef } from 'react';
import katex from 'katex';
import type { HighlightColor, TextHighlight } from '../types/exam';
import {
  parseMathSegments,
  sliceSegmentsWithHighlights,
} from '../utils/highlightUtils';

export type HighlightTool = 'off' | HighlightColor | 'eraser';

export interface HighlightInteractionProps {
  highlights?: TextHighlight[];
  activeHighlightTool?: HighlightTool;
  onAddHighlight?: (
    targetKey: string,
    start: number,
    end: number,
    color: HighlightColor,
  ) => void;
  onRemoveHighlight?: (targetKey: string, highlightId: string) => void;
}

interface MathTextProps extends HighlightInteractionProps {
  content: string;
  className?: string;
  targetKey?: string;
}

const MARK_STYLES: Record<HighlightColor, string> = {
  yellow:
    'rounded-xs bg-amber-200/85 px-0.5 text-slate-950 dark:bg-amber-400/30 dark:text-amber-100 dark:ring-1 dark:ring-inset dark:ring-amber-400/45',
  green:
    'rounded-xs bg-emerald-200/80 px-0.5 text-slate-950 dark:bg-emerald-400/30 dark:text-emerald-100 dark:ring-1 dark:ring-inset dark:ring-emerald-400/45',
  pink: 'rounded-xs bg-pink-200/85 px-0.5 text-slate-950 dark:bg-pink-400/30 dark:text-pink-100 dark:ring-1 dark:ring-inset dark:ring-pink-400/45',
};

function getLogicalRangeFromDom(
  container: HTMLElement,
  range: Range,
): { start: number; end: number } | null {
  const segNodes = container.querySelectorAll<HTMLElement>(
    '[data-logical-start]',
  );
  let minStart = Infinity;
  let maxEnd = -Infinity;

  for (const el of segNodes) {
    if (!range.intersectsNode(el)) continue;

    const segStart = Number(el.dataset.logicalStart);
    const segEnd = Number(el.dataset.logicalEnd);
    const segType = el.dataset.segType;

    if (segType === 'text') {
      const textNode = el.firstChild;
      let s = segStart;
      let e = segEnd;

      if (el.contains(range.startContainer)) {
        if (range.startContainer === textNode) {
          s = segStart + range.startOffset;
        } else if (range.startContainer === el && range.startOffset > 0) {
          s = segEnd;
        }
      }
      if (el.contains(range.endContainer)) {
        if (range.endContainer === textNode) {
          e = segStart + range.endOffset;
        } else if (range.endContainer === el && range.endOffset === 0) {
          e = segStart;
        }
      }

      if (e > s) {
        minStart = Math.min(minStart, s);
        maxEnd = Math.max(maxEnd, e);
      }
    } else {
      // Atomic KaTeX token: include if range starts/ends inside it or genuinely spans across it
      const insideStartOrEnd =
        el.contains(range.startContainer) || el.contains(range.endContainer);

      let spansAcross = false;
      const parent = el.parentNode;
      if (parent && !insideStartOrEnd) {
        const idx = Array.prototype.indexOf.call(parent.childNodes, el);
        if (idx >= 0) {
          try {
            const cStart = range.comparePoint(parent, idx);
            const cEnd = range.comparePoint(parent, idx + 1);
            const endsRightBefore =
              range.endContainer === parent && range.endOffset === idx;
            const startsRightAfter =
              range.startContainer === parent && range.startOffset === idx + 1;
            if (cStart <= 0 && cEnd >= 0 && !endsRightBefore && !startsRightAfter) {
              spansAcross = true;
            }
          } catch {
            spansAcross = false;
          }
        }
      }

      if (insideStartOrEnd || spansAcross) {
        minStart = Math.min(minStart, segStart);
        maxEnd = Math.max(maxEnd, segEnd);
      }
    }
  }

  if (
    Number.isFinite(minStart) &&
    Number.isFinite(maxEnd) &&
    maxEnd > minStart
  ) {
    return { start: minStart, end: maxEnd };
  }
  return null;
}

export function MathText({
  content,
  className,
  targetKey,
  highlights,
  activeHighlightTool = 'off',
  onAddHighlight,
  onRemoveHighlight,
}: MathTextProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);

  const isColorToolActive =
    Boolean(targetKey && onAddHighlight) &&
    (activeHighlightTool === 'yellow' ||
      activeHighlightTool === 'green' ||
      activeHighlightTool === 'pink');

  const isEraserActive =
    Boolean(targetKey && onRemoveHighlight) && activeHighlightTool === 'eraser';

  const renderedSegments = useMemo(() => {
    const rawSegments = parseMathSegments(content);
    const sliced = sliceSegmentsWithHighlights(rawSegments, highlights ?? []);

    return sliced.map((seg, index) => {
      if (seg.type === 'text') {
        return {
          key: `t-${index}-${seg.start}-${seg.end}`,
          type: 'text' as const,
          value: seg.value,
          start: seg.start,
          end: seg.end,
          highlight: seg.highlight,
        };
      }

      const html = katex.renderToString(seg.value, {
        displayMode: seg.type === 'display',
        throwOnError: false,
        strict: false,
      });

      return {
        key: `m-${index}-${seg.start}-${seg.end}`,
        type: seg.type,
        html,
        start: seg.start,
        end: seg.end,
        highlight: seg.highlight,
      };
    });
  }, [content, highlights]);

  const handleSelectionFinish = useCallback(() => {
    if (!isColorToolActive || !targetKey || !onAddHighlight) return;
    const container = containerRef.current;
    if (!container) return;

    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const logical = getLogicalRangeFromDom(container, range);
    if (!logical) return;

    onAddHighlight(
      targetKey,
      logical.start,
      logical.end,
      activeHighlightTool as HighlightColor,
    );
    selection.removeAllRanges();
  }, [activeHighlightTool, isColorToolActive, onAddHighlight, targetKey]);

  const rootClasses = [
    className ?? '',
    isColorToolActive ? 'cursor-text select-text' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      ref={containerRef}
      className={rootClasses || undefined}
      onMouseUp={isColorToolActive ? handleSelectionFinish : undefined}
      onTouchEnd={isColorToolActive ? handleSelectionFinish : undefined}
    >
      {renderedSegments.map((item) => {
        const hl = item.highlight;
        const markClass = hl
          ? `${MARK_STYLES[hl.color]} ${
              isEraserActive
                ? 'cursor-pointer underline decoration-rose-500/70 decoration-dashed underline-offset-2 hover:opacity-75'
                : ''
            }`
          : undefined;

        const handleMarkClick =
          hl && isEraserActive && targetKey && onRemoveHighlight
            ? (e: React.MouseEvent) => {
                e.stopPropagation();
                onRemoveHighlight(targetKey, hl.id);
              }
            : undefined;

        if (item.type === 'text') {
          if (hl) {
            return (
              <mark
                key={item.key}
                data-logical-start={item.start}
                data-logical-end={item.end}
                data-seg-type="text"
                data-highlight-id={hl.id}
                onClick={handleMarkClick}
                title={isEraserActive ? 'Bấm để tẩy bôi vàng' : undefined}
                className={markClass}
              >
                {item.value}
              </mark>
            );
          }

          return (
            <span
              key={item.key}
              data-logical-start={item.start}
              data-logical-end={item.end}
              data-seg-type="text"
            >
              {item.value}
            </span>
          );
        }

        if (item.type === 'display') {
          if (hl) {
            return (
              <mark
                key={item.key}
                data-logical-start={item.start}
                data-logical-end={item.end}
                data-seg-type="display"
                data-highlight-id={hl.id}
                onClick={handleMarkClick}
                title={isEraserActive ? 'Bấm để tẩy bôi vàng' : undefined}
                className={`math-display-block ${markClass ?? ''}`}
                dangerouslySetInnerHTML={{ __html: item.html }}
              />
            );
          }

          return (
            <span
              key={item.key}
              data-logical-start={item.start}
              data-logical-end={item.end}
              data-seg-type="display"
              className="math-display-block"
              dangerouslySetInnerHTML={{ __html: item.html }}
            />
          );
        }

        // Inline KaTeX token
        if (hl) {
          return (
            <mark
              key={item.key}
              data-logical-start={item.start}
              data-logical-end={item.end}
              data-seg-type="inline"
              data-highlight-id={hl.id}
              onClick={handleMarkClick}
              title={isEraserActive ? 'Bấm để tẩy bôi vàng' : undefined}
              className={`inline ${markClass ?? ''}`}
              dangerouslySetInnerHTML={{ __html: item.html }}
            />
          );
        }

        return (
          <span
            key={item.key}
            data-logical-start={item.start}
            data-logical-end={item.end}
            data-seg-type="inline"
            className="inline"
            dangerouslySetInnerHTML={{ __html: item.html }}
          />
        );
      })}
    </span>
  );
}
