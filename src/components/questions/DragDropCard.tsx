import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GripVertical,
  MousePointerClick,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import type {
  DragDropChip,
  DragDropQuestion,
  DragDropSlot,
  HighlightMap,
  QuestionMarker,
  QuestionResult,
  ScoringMode,
} from '../../types/exam';
import { MathText, type HighlightInteractionProps } from '../MathText';
import { QuestionShell } from './QuestionShell';

interface DragDropCardProps
  extends Omit<HighlightInteractionProps, 'highlights'> {
  question: DragDropQuestion;
  placements: Record<string, string>; // slotId -> chipId
  onPlaceChip: (questionId: string, slotId: string, chipId: string) => void;
  onRemoveChip: (questionId: string, slotId: string) => void;
  onResetQuestion: (questionId: string) => void;
  scoringMode: ScoringMode;
  marker?: QuestionMarker;
  onToggleMarker: (questionId: string, marker: QuestionMarker) => void;
  highlightMap?: HighlightMap;
  isReview: boolean;
  result?: QuestionResult;
}

export function DragDropCard({
  question,
  placements,
  onPlaceChip,
  onRemoveChip,
  onResetQuestion,
  scoringMode,
  marker,
  onToggleMarker,
  highlightMap,
  activeHighlightTool,
  onAddHighlight,
  onRemoveHighlight,
  isReview,
  result,
}: DragDropCardProps) {
  const [selectedChipId, setSelectedChipId] = useState<string | null>(null);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);
  const isTsa = scoringMode === 'tsa_all_or_nothing';

  const chipMap = new Map<string, DragDropChip>(
    question.chips.map((chip) => [chip.id, chip]),
  );

  const placedChipIds = new Set(Object.values(placements).filter(Boolean));
  const availableChips = question.chips.filter(
    (chip) => !placedChipIds.has(chip.id),
  );
  const placedCount = placedChipIds.size;
  const distractorCount = Math.max(
    0,
    question.chips.length - question.slots.length,
  );

  const activeSelectedChip =
    selectedChipId && !placedChipIds.has(selectedChipId)
      ? chipMap.get(selectedChipId) ?? null
      : null;

  const handleChipClick = (chipId: string) => {
    if (isReview) return;
    setSelectedChipId((prev) => (prev === chipId ? null : chipId));
  };

  const handleDragStart = (
    e: React.DragEvent<HTMLElement>,
    chipId: string,
  ) => {
    if (isReview) return;
    e.dataTransfer.setData('text/plain', chipId);
    e.dataTransfer.effectAllowed = 'move';
    setSelectedChipId(chipId);
  };

  const handleDragEnd = () => {
    setDragOverSlotId(null);
  };

  const handleSlotDragOver = (
    e: React.DragEvent<HTMLElement>,
    slotId: string,
  ) => {
    if (isReview) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverSlotId !== slotId) {
      setDragOverSlotId(slotId);
    }
  };

  const handleSlotDragLeave = (slotId: string) => {
    if (dragOverSlotId === slotId) {
      setDragOverSlotId(null);
    }
  };

  const handleSlotDrop = (
    e: React.DragEvent<HTMLElement>,
    slotId: string,
  ) => {
    if (isReview) return;
    e.preventDefault();
    setDragOverSlotId(null);
    const chipId = e.dataTransfer.getData('text/plain') || selectedChipId;
    if (chipId && chipMap.has(chipId)) {
      onPlaceChip(question.id, slotId, chipId);
      setSelectedChipId(null);
    }
  };

  const handleSlotClick = (slotId: string) => {
    if (isReview) return;
    if (activeSelectedChip) {
      onPlaceChip(question.id, slotId, activeSelectedChip.id);
      setSelectedChipId(null);
      return;
    }
    const existingChipId = placements[slotId];
    if (existingChipId) {
      onRemoveChip(question.id, slotId);
    }
  };

  const renderSlotControl = (slot: DragDropSlot, fullWidth: boolean) => {
    const placedChipId = placements[slot.id];
    const placedChip = placedChipId ? chipMap.get(placedChipId) : undefined;
    const slotResult = result?.slotResults?.[slot.id];
    const isDragTarget = dragOverSlotId === slot.id;
    const isAwaitingPlacement = Boolean(!isReview && activeSelectedChip);

    let slotStyle = isTsa
      ? 'border-dashed border-slate-300 bg-slate-50/90 text-slate-500 hover:border-teal-500 hover:bg-teal-50/40 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400 dark:hover:border-teal-500 dark:hover:bg-teal-950/30'
      : 'border-dashed border-slate-300 bg-slate-50/90 text-slate-500 hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400 dark:hover:border-blue-500 dark:hover:bg-blue-950/30';

    if (!isReview) {
      if (isDragTarget) {
        slotStyle = isTsa
          ? 'border-solid border-teal-600 bg-teal-100/70 text-teal-900 ring-2 ring-teal-500/40 dark:border-teal-400 dark:bg-teal-950/70 dark:text-teal-200'
          : 'border-solid border-blue-600 bg-blue-100/70 text-blue-800 ring-2 ring-blue-500/40 dark:border-blue-400 dark:bg-blue-950/70 dark:text-blue-200';
      } else if (placedChip) {
        slotStyle = isTsa
          ? 'border-solid border-teal-600 bg-teal-50/80 text-slate-900 hover:border-teal-700 dark:border-teal-500/80 dark:bg-teal-950/50 dark:text-white'
          : 'border-solid border-blue-500 bg-blue-50/80 text-slate-900 hover:border-blue-600 dark:border-blue-500/80 dark:bg-blue-950/50 dark:text-white';
      } else if (isAwaitingPlacement) {
        slotStyle = isTsa
          ? 'border-dashed border-teal-600 bg-teal-50/55 text-teal-800 ring-1 ring-teal-500/40 dark:border-teal-400 dark:bg-teal-950/35 dark:text-teal-300'
          : 'border-dashed border-blue-500 bg-blue-50/50 text-blue-700 ring-1 ring-blue-400/50 dark:border-blue-400 dark:bg-blue-950/35 dark:text-blue-300';
      }
    } else if (slotResult) {
      if (slotResult.isCorrect) {
        slotStyle =
          'border-solid border-emerald-500 bg-emerald-50/80 text-emerald-900 dark:border-emerald-500/80 dark:bg-emerald-950/40 dark:text-emerald-100';
      } else {
        slotStyle =
          'border-solid border-rose-500 bg-rose-50/80 text-rose-900 dark:border-rose-500/80 dark:bg-rose-950/40 dark:text-rose-100';
      }
    }

    const correctChip =
      isReview && slotResult && !slotResult.isCorrect
        ? chipMap.get(slotResult.correctChipId)
        : undefined;

    return (
      <span
        className={
          fullWidth
            ? 'flex w-full flex-col gap-1.5'
            : 'inline-flex max-w-full flex-wrap items-center gap-2 align-middle'
        }
      >
        <div
          draggable={Boolean(!isReview && placedChip)}
          onDragStart={(e) => {
            if (placedChip) handleDragStart(e, placedChip.id);
          }}
          onDragEnd={handleDragEnd}
          onDragOver={(e) => handleSlotDragOver(e, slot.id)}
          onDragEnter={(e) => handleSlotDragOver(e, slot.id)}
          onDragLeave={() => handleSlotDragLeave(slot.id)}
          onDrop={(e) => handleSlotDrop(e, slot.id)}
          className={`inline-flex min-h-11 items-center justify-between gap-1 rounded-xl border-2 px-1.5 py-1 text-sm font-medium transition-all ${
            fullWidth ? 'w-full' : 'min-w-[144px]'
          } ${slotStyle}`}
        >
          <button
            type="button"
            disabled={isReview}
            onClick={() => handleSlotClick(slot.id)}
            onKeyDown={(e) => {
              if (isReview) return;
              if (
                (e.key === 'Backspace' || e.key === 'Delete') &&
                placedChip
              ) {
                e.preventDefault();
                onRemoveChip(question.id, slot.id);
              }
            }}
            aria-label={
              placedChip
                ? 'Ô đã điền thẻ. Nhấn để gỡ hoặc thay thế.'
                : isAwaitingPlacement
                  ? 'Thả thẻ đang chọn vào ô trống'
                  : 'Ô trống kéo thả'
            }
            className={`flex min-h-9 flex-1 items-center rounded-lg px-2 py-0.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 ${
              isReview ? 'cursor-default' : 'cursor-pointer'
            }`}
          >
            {placedChip ? (
              <MathText content={placedChip.label} />
            ) : (
              <span className="text-xs font-medium">
                {isAwaitingPlacement
                  ? 'Bấm để thả vào đây'
                  : 'Kéo hoặc chọn thẻ...'}
              </span>
            )}
          </button>

          {!isReview && placedChip && (
            <button
              type="button"
              onClick={() => onRemoveChip(question.id, slot.id)}
              aria-label="Trả thẻ về kho"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-rose-400"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          {isReview && slotResult?.isCorrect && (
            <CheckCircle2
              className="mr-1.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          )}

          {isReview && slotResult && !slotResult.isCorrect && (
            <XCircle
              className="mr-1.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
          )}
        </div>

        {correctChip && (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-emerald-300">
            <span>Đáp án đúng:</span>
            <MathText content={correctChip.label} />
          </span>
        )}
      </span>
    );
  };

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
      {/* Review mode summary */}
      {isReview && result && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Kết quả:{' '}
            <span className="font-mono text-teal-700 dark:text-teal-400">
              {result.correctSubCount ?? 0}/
              {result.totalSubCount ?? question.slots.length} vị trí đúng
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
            {scoringMode === 'tsa_all_or_nothing'
              ? `Quy chế TSA: Cần đúng cả ${question.slots.length}/${question.slots.length} vị trí để đạt trọn ${question.points.toFixed(2)}đ`
              : `${(question.points / Math.max(1, question.slots.length)).toFixed(2)}đ / mỗi vị trí đúng`}
          </span>
        </div>
      )}

      {/* Chip Bank */}
      {!isReview && (
        <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>Kho thẻ biểu thức</span>
              <span className="rounded-md bg-slate-200/80 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                Còn {availableChips.length}/{question.chips.length}
              </span>
            </div>

            {placedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  onResetQuestion(question.id);
                  setSelectedChipId(null);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Đặt lại ô trống
              </button>
            )}
          </div>

          {/* Click-to-place active helper */}
          {activeSelectedChip ? (
            <div
              className={`mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                isTsa
                  ? 'border-teal-200 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200'
                  : 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <MousePointerClick
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                Chọn ô trống bên dưới để thả thẻ đã chọn
              </span>
              <button
                type="button"
                onClick={() => setSelectedChipId(null)}
                className="cursor-pointer rounded px-2 py-0.5 font-semibold underline hover:opacity-80"
              >
                Bỏ chọn
              </button>
            </div>
          ) : (
            <p className="mb-2.5 text-xs text-slate-500 dark:text-slate-400">
              Kéo thẻ thả vào ô trống, hoặc bấm chọn một thẻ rồi bấm vào ô cần
              điền
              {distractorCount > 0
                ? ` (có ${distractorCount} thẻ nhiễu)`
                : ''}
              .
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {availableChips.map((chip) => {
              const isSelected = activeSelectedChip?.id === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  draggable
                  aria-pressed={isSelected}
                  onDragStart={(e) => handleDragStart(e, chip.id)}
                  onDragEnd={handleDragEnd}
                  onClick={() => handleChipClick(chip.id)}
                  className={`inline-flex min-h-11 cursor-grab items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium shadow-2xs transition-all active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                    isSelected
                      ? isTsa
                        ? 'border-teal-700 bg-teal-700 text-white ring-2 ring-teal-500/35 focus-visible:ring-teal-600 dark:border-teal-400 dark:bg-teal-600'
                        : 'border-blue-600 bg-blue-600 text-white ring-2 ring-blue-500/35 focus-visible:ring-blue-600 dark:border-blue-400 dark:bg-blue-500'
                      : isTsa
                        ? 'border-slate-300 bg-white text-slate-900 hover:border-teal-500 hover:bg-teal-50/50 focus-visible:ring-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-teal-500 dark:hover:bg-teal-950/40'
                        : 'border-slate-300 bg-white text-slate-900 hover:border-blue-500 hover:bg-blue-50/50 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-blue-500 dark:hover:bg-blue-950/40'
                  }`}
                >
                  <GripVertical
                    className={`h-4 w-4 shrink-0 ${isSelected ? 'text-white/80' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <MathText content={chip.label} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Drop Zones: Mode 'blank' vs Mode 'match' */}
      {question.mode === 'blank' ? (
        <ol className="space-y-3">
          {question.slots.map((slot, index) => (
            <li
              key={slot.id}
              className="exam-option-text flex items-start gap-3 rounded-xl border border-slate-200/90 bg-slate-50/50 px-3.5 py-3 leading-loose text-slate-800 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100"
            >
              <span className="mt-1.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-200/80 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {index + 1}
              </span>
              <div className="flex flex-1 flex-wrap items-center gap-x-2 gap-y-2">
                <MathText content={slot.prompt} />
                {renderSlotControl(slot, false)}
                {slot.afterText && <MathText content={slot.afterText} />}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="space-y-3">
          <div className="hidden grid-cols-[1fr_28px_1fr] gap-3 px-1 text-xs font-semibold text-slate-600 sm:grid dark:text-slate-400">
            <span>{question.leftColumnTitle ?? 'Biểu thức / Nội dung'}</span>
            <span />
            <span>{question.rightColumnTitle ?? 'Thẻ tương ứng'}</span>
          </div>
          {question.slots.map((slot, index) => (
            <div
              key={slot.id}
              className="grid grid-cols-1 items-center gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/50 p-3 sm:grid-cols-[1fr_28px_1fr] dark:border-slate-800 dark:bg-slate-950/40"
            >
              <div className="exam-option-text flex min-h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {index + 1}
                </span>
                <MathText content={slot.prompt} />
              </div>

              <div className="flex justify-center text-slate-400 dark:text-slate-500">
                <ArrowRight
                  className="h-4 w-4 rotate-90 sm:rotate-0"
                  aria-hidden="true"
                />
              </div>

              <div>{renderSlotControl(slot, true)}</div>
            </div>
          ))}
        </div>
      )}
    </QuestionShell>
  );
}
