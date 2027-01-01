import {
  Eraser,
  FileText,
  Highlighter,
  List,
  NotebookPen,
  Trash2,
} from 'lucide-react';
import type {
  ExamType,
  ExamViewMode,
  FontScale,
  HighlightColor,
} from '../types/exam';
import type { HighlightTool } from './MathText';

interface ExamToolbarProps {
  examType: ExamType;
  activeHighlightTool: HighlightTool;
  onChangeHighlightTool: (tool: HighlightTool) => void;
  totalHighlightCount: number;
  onClearAllHighlights: () => void;
  viewMode: ExamViewMode;
  onChangeViewMode: (mode: ExamViewMode) => void;
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  isScratchpadOpen: boolean;
  hasScratchpadNotes: boolean;
  onToggleScratchpad: () => void;
  isReview: boolean;
}

const HIGHLIGHT_COLORS: {
  color: HighlightColor;
  label: string;
  swatchClass: string;
  activeClass: string;
}[] = [
  {
    color: 'yellow',
    label: 'Bôi vàng',
    swatchClass: 'bg-amber-300 border-amber-500',
    activeClass:
      'border-amber-500 bg-amber-100 text-amber-950 ring-2 ring-amber-400/50 dark:bg-amber-950/70 dark:text-amber-200',
  },
  {
    color: 'green',
    label: 'Bôi xanh',
    swatchClass: 'bg-emerald-300 border-emerald-500',
    activeClass:
      'border-emerald-500 bg-emerald-100 text-emerald-950 ring-2 ring-emerald-400/50 dark:bg-emerald-950/70 dark:text-emerald-200',
  },
  {
    color: 'pink',
    label: 'Bôi hồng',
    swatchClass: 'bg-pink-300 border-pink-500',
    activeClass:
      'border-pink-500 bg-pink-100 text-pink-950 ring-2 ring-pink-400/50 dark:bg-pink-950/70 dark:text-pink-200',
  },
];

const FONT_SCALE_OPTIONS: {
  scale: FontScale;
  label: string;
  ariaLabel: string;
}[] = [
  { scale: 'normal', label: 'A-', ariaLabel: 'Cỡ chữ tiêu chuẩn' },
  { scale: 'large', label: 'A', ariaLabel: 'Cỡ chữ lớn' },
  { scale: 'xlarge', label: 'A+', ariaLabel: 'Cỡ chữ rất lớn' },
];

export function ExamToolbar({
  examType,
  activeHighlightTool,
  onChangeHighlightTool,
  totalHighlightCount,
  onClearAllHighlights,
  viewMode,
  onChangeViewMode,
  fontScale,
  onChangeFontScale,
  isScratchpadOpen,
  hasScratchpadNotes,
  onToggleScratchpad,
  isReview,
}: ExamToolbarProps) {
  const isTsa = examType === 'tsa';

  const handleToggleTool = (tool: HighlightTool) => {
    onChangeHighlightTool(activeHighlightTool === tool ? 'off' : tool);
  };

  const activePillClass = isTsa
    ? 'bg-teal-700 text-white shadow-2xs dark:bg-teal-600'
    : 'bg-blue-700 text-white shadow-2xs dark:bg-blue-600';

  return (
    <div
      role="toolbar"
      aria-label="Thanh công cụ phòng thi"
      className="rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-xs backdrop-blur-md lg:sticky lg:top-[72px] lg:z-20 dark:border-slate-800 dark:bg-slate-900/95"
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5 lg:flex-nowrap lg:gap-2">
        {/* Group 1: Highlighter Colors + Eraser */}
        <div className="flex flex-wrap items-center gap-1 lg:flex-nowrap lg:gap-1.5">
          <span
            title="Bút bôi vàng"
            className="hidden items-center gap-1 text-xs font-semibold text-slate-500 sm:inline-flex lg:hidden xl:inline-flex dark:text-slate-400"
          >
            <Highlighter className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="sr-only">Bút nhớ</span>
          </span>

          {HIGHLIGHT_COLORS.map((item) => {
            const isActive = activeHighlightTool === item.color;
            return (
              <button
                key={item.color}
                type="button"
                aria-pressed={isActive}
                aria-label={item.label}
                title={
                  isActive
                    ? `${item.label} (đang bật — bấm lại để tắt)`
                    : item.label
                }
                onClick={() => handleToggleTool(item.color)}
                className={`inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 xl:min-w-0 xl:px-2.5 ${
                  isActive
                    ? item.activeClass
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span
                  className={`h-3.5 w-3.5 shrink-0 rounded-full border ${item.swatchClass}`}
                  aria-hidden="true"
                />
                <span className="hidden xl:inline">
                  {item.color === 'yellow'
                    ? 'Vàng'
                    : item.color === 'green'
                      ? 'Xanh'
                      : 'Hồng'}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            aria-pressed={activeHighlightTool === 'eraser'}
            aria-label="Tẩy bôi vàng"
            title="Tẩy — bấm vào đoạn đã bôi vàng để xóa"
            onClick={() => handleToggleTool('eraser')}
            className={`inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 xl:min-w-0 xl:px-2.5 ${
              activeHighlightTool === 'eraser'
                ? 'border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-400/40 dark:bg-rose-950/60 dark:text-rose-300'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Eraser className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Tẩy</span>
          </button>

          {totalHighlightCount > 0 && (
            <button
              type="button"
              onClick={onClearAllHighlights}
              aria-label={`Xóa tất cả ${totalHighlightCount} đoạn bôi vàng`}
              title="Xóa tất cả bôi vàng"
              className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-2 text-xs font-medium text-slate-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-rose-800 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-mono text-[11px]">
                {totalHighlightCount}
              </span>
            </button>
          )}
        </div>

        {/* Group 2: View Mode + Font Scale + Scratchpad */}
        <div className="flex flex-wrap items-center gap-1.5 lg:flex-nowrap">
          {/* View Mode */}
          <div
            role="group"
            aria-label="Chế độ hiển thị câu hỏi"
            className="inline-flex shrink-0 rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-950"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'list'}
              onClick={() => onChangeViewMode('list')}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                viewMode === 'list'
                  ? activePillClass
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <List className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Danh sách</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'single'}
              onClick={() => onChangeViewMode('single')}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                viewMode === 'single'
                  ? activePillClass
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Từng câu</span>
            </button>
          </div>

          {/* Font Scale */}
          <div
            role="group"
            aria-label="Chỉnh cỡ chữ đề bài"
            className="inline-flex shrink-0 rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-950"
          >
            {FONT_SCALE_OPTIONS.map((opt) => {
              const active = fontScale === opt.scale;
              return (
                <button
                  key={opt.scale}
                  type="button"
                  aria-pressed={active}
                  aria-label={opt.ariaLabel}
                  title={opt.ariaLabel}
                  onClick={() => onChangeFontScale(opt.scale)}
                  className={`inline-flex min-h-10 min-w-9 cursor-pointer items-center justify-center rounded-lg px-1.5 font-mono text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200 dark:bg-slate-800 dark:text-white dark:ring-slate-700'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Scratchpad Toggle */}
          <button
            type="button"
            aria-pressed={isScratchpadOpen}
            onClick={onToggleScratchpad}
            className={`relative inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isScratchpadOpen
                ? isTsa
                  ? 'border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-950/60 dark:text-teal-200'
                  : 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <NotebookPen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isReview ? 'Xem nháp' : 'Giấy nháp'}</span>
            {hasScratchpadNotes && (
              <span
                title="Giấy nháp đang có ghi chú"
                className={`h-2 w-2 rounded-full ${
                  isTsa ? 'bg-teal-600 dark:bg-teal-400' : 'bg-blue-600 dark:bg-blue-400'
                }`}
              />
            )}
          </button>
        </div>
      </div>

      {/* Contextual guidance bar when highlighter or eraser is active */}
      {activeHighlightTool !== 'off' && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300">
          <span>
            {activeHighlightTool === 'eraser'
              ? 'Chế độ Tẩy đang bật — bấm trực tiếp vào đoạn đã bôi vàng để xóa.'
              : 'Bút nhớ đang bật — bôi đen văn bản hoặc công thức trong đề bài để đánh dấu.'}
          </span>
          <button
            type="button"
            onClick={() => onChangeHighlightTool('off')}
            className="cursor-pointer font-semibold text-slate-800 underline underline-offset-2 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white"
          >
            Tắt bút
          </button>
        </div>
      )}
    </div>
  );
}
