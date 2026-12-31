import { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileKey2,
  FileText,
  GripHorizontal,
  Info,
  ListChecks,
  Play,
  Sparkles,
  TableProperties,
  TextCursorInput,
  UploadCloud,
  X,
} from 'lucide-react';
import type { Exam, UploadedFileInfo } from '../types/exam';

export type DurationOption = 45 | 60 | 90;

interface UploadScreenProps {
  exam: Exam;
  examFile: UploadedFileInfo | null;
  answerKeyFile: UploadedFileInfo | null;
  durationMinutes: DurationOption;
  onSelectExamFile: (file: UploadedFileInfo | null) => void;
  onSelectAnswerKeyFile: (file: UploadedFileInfo | null) => void;
  onFillSampleFiles: () => void;
  onChangeDuration: (minutes: DurationOption) => void;
  onStartExam: () => void;
  onQuickStartDemo: () => void;
}

const ACCEPTED_EXTENSIONS = '.pdf,.docx,.doc,.tex,.txt,.json';
const DURATION_OPTIONS: DurationOption[] = [45, 60, 90];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface FileDropzoneProps {
  id: string;
  label: string;
  subtitle: string;
  roleBadge: string;
  file: UploadedFileInfo | null;
  icon: 'exam' | 'key';
  onFileSelected: (file: UploadedFileInfo | null) => void;
}

function FileDropzone({
  id,
  label,
  subtitle,
  roleBadge,
  file,
  icon,
  onFileSelected,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleBrowserFile = (nativeFile: File | undefined) => {
    if (!nativeFile) return;
    // shortcut: Real PDF/DOCX/LaTeX parsing is deferred to the next milestone;
    // this demo captures file metadata and routes into the built-in 12-question sample exam.
    onFileSelected({
      name: nativeFile.name,
      size: nativeFile.size,
      type: nativeFile.type || 'application/octet-stream',
      isSample: false,
    });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    handleBrowserFile(dropped);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const IconComponent = icon === 'exam' ? FileText : FileKey2;

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400">
            <IconComponent className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {label}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {roleBadge}
            </p>
          </div>
        </div>
        {file ? (
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-500/30">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Đã nạp
          </span>
        ) : (
          <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            Chưa có file
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ACCEPTED_EXTENSIONS}
        className="sr-only"
        onChange={(e) => {
          handleBrowserFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {file ? (
        <div className="flex flex-1 flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/25">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-xs ring-1 ring-emerald-200 dark:bg-slate-900 dark:text-emerald-400 dark:ring-emerald-800">
                <FileCheck2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p
                  className="break-all text-sm font-semibold text-slate-900 dark:text-slate-100"
                  title={file.name}
                >
                  {file.name}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono">{formatFileSize(file.size)}</span>
                  {file.isSample && (
                    <span className="rounded bg-blue-100/80 px-1.5 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-950/80 dark:text-blue-300">
                      File mẫu
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onFileSelected(null)}
              aria-label={`Gỡ ${label}`}
              className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-emerald-200/70 pt-3 dark:border-emerald-800/50">
            <span className="text-xs text-emerald-700 dark:text-emerald-300">
              Sẵn sàng khởi tạo phòng thi
            </span>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="cursor-pointer rounded-md px-2 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-blue-400 dark:hover:bg-blue-950/60"
            >
              Đổi file khác
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          aria-label={`Chọn hoặc kéo thả ${label}`}
          className={`group flex flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-900 ${
            isDragging
              ? 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/40'
              : 'border-slate-300 bg-slate-50/70 hover:border-blue-500 hover:bg-blue-50/30 dark:border-slate-700 dark:bg-slate-950/40 dark:hover:border-blue-500 dark:hover:bg-blue-950/20'
          }`}
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-600 shadow-xs ring-1 ring-slate-200 transition-colors group-hover:text-blue-600 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:group-hover:text-blue-400">
            <UploadCloud className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Kéo thả file vào đây hoặc{' '}
            <span className="text-blue-700 underline decoration-blue-700/40 underline-offset-2 dark:text-blue-400">
              chọn từ máy
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
          <p className="mt-3 font-mono text-[11px] text-slate-400 dark:text-slate-500">
            PDF · DOCX · DOC · TEX · TXT · JSON
          </p>
        </div>
      )}
    </div>
  );
}

export function UploadScreen({
  exam,
  examFile,
  answerKeyFile,
  durationMinutes,
  onSelectExamFile,
  onSelectAnswerKeyFile,
  onFillSampleFiles,
  onChangeDuration,
  onStartExam,
  onQuickStartDemo,
}: UploadScreenProps) {
  const canStart = Boolean(examFile && answerKeyFile);

  const formatHighlights = [
    {
      roman: 'Phần I',
      label: 'Trắc nghiệm ABCD',
      detail: '4 câu · 2,00đ',
      icon: ListChecks,
    },
    {
      roman: 'Phần II',
      label: 'Đúng / Sai theo cột',
      detail: '3 câu · 3,00đ',
      icon: TableProperties,
    },
    {
      roman: 'Phần III',
      label: 'Trả lời ngắn',
      detail: '3 câu · 3,00đ',
      icon: TextCursorInput,
    },
    {
      roman: 'Phần IV',
      label: 'Kéo thả tương tác',
      detail: '2 câu · 2,00đ',
      icon: GripHorizontal,
    },
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Focused Hero */}
      <section className="mx-auto max-w-3xl text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700 dark:border-blue-800/80 dark:bg-blue-950/60 dark:text-blue-300">
          <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Chuẩn định dạng THPT 2025 · Hỗ trợ công thức KaTeX
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Nạp Đề Thi &amp; Đáp Án Toán Học
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Tải lên{' '}
          <span className="font-semibold text-slate-900 dark:text-white">
            1 File Đề thi
          </span>{' '}
          và{' '}
          <span className="font-semibold text-slate-900 dark:text-white">
            1 File Đáp án
          </span>{' '}
          để khởi chạy phòng thi trực tuyến hỗ trợ đầy đủ 4 định dạng câu hỏi:
          Trắc nghiệm ABCD, Đúng/Sai theo cột, Trả lời ngắn và Kéo thả.
        </p>
      </section>

      {/* Quick-fill toolbar */}
      <div className="mt-8 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-slate-900 uppercase dark:text-slate-100">
            Bước 1 · Chọn bộ tài liệu đầu vào
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Chưa có sẵn file? Dùng nhanh bộ đề mẫu Toán 12 bên phải.
          </p>
        </div>
        <button
          type="button"
          onClick={onFillSampleFiles}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/80 px-4 text-sm font-semibold text-blue-700 transition-colors hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-blue-800/80 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900/60 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Điền nhanh bộ file Toán mẫu
        </button>
      </div>

      {/* 2 Interactive Dropzones */}
      <section
        aria-label="Khu vực tải lên file đề thi và file đáp án"
        className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2"
      >
        <FileDropzone
          id="exam-file-input"
          label="File Đề thi"
          roleBadge="Nội dung câu hỏi & công thức Toán"
          subtitle="Tải lên bản đề thi gốc (PDF, Word hoặc LaTeX)"
          file={examFile}
          icon="exam"
          onFileSelected={onSelectExamFile}
        />

        <FileDropzone
          id="answer-key-input"
          label="File Đáp án"
          roleBadge="Bảng đáp án & lời giải chi tiết"
          subtitle="Tải lên file đáp án dùng để chấm điểm tự động"
          file={answerKeyFile}
          icon="key"
          onFileSelected={onSelectAnswerKeyFile}
        />
      </section>

      {/* Exam Config Strip + Overview */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Duration selector */}
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Clock
                className="h-4 w-4 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              Bước 2 · Chọn thời gian làm bài
            </div>
            <div
              role="group"
              aria-label="Chọn thời lượng làm bài"
              className="mt-3 inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-950"
            >
              {DURATION_OPTIONS.map((mins) => {
                const selected = durationMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onChangeDuration(mins)}
                    className={`min-h-11 cursor-pointer rounded-lg px-4 font-mono text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      selected
                        ? 'bg-white text-blue-700 shadow-xs ring-1 ring-slate-200 dark:bg-slate-800 dark:text-blue-300 dark:ring-slate-700'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {mins} phút
                  </button>
                );
              })}
            </div>
          </div>

          {/* Overview chips */}
          <div className="flex flex-col lg:items-end">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              Cấu trúc đề thi mẫu
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {exam.questions.length} câu hỏi
              </span>
              <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                4 dạng bài
              </span>
              <span className="inline-flex items-center rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 font-mono text-xs font-semibold text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                Thang {exam.meta.totalPoints.toFixed(1)} điểm
              </span>
            </div>
          </div>
        </div>

        {/* 4 format preview cards */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-5 sm:grid-cols-4 dark:border-slate-800">
          {formatHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.roman}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 dark:border-slate-800/80 dark:bg-slate-950/60"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.roman}</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {item.label}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>

        {/* Primary & Secondary CTAs */}
        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              disabled={!canStart}
              onClick={onStartExam}
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold shadow-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-900 ${
                canStart
                  ? 'cursor-pointer bg-blue-700 text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500'
                  : 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
              }`}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Bắt đầu làm bài
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onQuickStartDemo}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-900"
            >
              Vào thi thử ngay với đề mẫu
            </button>
          </div>

          {!canStart && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Vui lòng nạp đủ cả 2 file hoặc bấm{' '}
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Vào thi thử ngay
              </span>
              .
            </p>
          )}
        </div>
      </section>

      {/* Subtle Wireframe Info Callout */}
      <aside
        aria-label="Thông tin bản demo giao diện"
        className="mt-5 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-100/70 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400"
      >
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
          aria-hidden="true"
        />
        <p>
          <strong className="font-semibold text-slate-800 dark:text-slate-200">
            Lưu ý bản Demo giao diện (UI Wireframe):
          </strong>{' '}
          Bước tải lên 2 file mô phỏng luồng nạp đề &amp; đáp án thực tế và sẽ
          mở ngay bộ đề mẫu{' '}
          <span className="font-medium text-slate-800 dark:text-slate-200">
            Toán 12 gồm 12 câu hỏi
          </span>{' '}
          đã tích hợp sẵn công thức KaTeX và hệ thống chấm điểm chuẩn THPT 2025.
          Tính năng bóc tách tự động file PDF/DOCX sẽ được triển khai ở giai
          đoạn tiếp theo.
        </p>
      </aside>
    </main>
  );
}
