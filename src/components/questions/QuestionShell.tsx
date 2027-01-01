import { useState, type ReactNode } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleMinus,
  Flag,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import type {
  HighlightMap,
  Question,
  QuestionMarker,
  QuestionResult,
} from '../../types/exam';
import {
  MathText,
  type HighlightInteractionProps,
} from '../MathText';
import { QuestionVisual } from '../QuestionVisual';

interface QuestionShellProps
  extends Omit<HighlightInteractionProps, 'highlights'> {
  question: Question;
  marker?: QuestionMarker;
  onToggleMarker: (questionId: string, marker: QuestionMarker) => void;
  highlightMap?: HighlightMap;
  isReview: boolean;
  result?: QuestionResult;
  children: ReactNode;
}

const TYPE_LABEL: Record<Question['type'], string> = {
  mcq: 'Trắc nghiệm ABCD',
  multi_select: 'Chọn nhiều đáp án',
  true_false: 'Đúng / Sai',
  short_answer: 'Trả lời ngắn',
  drag_drop: 'Kéo thả',
};

export function QuestionShell({
  question,
  marker,
  onToggleMarker,
  highlightMap,
  activeHighlightTool,
  onAddHighlight,
  onRemoveHighlight,
  isReview,
  result,
  children,
}: QuestionShellProps) {
  const [showExplanation, setShowExplanation] = useState(true);

  const isReviewMarked = marker === 'review';
  const isStuckMarked = marker === 'stuck';
  const promptHighlightKey = `${question.id}:prompt`;

  const reviewBorderClass = (() => {
    if (!isReview || !result) {
      if (isReviewMarked) return 'border-amber-300 dark:border-amber-700/80';
      if (isStuckMarked) return 'border-violet-300 dark:border-violet-700/80';
      return 'border-slate-200 dark:border-slate-800';
    }
    switch (result.status) {
      case 'correct':
        return 'border-emerald-300 dark:border-emerald-800/90';
      case 'partial':
        return 'border-amber-300 dark:border-amber-700/80';
      case 'incorrect':
        return 'border-rose-300 dark:border-rose-800/90';
      case 'unanswered':
        return 'border-slate-300 dark:border-slate-700';
    }
  })();

  const renderResultBadge = () => {
    if (!isReview || !result) {
      return (
        <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
          {question.points.toFixed(2)} đ
        </span>
      );
    }

    const scoreText = `${result.earned.toFixed(2)} / ${result.max.toFixed(2)} đ`;

    switch (result.status) {
      case 'correct':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/30">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Đúng · +{scoreText}
          </span>
        );
      case 'partial':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 font-mono text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/30">
            <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Đúng một phần · +{scoreText}
          </span>
        );
      case 'incorrect':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1 font-mono text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-500/30">
            <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Sai · {scoreText}
          </span>
        );
      case 'unanswered':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
            <CircleMinus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Chưa trả lời · {scoreText}
          </span>
        );
    }
  };

  return (
    <article
      id={`question-${question.number}`}
      className={`scroll-mt-24 rounded-2xl border bg-white p-4 shadow-xs transition-colors sm:p-6 lg:scroll-mt-36 dark:bg-slate-900 ${reviewBorderClass}`}
    >
      {/* Question Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-white dark:bg-slate-100 dark:text-slate-900">
            Câu {question.number}
          </span>
          <span className="hidden rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 sm:inline-flex dark:bg-slate-800 dark:text-slate-300">
            {TYPE_LABEL[question.type]}
          </span>
          {renderResultBadge()}
        </div>

        {/* Dual Marker Buttons: Xem lại (Amber) & Chưa làm được (Violet) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-pressed={isReviewMarked}
            aria-label={
              isReviewMarked
                ? `Bỏ đánh dấu xem lại Câu ${question.number}`
                : `Đánh dấu xem lại Câu ${question.number}`
            }
            title="Đánh dấu cần xem lại"
            onClick={() => onToggleMarker(question.id, 'review')}
            className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 sm:px-3 dark:focus-visible:ring-offset-slate-900 ${
              isReviewMarked
                ? 'border-amber-400 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-600/80 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-950'
                : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50/40 hover:text-amber-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-amber-700 dark:hover:bg-amber-950/30 dark:hover:text-amber-300'
            }`}
          >
            <Flag
              className={`h-4 w-4 shrink-0 ${isReviewMarked ? 'fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Xem lại</span>
          </button>

          <button
            type="button"
            aria-pressed={isStuckMarked}
            aria-label={
              isStuckMarked
                ? `Bỏ đánh dấu chưa làm được Câu ${question.number}`
                : `Đánh dấu chưa làm được Câu ${question.number}`
            }
            title="Đánh dấu câu khó / chưa làm được"
            onClick={() => onToggleMarker(question.id, 'stuck')}
            className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 sm:px-3 dark:focus-visible:ring-offset-slate-900 ${
              isStuckMarked
                ? 'border-violet-400 bg-violet-50 text-violet-800 hover:bg-violet-100 dark:border-violet-600/80 dark:bg-violet-950/60 dark:text-violet-300 dark:hover:bg-violet-950'
                : 'border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:bg-violet-50/40 hover:text-violet-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-violet-700 dark:hover:bg-violet-950/30 dark:hover:text-violet-300'
            }`}
          >
            <AlertCircle
              className={`h-4 w-4 shrink-0 ${isStuckMarked ? 'text-violet-600 dark:text-violet-400' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden md:inline">Chưa làm được</span>
          </button>
        </div>
      </div>

      {/* Prompt (Highlighter-enabled) */}
      <div className="exam-prompt-text mt-4 leading-relaxed font-medium text-slate-900 dark:text-slate-100">
        <MathText
          content={question.prompt}
          targetKey={promptHighlightKey}
          highlights={highlightMap?.[promptHighlightKey]}
          activeHighlightTool={activeHighlightTool}
          onAddHighlight={onAddHighlight}
          onRemoveHighlight={onRemoveHighlight}
        />
      </div>

      {/* Inline SVG Diagram / Table / Variation Table Visual */}
      {question.visual && (
        <QuestionVisual visual={question.visual} className="mt-4" />
      )}

      {/* Interactive body */}
      <div className="mt-4">{children}</div>

      {/* Review Mode Explanation */}
      {isReview && (
        <div className="mt-5 rounded-xl border border-blue-200/80 bg-blue-50/50 dark:border-blue-900/70 dark:bg-blue-950/25">
          <button
            type="button"
            onClick={() => setShowExplanation((prev) => !prev)}
            aria-expanded={showExplanation}
            className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-left text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-blue-300 dark:hover:bg-blue-900/30"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              Lời giải chi tiết
            </span>
            {showExplanation ? (
              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>

          {showExplanation && (
            <div className="exam-explanation-text border-t border-blue-200/60 px-4 py-3.5 leading-relaxed text-slate-700 dark:border-blue-900/60 dark:text-slate-300">
              <MathText content={question.explanation} />
            </div>
          )}
        </div>
      )}
    </article>
  );
}
