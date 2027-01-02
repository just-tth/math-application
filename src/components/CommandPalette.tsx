import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  CornerDownLeft,
  Cpu,
  GraduationCap,
  Hash,
  Home,
  Library,
  Lock,
  Moon,
  NotebookPen,
  Search,
  ShieldCheck,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { getMinimalExamTitle, getMinimalSetLabel } from '../data/exams';
import type { Exam, ExamType } from '../types/exam';
import type { AppScreen } from './Header';

interface CommandItem {
  id: string;
  group: 'Điều hướng' | 'Phòng luyện THPT' | 'Phòng luyện TSA' | 'Câu hỏi hiện tại' | 'Công cụ';
  title: string;
  subtitle?: string;
  keywords: string;
  icon: ReactNode;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'light' | 'dark';
  screen: AppScreen;
  activeExam: Exam;
  allBankExams: Exam[];
  isAuthenticated: boolean;
  isTeacher: boolean;
  onOpenAuth: (reason?: string) => void;
  onNavigateHome: () => void;
  onNavigateAdmin: () => void;
  onSwitchWorkspace: (target: 'upload' | 'practice', track?: ExamType) => void;
  onLaunchBankExam: (exam: Exam) => void;
  onJumpToQuestion: (questionNumber: number) => void;
  onToggleTheme: () => void;
  onToggleScratchpad: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  theme,
  screen,
  activeExam,
  allBankExams,
  isAuthenticated,
  isTeacher,
  onOpenAuth,
  onNavigateHome,
  onNavigateAdmin,
  onSwitchWorkspace,
  onLaunchBankExam,
  onJumpToQuestion,
  onToggleTheme,
  onToggleScratchpad,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isInExam = screen === 'exam' || screen === 'review';

  const items = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [];

    if (isInExam) {
      for (const q of activeExam.questions) {
        list.push({
          id: `jump-${q.id}`,
          group: 'Câu hỏi hiện tại',
          title: `Câu ${q.number}`,
          keywords: `cau ${q.number} câu ${q.number} q${q.number}`,
          icon: <Hash className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />,
          onSelect: () => onJumpToQuestion(q.number),
        });
      }
      list.push({
        id: 'tool-scratchpad',
        group: 'Công cụ',
        title: 'Giấy nháp',
        keywords: 'nhap scratchpad ghi chu giay nhap',
        icon: <NotebookPen className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />,
        onSelect: onToggleScratchpad,
      });
    }

    list.push(
      {
        id: 'nav-home',
        group: 'Điều hướng',
        title: 'Trang chủ',
        keywords: 'trang chu home gioi thieu giao vien',
        icon: <Home className="h-4 w-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />,
        onSelect: onNavigateHome,
      },
      {
        id: 'nav-practice-thpt',
        group: 'Điều hướng',
        title: 'Phòng luyện THPT',
        keywords: 'phong luyen thi thpt',
        icon: <GraduationCap className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />,
        onSelect: () => onSwitchWorkspace('practice', 'thpt'),
      },
      {
        id: 'nav-practice-tsa',
        group: 'Điều hướng',
        title: 'Phòng luyện TSA',
        keywords: 'phong luyen thi tsa',
        icon: <Cpu className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />,
        onSelect: () => onSwitchWorkspace('practice', 'tsa'),
      },
    );

    if (isTeacher) {
      list.push({
        id: 'nav-admin',
        group: 'Điều hướng',
        title: 'Quản lý lớp',
        keywords: 'quan ly lop duyet tai khoan ma moi admin giao vien',
        icon: <ShieldCheck className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />,
        onSelect: onNavigateAdmin,
      });
    }

    if (isAuthenticated) {
      list.push({
        id: 'nav-upload',
        group: 'Điều hướng',
        title: 'Nạp đề từ file',
        keywords: 'nap de upload file',
        icon: <Upload className="h-4 w-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />,
        onSelect: () => onSwitchWorkspace('upload'),
      });
    }

    list.push({
      id: 'tool-theme',
      group: 'Công cụ',
      title: theme === 'dark' ? 'Giao diện Sáng' : 'Giao diện Tối',
      keywords: 'theme sang toi dark light mode giao dien',
      icon:
        theme === 'dark' ? (
          <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 text-slate-600" aria-hidden="true" />
        ),
      onSelect: onToggleTheme,
    });

    for (const exam of allBankExams) {
      const isTsa = exam.meta.examType === 'tsa';
      const setLabel = getMinimalSetLabel(exam);
      const minimalTitle = getMinimalExamTitle(exam);
      const setNum = exam.meta.setNumber ?? 1;
      const isLocked = !isAuthenticated && setNum !== 1;
      list.push({
        id: `exam-${exam.meta.id}`,
        group: isTsa ? 'Phòng luyện TSA' : 'Phòng luyện THPT',
        title: minimalTitle,
        subtitle: isLocked ? 'Đã khóa · Đăng nhập để mở' : undefined,
        keywords: `${minimalTitle} ${setLabel} ${exam.meta.examType} de ${setNum} đề ${setNum}`,
        icon: isLocked ? (
          <Lock className="h-4 w-4 text-slate-400" aria-hidden="true" />
        ) : isTsa ? (
          <Library className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
        ) : (
          <Library className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        ),
        onSelect: () => {
          if (isLocked) {
            onOpenAuth(
              `Đăng nhập tài khoản đã duyệt để mở ${setLabel}.`,
            );
            return;
          }
          onLaunchBankExam(exam);
        },
      });
    }

    return list;
  }, [
    activeExam,
    allBankExams,
    isAuthenticated,
    isInExam,
    isTeacher,
    onJumpToQuestion,
    onLaunchBankExam,
    onNavigateAdmin,
    onNavigateHome,
    onOpenAuth,
    onSwitchWorkspace,
    onToggleScratchpad,
    onToggleTheme,
    theme,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Keep default list scannable (hide individual question jumps until user types)
      return items.filter((item) => item.group !== 'Câu hỏi hiện tại');
    }
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle?.toLowerCase().includes(q) ?? false) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length > 0 ? (prev + 1) % filtered.length : 0,
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].onSelect();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, filtered, isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tìm nhanh lệnh, bộ đề và câu hỏi"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700/90 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4.5 w-4.5 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isInExam
                ? 'Tìm câu hỏi, đề thi, giấy nháp...'
                : 'Tìm đề số mấy hoặc chuyển phòng...'
            }
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng lệnh nhanh"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto p-2 sidebar-scroll">
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Không tìm thấy lệnh hoặc bộ đề khớp với &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <ul role="listbox" className="space-y-1">
              {filtered.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        item.onSelect();
                        onClose();
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950">
                          {item.icon}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{item.title}</p>
                          {item.subtitle && (
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md bg-slate-200/70 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                        {item.group}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer keyboard hints */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/80 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
          <span className="flex items-center gap-2">
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-900">
              ↑↓
            </kbd>
            Chọn
            <kbd className="inline-flex items-center gap-0.5 rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-900">
              <CornerDownLeft className="h-2.5 w-2.5" aria-hidden="true" />
              Enter
            </kbd>
            Mở
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-900">
              Esc
            </kbd>
            Đóng
          </span>
        </div>
      </div>
    </div>
  );
}
