import { CheckCircle2, X, XCircle } from 'lucide-react';
import type {
  HighlightMap,
  QuestionMarker,
  QuestionResult,
  ScoringMode,
  ShortAnswerQuestion,
} from '../../types/exam';
import { MathText, type HighlightInteractionProps } from '../MathText';
import { QuestionShell } from './QuestionShell';

interface ShortAnswerCardProps
  extends Omit<HighlightInteractionProps, 'highlights'> {
  question: ShortAnswerQuestion;
  value: string;
  onChange: (questionId: string, value: string) => void;
  blankValues?: Record<string, string>;
  onChangeBlank?: (questionId: string, blankId: string, value: string) => void;
  scoringMode: ScoringMode;
  marker?: QuestionMarker;
  onToggleMarker: (questionId: string, marker: QuestionMarker) => void;
  highlightMap?: HighlightMap;
  isReview: boolean;
  result?: QuestionResult;
}

export function ShortAnswerCard({
  question,
  value,
  onChange,
  blankValues,
  onChangeBlank,
  scoringMode,
  marker,
  onToggleMarker,
  highlightMap,
  activeHighlightTool,
  onAddHighlight,
  onRemoveHighlight,
  isReview,
  result,
}: ShortAnswerCardProps) {
  const isTsa = scoringMode === 'tsa_all_or_nothing';
  const blanks = question.blanks;
  const hasMultiBlanks = Boolean(blanks && blanks.length > 0);

  const inputId = `short-answer-${question.id}`;
  const officialAnswer =
    question.displayAnswer ?? question.acceptedAnswers[0] ?? '';
  const hasValue = value.trim().length > 0;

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
      {hasMultiBlanks && blanks ? (
        <div>
          {/* Multi-blank TSA review summary */}
          {isReview && result && (
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Kết quả:{' '}
                <span className="font-mono text-teal-700 dark:text-teal-400">
                  {result.correctSubCount ?? 0}/
                  {result.totalSubCount ?? blanks.length} ô đúng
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
                    ? `+${result.earned.toFixed(2)} / ${result.max.toFixed(2)}đ`
                    : `0.00 / ${result.max.toFixed(2)}đ`}
                </span>
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {isTsa
                  ? `Cần điền đúng cả ${blanks.length}/${blanks.length} ô trống mới đạt trọn điểm`
                  : 'Chấm tỷ lệ theo số ô điền đúng'}
              </span>
            </div>
          )}

          {!isReview ? (
            <>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {blanks.map((blank) => {
                  const blankInputId = `short-answer-${question.id}-blank-${blank.id}`;
                  const blankRaw = blankValues?.[blank.id] ?? '';
                  const blankHasValue = blankRaw.trim().length > 0;

                  return (
                    <div
                      key={blank.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-950/50"
                    >
                      <label
                        htmlFor={blankInputId}
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <MathText content={blank.label} />
                      </label>
                      <div className="relative flex items-center">
                        <input
                          id={blankInputId}
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          spellCheck={false}
                          value={blankRaw}
                          onChange={(e) =>
                            onChangeBlank?.(
                              question.id,
                              blank.id,
                              e.target.value,
                            )
                          }
                          placeholder={blank.placeholder ?? 'Nhập đáp số...'}
                          className={`min-h-12 w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-20 pl-3.5 font-mono text-base font-medium text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 ${
                            isTsa
                              ? 'focus:border-teal-600 focus:ring-teal-600/20 dark:focus:border-teal-400 dark:focus:ring-teal-400/20'
                              : 'focus:border-blue-600 focus:ring-blue-600/20 dark:focus:border-blue-400 dark:focus:ring-blue-400/20'
                          }`}
                        />
                        <div className="absolute right-1.5 flex items-center gap-1">
                          {blank.unit && (
                            <span className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              {blank.unit}
                            </span>
                          )}
                          {blankHasValue && (
                            <button
                              type="button"
                              onClick={() =>
                                onChangeBlank?.(question.id, blank.id, '')
                              }
                              aria-label={`Xóa ô ${blank.label}`}
                              className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                Chấp nhận dấu chấm (.) hoặc dấu phẩy (,) thập phân.{' '}
                {isTsa
                  ? `Cần điền đúng cả ${blanks.length}/${blanks.length} ô trống để đạt trọn ${question.points.toFixed(2)}đ.`
                  : null}
              </p>
            </>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {blanks.map((blank) => {
                const blankRes = result?.blankResults?.[blank.id];
                const rawVal = (
                  blankRes?.rawValue ??
                  blankValues?.[blank.id] ??
                  ''
                ).trim();
                const isBlankCorrect = Boolean(blankRes?.isCorrect);
                const dispAns = blankRes?.displayAnswer ?? blank.displayAnswer;

                return (
                  <div
                    key={blank.id}
                    className={`rounded-xl border p-3.5 ${
                      isBlankCorrect
                        ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/35'
                        : 'border-rose-300 bg-rose-50/70 dark:border-rose-800 dark:bg-rose-950/35'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <span>
                        <MathText content={blank.label} />
                      </span>
                      {isBlankCorrect ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <p
                      className={`mt-1.5 font-mono text-base font-bold ${
                        isBlankCorrect
                          ? 'text-emerald-800 dark:text-emerald-300'
                          : 'text-rose-800 dark:text-rose-300'
                      }`}
                    >
                      {rawVal ? (
                        <>
                          {rawVal}
                          {blank.unit ? (
                            <span className="ml-1 text-xs font-medium opacity-80">
                              {blank.unit}
                            </span>
                          ) : null}
                        </>
                      ) : (
                        <span className="font-sans text-xs font-medium italic">
                          Chưa trả lời
                        </span>
                      )}
                    </p>

                    {!isBlankCorrect && (
                      <p className="mt-1.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                        Đáp án đúng:{' '}
                        <span className="font-mono font-bold">
                          {dispAns}
                          {blank.unit ? ` ${blank.unit}` : ''}
                        </span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : !isReview ? (
        <div>
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400"
          >
            Đáp số của bạn
          </label>
          <div className="relative flex max-w-md items-center">
            <input
              id={inputId}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              value={value}
              onChange={(e) => onChange(question.id, e.target.value)}
              placeholder={question.placeholder ?? 'VD: 2,5 hoặc -3'}
              className={`min-h-12 w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-20 pl-4 font-mono text-base font-medium text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 ${
                isTsa
                  ? 'focus:border-teal-600 focus:ring-teal-600/20 dark:focus:border-teal-400 dark:focus:ring-teal-400/20'
                  : 'focus:border-blue-600 focus:ring-blue-600/20 dark:focus:border-blue-400 dark:focus:ring-blue-400/20'
              }`}
            />
            <div className="absolute right-1.5 flex items-center gap-1">
              {question.unit && (
                <span className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {question.unit}
                </span>
              )}
              {hasValue && (
                <button
                  type="button"
                  onClick={() => onChange(question.id, '')}
                  aria-label={`Xóa câu trả lời Câu ${question.number}`}
                  className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Chấp nhận dấu chấm (.) hoặc dấu phẩy (,) thập phân — VD:{' '}
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
              2.5
            </span>{' '}
            hoặc{' '}
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
              2,5
            </span>{' '}
            hoặc{' '}
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
              -3
            </span>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Student answer */}
          <div
            className={`rounded-xl border p-3.5 ${
              result?.status === 'correct'
                ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/35'
                : 'border-rose-300 bg-rose-50/70 dark:border-rose-800 dark:bg-rose-950/35'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Câu trả lời của bạn</span>
              {result?.status === 'correct' ? (
                <CheckCircle2
                  className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
              ) : (
                <XCircle
                  className="h-4 w-4 text-rose-600 dark:text-rose-400"
                  aria-hidden="true"
                />
              )}
            </div>
            <p
              className={`mt-1.5 font-mono text-lg font-bold ${
                result?.status === 'correct'
                  ? 'text-emerald-800 dark:text-emerald-300'
                  : 'text-rose-800 dark:text-rose-300'
              }`}
            >
              {hasValue ? (
                <>
                  {value.trim()}
                  {question.unit ? (
                    <span className="ml-1.5 text-sm font-medium opacity-80">
                      {question.unit}
                    </span>
                  ) : null}
                </>
              ) : (
                <span className="font-sans text-sm font-medium italic">
                  Chưa trả lời
                </span>
              )}
            </p>
          </div>

          {/* Official answer */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 dark:border-emerald-900/70 dark:bg-emerald-950/25">
            <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              Đáp án chính thức
            </div>
            <p className="mt-1.5 font-mono text-lg font-bold text-emerald-700 dark:text-emerald-300">
              {officialAnswer}
              {question.unit ? (
                <span className="ml-1.5 text-sm font-medium opacity-80">
                  {question.unit}
                </span>
              ) : null}
            </p>
          </div>
        </div>
      )}
    </QuestionShell>
  );
}
