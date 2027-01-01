import { useState, type ReactNode } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleMinus,
  Flag,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import type { Question, QuestionResult } from '../../types/exam';
import { MathText } from '../MathText';

interface QuestionShellProps {
  question: Question;
  isFlagged: boolean;
  onToggleFlag: (questionId: string) => void;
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
  isFlagged,
  onToggleFlag,
  isReview,
  result,
  children,
}: QuestionShellProps) {
  const [showExplanation, setShowExplanation] = useState(true);

  const reviewBorderClass = (() => {
    if (!isReview || !result) {
      return isFlagged
        ? 'border-amber-300 dark:border-amber-700/80'
        : 'border-slate-200 dark:border-slate-800';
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
      className={`scroll-mt-24 rounded-2xl border bg-white p-4 shadow-xs transition-colors sm:p-6 dark:bg-slate-900 ${reviewBorderClass}`}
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

        <button
          type="button"
          aria-pressed={isFlagged}
          aria-label={
            isFlagged
              ? `Bỏ đánh dấu xem lại Câu ${question.number}`
              : `Đánh dấu xem lại Câu ${question.number}`
          }
          onClick={() => onToggleFlag(question.id)}
          className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-900 ${
            isFlagged
              ? 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-700/80 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-950'
              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Flag
            className={`h-4 w-4 ${isFlagged ? 'fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400' : ''}`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">
            {isFlagged ? 'Đã đánh dấu' : 'Xem lại'}
          </span>
        </button>
      </div>

      {/* Prompt */}
      <div className="mt-4 text-[15px] leading-relaxed font-medium text-slate-900 sm:text-base dark:text-slate-100">
        <MathText content={question.prompt} />
      </div>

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
            <div className="border-t border-blue-200/60 px-4 py-3.5 text-sm leading-relaxed text-slate-700 dark:border-blue-900/60 dark:text-slate-300">
              <MathText content={question.explanation} />
            </div>
          )}
        </div>
      )}
    </article>
  );
}
