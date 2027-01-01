import { Check, X } from 'lucide-react';
import type {
  HighlightMap,
  QuestionMarker,
  QuestionResult,
  ScoringMode,
  TrueFalseQuestion,
  TrueFalseStatementKey,
} from '../../types/exam';
import { MathText, type HighlightInteractionProps } from '../MathText';
import { QuestionShell } from './QuestionShell';

interface TrueFalseCardProps
  extends Omit<HighlightInteractionProps, 'highlights'> {
  question: TrueFalseQuestion;
  selections: Partial<Record<TrueFalseStatementKey, boolean>>;
  onSelect: (
    questionId: string,
    statementKey: TrueFalseStatementKey,
    value: boolean,
  ) => void;
  scoringMode: ScoringMode;
  marker?: QuestionMarker;
  onToggleMarker: (questionId: string, marker: QuestionMarker) => void;
  highlightMap?: HighlightMap;
  isReview: boolean;
  result?: QuestionResult;
}

export function TrueFalseCard({
  question,
  selections,
  onSelect,
  scoringMode,
  marker,
  onToggleMarker,
  highlightMap,
  activeHighlightTool,
  onAddHighlight,
  onRemoveHighlight,
  isReview,
  result,
}: TrueFalseCardProps) {
  const totalStatements = result?.totalSubCount ?? question.statements.length;
  const correctCount = result?.correctSubCount ?? 0;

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
      {/* Post-submit rubric summary (THPT tiered vs TSA All-or-Nothing) */}
      {isReview && result && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Kết quả:{' '}
            <span className="font-mono text-blue-700 dark:text-blue-400">
              {correctCount}/{totalStatements} ý đúng
            </span>{' '}
            ·{' '}
            <span
              className={`font-mono font-bold ${
                result.earned > 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {result.earned > 0
                ? `+${result.earned.toFixed(2)}đ`
                : `0.00 / ${result.max.toFixed(2)}đ`}
            </span>
          </span>
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            {scoringMode === 'tsa_all_or_nothing'
              ? `Quy chế TSA: Cần đúng cả ${totalStatements}/${totalStatements} ý để nhận trọn ${question.points.toFixed(2)}đ`
              : '1 ý: 0,10đ · 2 ý: 0,25đ · 3 ý: 0,50đ · 4 ý: 1,00đ'}
          </span>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold tracking-wide text-slate-600 uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
              <th scope="col" className="px-2.5 py-3 sm:px-4">
                Mệnh đề
              </th>
              <th
                scope="col"
                className="w-13 px-0.5 py-3 text-center sm:w-20 sm:px-2"
              >
                Đúng
              </th>
              <th
                scope="col"
                className="w-13 px-0.5 py-3 text-center sm:w-20 sm:px-2"
              >
                Sai
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {question.statements.map((stmt) => {
              const selected = selections[stmt.key];
              const stmtResult = result?.statementResults?.[stmt.key];
              const stmtHighlightKey = `${question.id}:stmt:${stmt.key}`;
              const stmtBadgeLabel =
                question.labelStyle === 'number'
                  ? `(${stmt.key})`
                  : `${stmt.key})`;

              const rowBg = (() => {
                if (!isReview || !stmtResult) {
                  return 'bg-white hover:bg-slate-50/70 dark:bg-slate-900 dark:hover:bg-slate-800/40';
                }
                if (stmtResult.isCorrect) {
                  return 'bg-emerald-50/45 dark:bg-emerald-950/20';
                }
                return 'bg-rose-50/45 dark:bg-rose-950/20';
              })();

              const renderRadioCell = (cellValue: boolean) => {
                const isChecked = selected === cellValue;
                const isOfficialAnswer = stmt.correct === cellValue;
                const labelText = cellValue ? 'Đúng' : 'Sai';

                let circleClass =
                  'border-slate-300 bg-white group-hover:border-blue-500 dark:border-slate-600 dark:bg-slate-900 dark:group-hover:border-blue-400';

                if (!isReview) {
                  if (isChecked) {
                    circleClass =
                      scoringMode === 'tsa_all_or_nothing'
                        ? 'border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500'
                        : 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500';
                  }
                } else {
                  if (isOfficialAnswer && isChecked) {
                    circleClass =
                      'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500';
                  } else if (isOfficialAnswer && !isChecked) {
                    circleClass =
                      'border-emerald-600 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/30 dark:border-emerald-400 dark:bg-emerald-950/70 dark:text-emerald-300';
                  } else if (!isOfficialAnswer && isChecked) {
                    circleClass =
                      'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500';
                  } else {
                    circleClass =
                      'border-slate-200 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-900/50';
                  }
                }

                return (
                  <td className="px-0.5 py-2 text-center align-middle sm:px-2">
                    <label
                      className={`group mx-auto inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors ${
                        isReview
                          ? 'cursor-default'
                          : 'cursor-pointer hover:bg-blue-50/70 dark:hover:bg-blue-950/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`tf-${question.id}-${stmt.key}`}
                        checked={isChecked}
                        disabled={isReview}
                        onChange={() =>
                          onSelect(question.id, stmt.key, cellValue)
                        }
                        aria-label={`Câu ${question.number} ý ${stmtBadgeLabel} - ${labelText}`}
                        className="peer sr-only"
                      />
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600 peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-blue-400 dark:peer-focus-visible:ring-offset-slate-900 ${circleClass}`}
                      >
                        {!isReview && isChecked && (
                          <span className="h-2.5 w-2.5 rounded-full bg-white" />
                        )}
                        {isReview && isOfficialAnswer && (
                          <Check
                            className="h-4 w-4 stroke-[2.5]"
                            aria-hidden="true"
                          />
                        )}
                        {isReview && !isOfficialAnswer && isChecked && (
                          <X
                            className="h-4 w-4 stroke-[2.5]"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    </label>
                  </td>
                );
              };

              return (
                <tr key={stmt.key} className={`transition-colors ${rowBg}`}>
                  <td className="px-2.5 py-3 align-middle sm:px-4">
                    <div className="flex items-start gap-2 sm:gap-2.5">
                      <span className="mt-0.5 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 px-1 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {stmtBadgeLabel}
                      </span>
                      <div className="exam-option-text min-w-0 flex-1 break-words leading-relaxed text-slate-800 dark:text-slate-100">
                        <MathText
                          content={stmt.text}
                          targetKey={stmtHighlightKey}
                          highlights={highlightMap?.[stmtHighlightKey]}
                          activeHighlightTool={activeHighlightTool}
                          onAddHighlight={onAddHighlight}
                          onRemoveHighlight={onRemoveHighlight}
                        />
                        {isReview && typeof selected !== 'boolean' && (
                          <span className="ml-2 inline-block rounded bg-slate-200/80 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                            Chưa chọn
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  {renderRadioCell(true)}
                  {renderRadioCell(false)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </QuestionShell>
  );
}
