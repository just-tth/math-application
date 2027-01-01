import { Check, CheckCircle2, Eye, EyeOff, Info, XCircle } from 'lucide-react';
import type {
  HighlightMap,
  MultiSelectOptionKey,
  MultiSelectQuestion,
  QuestionMarker,
  QuestionResult,
} from '../../types/exam';
import { MathText, type HighlightInteractionProps } from '../MathText';
import { QuestionShell } from './QuestionShell';

interface MultiSelectCardProps
  extends Omit<HighlightInteractionProps, 'highlights'> {
  question: MultiSelectQuestion;
  selectedOptions: MultiSelectOptionKey[];
  onToggleOption: (questionId: string, option: MultiSelectOptionKey) => void;
  eliminatedKeys: string[];
  onToggleEliminate: (questionId: string, optionKey: string) => void;
  marker?: QuestionMarker;
  onToggleMarker: (questionId: string, marker: QuestionMarker) => void;
  highlightMap?: HighlightMap;
  isReview: boolean;
  result?: QuestionResult;
}

export function MultiSelectCard({
  question,
  selectedOptions,
  onToggleOption,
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
}: MultiSelectCardProps) {
  const selectedSet = new Set(selectedOptions);
  const eliminatedSet = new Set(eliminatedKeys);
  const correctLabels = question.correctOptions.join(', ');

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
      {/* Multi-select hint during exam */}
      {!isReview && (
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-teal-200/80 bg-teal-50/70 px-3 py-2 text-xs font-medium text-teal-800 dark:border-teal-800/70 dark:bg-teal-950/35 dark:text-teal-200">
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {question.minSelectHint ??
              'Có thể chọn nhiều hơn 1 phương án đúng (quy chế TSA: đúng đủ toàn bộ mới đạt trọn điểm).'}
          </span>
        </div>
      )}

      {/* Post-submit TSA All-or-Nothing summary */}
      {isReview && result && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Đáp án đúng:{' '}
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
              {correctLabels}
            </span>{' '}
            · Chọn khớp{' '}
            <span className="font-mono text-teal-700 dark:text-teal-400">
              {result.correctSubCount ?? 0}/
              {result.totalSubCount ?? question.correctOptions.length}
            </span>{' '}
            ý đúng
          </span>
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            Quy chế TSA: Đúng đủ toàn bộ mới tính {question.points.toFixed(2)}đ
          </span>
        </div>
      )}

      <div
        role="group"
        aria-label={`Các phương án chọn nhiều cho Câu ${question.number}`}
        className="space-y-2.5"
      >
        {question.options.map((opt) => {
          const isSelected = selectedSet.has(opt.key);
          const isEliminated = !isReview && eliminatedSet.has(opt.key);
          const optResult = result?.multiSelectResults?.[opt.key];
          const isCorrectOption =
            optResult?.isCorrectOption ??
            question.correctOptions.includes(opt.key);

          let wrapperClass =
            'border-slate-200 bg-white text-slate-800 hover:border-teal-500 hover:bg-teal-50/35 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-100 dark:hover:border-teal-500 dark:hover:bg-teal-950/25';
          let checkboxClass =
            'border-slate-300 bg-white text-transparent dark:border-slate-600 dark:bg-slate-900';

          if (!isReview) {
            if (isSelected) {
              wrapperClass =
                'border-teal-600 bg-teal-50/80 text-slate-900 ring-1 ring-teal-600 dark:border-teal-500 dark:bg-teal-950/45 dark:text-white dark:ring-teal-500';
              checkboxClass =
                'border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500';
            } else if (isEliminated) {
              wrapperClass =
                'border-slate-200/80 bg-slate-100/70 text-slate-400 opacity-60 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-500';
              checkboxClass =
                'border-slate-200 bg-slate-100 text-transparent dark:border-slate-800 dark:bg-slate-900';
            }
          } else {
            if (isCorrectOption && isSelected) {
              wrapperClass =
                'border-emerald-500 bg-emerald-50/80 text-slate-900 ring-1 ring-emerald-500/40 dark:border-emerald-500/80 dark:bg-emerald-950/40 dark:text-emerald-50';
              checkboxClass =
                'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500';
            } else if (isCorrectOption && !isSelected) {
              wrapperClass =
                'border-dashed border-emerald-500 bg-emerald-50/45 text-slate-900 dark:border-emerald-500/70 dark:bg-emerald-950/25 dark:text-emerald-100';
              checkboxClass =
                'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-950/80 dark:text-emerald-300';
            } else if (!isCorrectOption && isSelected) {
              wrapperClass =
                'border-rose-500 bg-rose-50/80 text-slate-900 ring-1 ring-rose-500/40 dark:border-rose-500/80 dark:bg-rose-950/40 dark:text-rose-50';
              checkboxClass =
                'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500';
            } else {
              wrapperClass =
                'border-slate-200/80 bg-slate-50/50 text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-400';
              checkboxClass =
                'border-slate-200 bg-slate-100 text-transparent dark:border-slate-700 dark:bg-slate-800';
            }
          }

          return (
            <div
              key={opt.key}
              className={`group flex min-h-[54px] items-stretch overflow-hidden rounded-xl border transition-all ${wrapperClass}`}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={isSelected}
                disabled={isReview}
                onClick={() => onToggleOption(question.id, opt.key)}
                className={`flex min-w-0 flex-1 items-center justify-between gap-3 px-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 dark:focus-visible:ring-teal-400 ${
                  isReview ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${checkboxClass}`}
                  >
                    {(isSelected || (isReview && isCorrectOption)) && (
                      <Check
                        className="h-3.5 w-3.5 stroke-[3]"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span className="mt-0.5 font-mono text-sm font-bold text-slate-600 dark:text-slate-300">
                    {opt.key}.
                  </span>
                  <span
                    className={`exam-option-text min-w-0 leading-snug ${
                      isEliminated ? 'line-through decoration-slate-500/80' : ''
                    }`}
                  >
                    <MathText content={opt.text} />
                  </span>
                </div>

                {isReview && isCorrectOption && isSelected && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Đúng</span>
                  </span>
                )}

                {isReview && isCorrectOption && !isSelected && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-100/80 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                    Thiếu
                  </span>
                )}

                {isReview && !isCorrectOption && isSelected && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Chọn thừa</span>
                  </span>
                )}
              </button>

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
                  className={`inline-flex min-w-10 shrink-0 cursor-pointer items-center justify-center border-l px-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 ${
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
