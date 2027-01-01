import { CheckCircle2, Eye, EyeOff, XCircle } from 'lucide-react';
import type {
  ExamType,
  HighlightMap,
  McqOptionKey,
  McqQuestion,
  QuestionMarker,
  QuestionResult,
} from '../../types/exam';
import { MathText, type HighlightInteractionProps } from '../MathText';
import { QuestionShell } from './QuestionShell';

interface McqCardProps extends Omit<HighlightInteractionProps, 'highlights'> {
  question: McqQuestion;
  examType: ExamType;
  selectedOption?: McqOptionKey;
  onSelect: (questionId: string, option: McqOptionKey) => void;
  eliminatedKeys: string[];
  onToggleEliminate: (questionId: string, optionKey: string) => void;
  marker?: QuestionMarker;
  onToggleMarker: (questionId: string, marker: QuestionMarker) => void;
  highlightMap?: HighlightMap;
  isReview: boolean;
  result?: QuestionResult;
}

export function McqCard({
  question,
  examType,
  selectedOption,
  onSelect,
  eliminatedKeys,
  onToggleEliminate,
  marker,
  onToggleMarker,
  highlightMap,
  activeHighlightTool,
  onAddHighlight,
  onRemoveHighlight,
  isReview,
  result,
}: McqCardProps) {
  const isTsa = examType === 'tsa';
  const eliminatedSet = new Set(eliminatedKeys);

  return (
    <QuestionShell
      question={question}
      marker={marker}
      onToggleMarker={onToggleMarker}
      highlightMap={highlightMap}
      activeHighlightTool={activeHighlightTool}
      onAddHighlight={onAddHighlight}
      onRemoveHighlight={onRemoveHighlight}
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
          const isEliminated = !isReview && eliminatedSet.has(opt.key);

          let wrapperClass = isTsa
            ? 'border-slate-200 bg-white text-slate-800 hover:border-teal-400 hover:bg-teal-50/35 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-100 dark:hover:border-teal-500 dark:hover:bg-teal-950/25'
            : 'border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50/35 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-100 dark:hover:border-blue-500 dark:hover:bg-blue-950/25';
          let badgeClass =
            'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200';

          if (!isReview) {
            if (isSelected) {
              wrapperClass = isTsa
                ? 'border-teal-600 bg-teal-50/80 text-slate-900 ring-1 ring-teal-600 dark:border-teal-500 dark:bg-teal-950/50 dark:text-white dark:ring-teal-500'
                : 'border-blue-600 bg-blue-50/80 text-slate-900 ring-1 ring-blue-600 dark:border-blue-500 dark:bg-blue-950/50 dark:text-white dark:ring-blue-500';
              badgeClass = isTsa
                ? 'border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500'
                : 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500';
            } else if (isEliminated) {
              wrapperClass =
                'border-slate-200/80 bg-slate-100/70 text-slate-400 opacity-60 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-500';
              badgeClass =
                'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500';
            }
          } else {
            if (isCorrectOption) {
              wrapperClass =
                'border-emerald-500 bg-emerald-50/80 text-slate-900 ring-1 ring-emerald-500/40 dark:border-emerald-500/80 dark:bg-emerald-950/40 dark:text-emerald-50';
              badgeClass =
                'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500';
            } else if (isSelected && !isCorrectOption) {
              wrapperClass =
                'border-rose-500 bg-rose-50/80 text-slate-900 ring-1 ring-rose-500/40 dark:border-rose-500/80 dark:bg-rose-950/40 dark:text-rose-50';
              badgeClass =
                'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500';
            } else {
              wrapperClass =
                'border-slate-200/80 bg-slate-50/50 text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-400';
              badgeClass =
                'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400';
            }
          }

          return (
            <div
              key={opt.key}
              className={`group flex min-h-[54px] items-stretch overflow-hidden rounded-xl border transition-all ${wrapperClass}`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isReview}
                onClick={() => onSelect(question.id, opt.key)}
                className={`flex min-w-0 flex-1 items-center justify-between gap-2.5 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 ${
                  isReview ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-sm font-bold transition-colors ${badgeClass}`}
                  >
                    {opt.key}
                  </span>
                  <span
                    className={`exam-option-text min-w-0 leading-snug ${
                      isEliminated ? 'line-through decoration-slate-500/80' : ''
                    }`}
                  >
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

              {/* Eliminate / Strikethrough button (exam mode only, sibling button for clean a11y) */}
              {!isReview && (
                <button
                  type="button"
                  aria-pressed={isEliminated}
                  aria-label={
                    isEliminated
                      ? `Bỏ gạch loại trừ phương án ${opt.key}`
                      : `Gạch bỏ loại trừ phương án ${opt.key}`
                  }
                  title={
                    isEliminated
                      ? 'Khôi phục phương án'
                      : 'Gạch bỏ phương án loại trừ'
                  }
                  onClick={() => onToggleEliminate(question.id, opt.key)}
                  className={`inline-flex min-w-10 shrink-0 cursor-pointer items-center justify-center border-l px-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                    isEliminated
                      ? 'border-slate-200 bg-slate-200/70 text-slate-700 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      : 'border-slate-200/70 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:border-slate-800 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {isEliminated ? (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </QuestionShell>
  );
}
