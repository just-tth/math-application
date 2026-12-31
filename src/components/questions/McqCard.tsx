import { CheckCircle2, XCircle } from 'lucide-react';
import type {
  McqOptionKey,
  McqQuestion,
  QuestionResult,
} from '../../types/exam';
import { MathText } from '../MathText';
import { QuestionShell } from './QuestionShell';

interface McqCardProps {
  question: McqQuestion;
  selectedOption?: McqOptionKey;
  onSelect: (questionId: string, option: McqOptionKey) => void;
  isFlagged: boolean;
  onToggleFlag: (questionId: string) => void;
  isReview: boolean;
  result?: QuestionResult;
}

export function McqCard({
  question,
  selectedOption,
  onSelect,
  isFlagged,
  onToggleFlag,
  isReview,
  result,
}: McqCardProps) {
  return (
    <QuestionShell
      question={question}
      isFlagged={isFlagged}
      onToggleFlag={onToggleFlag}
      isReview={isReview}
      result={result}
    >
      {isReview && !selectedOption && (
        <p className="mb-3 text-xs font-medium text-slate-500 dark:text-slate-400">
          Bạn chưa chọn phương án cho câu hỏi này. Đáp án đúng là{' '}
          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
            {question.correctOption}
          </span>
          .
        </p>
      )}

      <div
        role="radiogroup"
        aria-label={`Các phương án cho Câu ${question.number}`}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {question.options.map((opt) => {
          const isSelected = selectedOption === opt.key;
          const isCorrectOption = opt.key === question.correctOption;

          let cardClass =
            'border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-100 dark:hover:border-blue-500 dark:hover:bg-blue-950/30';
          let badgeClass =
            'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200';

          if (!isReview) {
            if (isSelected) {
              cardClass =
                'border-blue-600 bg-blue-50/80 text-slate-900 ring-1 ring-blue-600 dark:border-blue-500 dark:bg-blue-950/50 dark:text-white dark:ring-blue-500';
              badgeClass =
                'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500';
            }
          } else {
            if (isCorrectOption) {
              cardClass =
                'border-emerald-500 bg-emerald-50/80 text-slate-900 ring-1 ring-emerald-500/40 dark:border-emerald-500/80 dark:bg-emerald-950/40 dark:text-emerald-50';
              badgeClass =
                'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500';
            } else if (isSelected && !isCorrectOption) {
              cardClass =
                'border-rose-500 bg-rose-50/80 text-slate-900 ring-1 ring-rose-500/40 dark:border-rose-500/80 dark:bg-rose-950/40 dark:text-rose-50';
              badgeClass =
                'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500';
            } else {
              cardClass =
                'border-slate-200/80 bg-slate-50/50 text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-400';
              badgeClass =
                'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400';
            }
          }

          return (
            <button
              key={opt.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isReview}
              onClick={() => onSelect(question.id, opt.key)}
              className={`group flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-900 ${
                isReview ? 'cursor-default' : 'cursor-pointer'
              } ${cardClass}`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-sm font-bold transition-colors ${badgeClass}`}
                >
                  {opt.key}
                </span>
                <span className="min-w-0 text-[15px] leading-snug">
                  <MathText content={opt.text} />
                </span>
              </div>

              {isReview && isCorrectOption && (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    {isSelected ? 'Đúng' : 'Đáp án'}
                  </span>
                </span>
              )}

              {isReview && isSelected && !isCorrectOption && (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Bạn chọn</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </QuestionShell>
  );
}
