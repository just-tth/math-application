import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import {
  ALL_BANK_EXAMS,
  EXAMS_BY_TYPE,
  SAMPLE_FILES_BY_TYPE,
  getMinimalExamTitle,
  getMinimalSetLabel,
} from './data/exams';
import type { PublicUser } from './types/auth';
import type {
  EliminatedOptionsMap,
  Exam,
  ExamDetectionResult,
  ExamPartNumber,
  ExamType,
  ExamViewMode,
  FontScale,
  GradingResult,
  HighlightColor,
  HighlightMap,
  McqOptionKey,
  MultiSelectOptionKey,
  PracticeHistoryMap,
  Question,
  QuestionMarker,
  QuestionMarkerMap,
  TrueFalseStatementKey,
  UploadedFileInfo,
  UserAnswers,
} from './types/exam';
import { detectExamTypeFromFiles } from './utils/examDetector';
import {
  addHighlightSpan,
  removeHighlightSpan,
} from './utils/highlightUtils';
import {
  createEmptyAnswers,
  gradeExam,
  isQuestionAnswered,
  isQuestionComplete,
} from './utils/grading';
import {
  clearPracticeHistory,
  loadPracticeHistory,
  recordPracticeAttempt,
} from './utils/practiceStorage';
import { Header, type AppScreen } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { UploadScreen } from './components/UploadScreen';
import { PracticeHubScreen } from './components/PracticeHubScreen';
import { TeacherAdminScreen } from './components/TeacherAdminScreen';
import { AuthModal } from './components/AuthModal';
import { ExamSidebar } from './components/ExamSidebar';
import { ExamToolbar } from './components/ExamToolbar';
import { ScratchpadPanel } from './components/ScratchpadPanel';
import { ConfirmLeaveModal, SubmitModal } from './components/SubmitModal';
import { ResultSummary } from './components/ResultSummary';
import { CommandPalette } from './components/CommandPalette';
import { ToastStack, type ToastItem } from './components/ToastStack';
import type { HighlightTool } from './components/MathText';
import { McqCard } from './components/questions/McqCard';
import { MultiSelectCard } from './components/questions/MultiSelectCard';
import { TrueFalseCard } from './components/questions/TrueFalseCard';
import { ShortAnswerCard } from './components/questions/ShortAnswerCard';
import { DragDropCard } from './components/questions/DragDropCard';

type Screen = AppScreen;
type ExamOrigin = 'upload' | 'practice';
type ActiveFilter = 'all' | `part:${ExamPartNumber}`;

function getInitialTheme(): 'light' | 'dark' {
  if (typeof document !== 'undefined') {
    return document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light';
  }
  return 'light';
}

function parseRoute(pathname: string): {
  screen: 'home' | 'practice' | 'upload' | 'admin';
  track?: ExamType;
} {
  const normalized = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  if (normalized === '/phong-luyen-thi/tsa') {
    return { screen: 'practice', track: 'tsa' };
  }
  if (normalized === '/phong-luyen-thi/thpt') {
    return { screen: 'practice', track: 'thpt' };
  }
  if (normalized === '/phong-luyen-thi') {
    return { screen: 'practice', track: 'thpt' };
  }
  if (normalized === '/nap-de') {
    return { screen: 'upload' };
  }
  if (normalized === '/quan-ly-lop') {
    return { screen: 'admin' };
  }
  return { screen: 'home' };
}

function pushRoute(path: string) {
  if (typeof window === 'undefined') return;
  if (window.location.pathname !== path) {
    window.history.pushState({}, '', path);
  }
}

function replaceRoute(path: string) {
  if (typeof window === 'undefined') return;
  if (window.location.pathname !== path) {
    window.history.replaceState({}, '', path);
  }
}

function AppContent() {
  const { currentUser, isAuthReady, isAuthenticated, isTeacher, logout } =
    useAuth();

  const initialRoute = useMemo(
    () =>
      parseRoute(typeof window !== 'undefined' ? window.location.pathname : '/'),
    [],
  );

  const practiceScopeId =
    isAuthenticated && currentUser ? `user:${currentUser.id}` : 'guest';

  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [screen, setScreen] = useState<Screen>(initialRoute.screen);
  const [uploadExamType, setUploadExamType] = useState<ExamType>('thpt');
  const [practiceTrack, setPracticeTrack] = useState<ExamType>(
    initialRoute.track ?? 'thpt',
  );
  const [examOrigin, setExamOrigin] = useState<ExamOrigin>('practice');
  const [activeExam, setActiveExam] = useState<Exam>(EXAMS_BY_TYPE.thpt);
  const [practiceHistory, setPracticeHistory] = useState<PracticeHistoryMap>(
    () => loadPracticeHistory(practiceScopeId),
  );

  // Auth modal state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>(
    'login',
  );
  const [authModalPrompt, setAuthModalPrompt] = useState<string | undefined>(
    undefined,
  );

  // Upload screen file states
  const [examFile, setExamFile] = useState<UploadedFileInfo | null>(null);
  const [answerKeyFile, setAnswerKeyFile] = useState<UploadedFileInfo | null>(
    null,
  );
  const [examTextSnippet, setExamTextSnippet] = useState<string | undefined>(
    undefined,
  );
  const [answerKeyTextSnippet, setAnswerKeyTextSnippet] = useState<
    string | undefined
  >(undefined);
  const [detectionResult, setDetectionResult] =
    useState<ExamDetectionResult | null>(null);

  // Current contextual exam & visual identity
  const exam =
    screen === 'exam' || screen === 'review'
      ? activeExam
      : EXAMS_BY_TYPE[screen === 'practice' ? practiceTrack : uploadExamType];
  const currentExamType: ExamType =
    screen === 'exam' || screen === 'review'
      ? activeExam.meta.examType
      : screen === 'practice'
        ? practiceTrack
        : uploadExamType;
  const durationMinutes = exam.meta.durationMinutes;
  const isTsa = currentExamType === 'tsa';

  // Core exam answers & markers
  const [answers, setAnswers] = useState<UserAnswers>(createEmptyAnswers);
  const [markers, setMarkers] = useState<QuestionMarkerMap>({});
  const [eliminatedOptions, setEliminatedOptions] =
    useState<EliminatedOptionsMap>({});
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('all');

  // Exam Toolkit states
  const [highlightMap, setHighlightMap] = useState<HighlightMap>({});
  const [activeHighlightTool, setActiveHighlightTool] =
    useState<HighlightTool>('off');
  const [viewMode, setViewMode] = useState<ExamViewMode>('list');
  const [currentQuestionId, setCurrentQuestionId] = useState<string>(
    activeExam.questions[0]?.id ?? '',
  );
  const [fontScale, setFontScale] = useState<FontScale>('normal');
  const [isScratchpadOpen, setIsScratchpadOpen] = useState<boolean>(false);
  const [scratchpadText, setScratchpadText] = useState<string>('');
  const highlightSeqRef = useRef<number>(1);

  // Timer & Submission state
  const [secondsLeft, setSecondsLeft] = useState<number>(durationMinutes * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [wasAutoSubmitted, setWasAutoSubmitted] = useState<boolean>(false);

  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] =
    useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeqRef = useRef<number>(1);
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(
    null,
  );

  const pushToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'info') => {
      const id = `toast-${toastSeqRef.current++}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const openAuthModal = useCallback(
    (tab: 'login' | 'register' = 'login', prompt?: string) => {
      setAuthModalTab(tab);
      setAuthModalPrompt(prompt);
      setIsAuthModalOpen(true);
    },
    [],
  );

  // Reload per-account practice history whenever account scope changes
  useEffect(() => {
    setPracticeHistory(loadPracticeHistory(practiceScopeId));
  }, [practiceScopeId]);

  // Global Ctrl+K / Cmd+K Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Route guard once auth state is hydrated
  useEffect(() => {
    if (!isAuthReady) return;

    if (screen === 'upload' && !isAuthenticated) {
      replaceRoute('/');
      setScreen('home');
      openAuthModal(
        'login',
        'Vui lòng đăng nhập tài khoản đã duyệt để sử dụng Nạp đề.',
      );
      pushToast('Vui lòng đăng nhập để truy cập Nạp đề.', 'info');
      return;
    }

    if (screen === 'admin' && !isTeacher) {
      if (!isAuthenticated) {
        replaceRoute('/');
        setScreen('home');
        openAuthModal(
          'login',
          'Vui lòng đăng nhập tài khoản giáo viên để quản lý lớp.',
        );
        pushToast('Chỉ giáo viên mới có quyền truy cập Quản lý lớp.', 'info');
      } else {
        replaceRoute(`/phong-luyen-thi/${practiceTrack}`);
        setScreen('practice');
        pushToast(
          'Khu vực Quản lý lớp chỉ dành riêng cho giáo viên.',
          'info',
        );
      }
    }
  }, [
    isAuthReady,
    isAuthenticated,
    isTeacher,
    openAuthModal,
    practiceTrack,
    pushToast,
    screen,
  ]);

  // Browser Back / Forward History API synchronization
  useEffect(() => {
    const handlePopState = () => {
      const next = parseRoute(window.location.pathname);
      setIsSubmitModalOpen(false);
      setIsLeaveModalOpen(false);
      setIsScratchpadOpen(false);

      if (isAuthReady) {
        if (next.screen === 'upload' && !isAuthenticated) {
          replaceRoute('/');
          setScreen('home');
          openAuthModal(
            'login',
            'Vui lòng đăng nhập tài khoản đã duyệt để sử dụng Nạp đề.',
          );
          pushToast('Vui lòng đăng nhập để truy cập Nạp đề.', 'info');
          return;
        }
        if (next.screen === 'admin' && !isTeacher) {
          if (!isAuthenticated) {
            replaceRoute('/');
            setScreen('home');
            openAuthModal(
              'login',
              'Vui lòng đăng nhập tài khoản giáo viên để quản lý lớp.',
            );
            pushToast(
              'Chỉ giáo viên mới có quyền truy cập Quản lý lớp.',
              'info',
            );
          } else {
            replaceRoute(`/phong-luyen-thi/${practiceTrack}`);
            setScreen('practice');
            pushToast(
              'Khu vực Quản lý lớp chỉ dành riêng cho giáo viên.',
              'info',
            );
          }
          return;
        }
      }

      if (next.screen === 'practice') {
        if (next.track) setPracticeTrack(next.track);
        setScreen('practice');
      } else if (next.screen === 'upload') {
        setScreen('upload');
      } else if (next.screen === 'admin') {
        setScreen('admin');
      } else {
        setScreen('home');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [
    isAuthReady,
    isAuthenticated,
    isTeacher,
    openAuthModal,
    practiceTrack,
    pushToast,
  ]);

  // Workspace navigation helpers
  const handleOpenHome = useCallback(() => {
    setIsSubmitModalOpen(false);
    setIsLeaveModalOpen(false);
    setIsScratchpadOpen(false);
    setScreen('home');
    pushRoute('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenUploadWeb = useCallback(() => {
    if (!isAuthenticated) {
      replaceRoute('/');
      setScreen('home');
      openAuthModal(
        'login',
        'Vui lòng đăng nhập tài khoản đã duyệt để sử dụng Nạp đề.',
      );
      pushToast('Vui lòng đăng nhập để truy cập Nạp đề.', 'info');
      return;
    }
    setIsSubmitModalOpen(false);
    setIsLeaveModalOpen(false);
    setIsScratchpadOpen(false);
    setScreen('upload');
    pushRoute('/nap-de');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [isAuthenticated, openAuthModal, pushToast]);

  const handleOpenAdmin = useCallback(() => {
    if (!isTeacher) {
      if (!isAuthenticated) {
        replaceRoute('/');
        setScreen('home');
        openAuthModal(
          'login',
          'Vui lòng đăng nhập tài khoản giáo viên để quản lý lớp.',
        );
        pushToast('Chỉ giáo viên mới có quyền truy cập Quản lý lớp.', 'info');
      } else {
        pushToast(
          'Khu vực Quản lý lớp chỉ dành riêng cho giáo viên.',
          'info',
        );
      }
      return;
    }
    setIsSubmitModalOpen(false);
    setIsLeaveModalOpen(false);
    setIsScratchpadOpen(false);
    setScreen('admin');
    pushRoute('/quan-ly-lop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [isAuthenticated, isTeacher, openAuthModal, pushToast]);

  const handleOpenPracticeHub = useCallback(
    (targetTrack?: ExamType) => {
      const nextTrack = targetTrack ?? practiceTrack;
      setPracticeTrack(nextTrack);
      setIsSubmitModalOpen(false);
      setIsLeaveModalOpen(false);
      setIsScratchpadOpen(false);
      setScreen('practice');
      pushRoute(`/phong-luyen-thi/${nextTrack}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [practiceTrack],
  );

  const handleChangePracticeTrack = useCallback((nextTrack: ExamType) => {
    setPracticeTrack(nextTrack);
    pushRoute(`/phong-luyen-thi/${nextTrack}`);
  }, []);

  const handleSwitchWorkspace = useCallback(
    (target: 'upload' | 'practice', track?: ExamType) => {
      if (target === 'practice') {
        handleOpenPracticeHub(track);
      } else {
        handleOpenUploadWeb();
      }
    },
    [handleOpenPracticeHub, handleOpenUploadWeb],
  );

  const handleAuthSuccess = useCallback(
    (user: PublicUser) => {
      setIsAuthModalOpen(false);
      setAuthModalPrompt(undefined);
      pushToast(`Chào mừng ${user.fullName}!`, 'success');
      const targetTrack = screen === 'practice' ? practiceTrack : 'thpt';
      handleOpenPracticeHub(targetTrack);
    },
    [handleOpenPracticeHub, practiceTrack, pushToast, screen],
  );

  const handleLogout = useCallback(async () => {
    await logout();
    if (screen === 'upload' || screen === 'admin') {
      setScreen('home');
      replaceRoute('/');
    }
    pushToast('Đã đăng xuất khỏi tài khoản.', 'info');
  }, [logout, pushToast, screen]);

  // Persist theme & toggle `.dark` on <html>
  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem('mathexam-theme', next);
      } catch {
        // Ignore storage restrictions in private browsing
      }
      return next;
    });
  }, []);

  // Manual exam type switching on Upload screen
  const handleSelectExamType = useCallback(
    (nextType: ExamType) => {
      setUploadExamType(nextType);
      setDetectionResult(null);
      if (examFile?.isSample || answerKeyFile?.isSample) {
        const samples = SAMPLE_FILES_BY_TYPE[nextType];
        if (examFile?.isSample) setExamFile(samples.examFile);
        if (answerKeyFile?.isSample) setAnswerKeyFile(samples.answerKeyFile);
      }
    },
    [examFile?.isSample, answerKeyFile?.isSample],
  );

  // File selection + automatic THPT/TSA detection
  const runAutoDetection = useCallback(
    (
      nextExamFile: UploadedFileInfo | null,
      nextAnswerKeyFile: UploadedFileInfo | null,
      nextExamText: string | undefined,
      nextAnswerKeyText: string | undefined,
    ) => {
      const result = detectExamTypeFromFiles(nextExamFile, nextAnswerKeyFile, {
        examText: nextExamText,
        answerKeyText: nextAnswerKeyText,
      });
      if (result.detectedType) {
        setUploadExamType(result.detectedType);
        setDetectionResult(result);
        pushToast(
          result.detectedType === 'tsa'
            ? 'Đã nhận diện Phòng luyện TSA'
            : 'Đã nhận diện Phòng luyện THPT',
          'accent',
        );
      } else {
        setDetectionResult(null);
      }
    },
    [pushToast],
  );

  const handleSelectExamFile = useCallback(
    (file: UploadedFileInfo | null, textSnippet?: string) => {
      setExamFile(file);
      const nextSnippet = file ? textSnippet : undefined;
      setExamTextSnippet(nextSnippet);
      runAutoDetection(file, answerKeyFile, nextSnippet, answerKeyTextSnippet);
    },
    [answerKeyFile, answerKeyTextSnippet, runAutoDetection],
  );

  const handleSelectAnswerKeyFile = useCallback(
    (file: UploadedFileInfo | null, textSnippet?: string) => {
      setAnswerKeyFile(file);
      const nextSnippet = file ? textSnippet : undefined;
      setAnswerKeyTextSnippet(nextSnippet);
      runAutoDetection(examFile, file, examTextSnippet, nextSnippet);
    },
    [examFile, examTextSnippet, runAutoDetection],
  );

  const handleFillSampleFiles = useCallback(() => {
    const pair = SAMPLE_FILES_BY_TYPE[uploadExamType];
    setExamFile(pair.examFile);
    setAnswerKeyFile(pair.answerKeyFile);
    setExamTextSnippet(undefined);
    setAnswerKeyTextSnippet(undefined);
    setDetectionResult(null);
  }, [uploadExamType]);

  // Finalize & grade exam (+ save Practice Hub history when launched from Practice Hub)
  const finalizeExam = useCallback(
    (autoSubmitted: boolean) => {
      const totalDuration = activeExam.meta.durationMinutes * 60;
      const spent = autoSubmitted
        ? totalDuration
        : Math.max(0, totalDuration - secondsLeft);
      const result = gradeExam(activeExam, answers);
      setGradingResult(result);
      setElapsedSeconds(spent);
      setWasAutoSubmitted(autoSubmitted);
      setIsSubmitModalOpen(false);
      setIsLeaveModalOpen(false);
      setActiveFilter('all');
      setActiveHighlightTool('off');
      setScreen('review');

      if (examOrigin === 'practice') {
        setPracticeHistory((prev) =>
          recordPracticeAttempt(
            prev,
            {
              examId: activeExam.meta.id,
              examType: activeExam.meta.examType,
              earned: result.totalEarned,
              max: result.totalMax,
              elapsedSeconds: spent,
              answeredCount: result.answeredCount,
              totalQuestions: result.totalQuestions,
              completedAt: new Date().toISOString(),
            },
            practiceScopeId,
          ),
        );
        pushToast(
          `Đã lưu điểm ${result.totalEarned.toFixed(2)}/${result.totalMax.toFixed(2)} vào lịch sử Kho Đề`,
          'success',
        );
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeExam, answers, examOrigin, practiceScopeId, pushToast, secondsLeft],
  );

  // Live countdown timer during exam (locked duration, no pause)
  useEffect(() => {
    if (screen !== 'exam') return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [screen]);

  // Auto-submit when countdown reaches 00:00
  useEffect(() => {
    if (screen === 'exam' && secondsLeft === 0) {
      finalizeExam(true);
    }
  }, [screen, secondsLeft, finalizeExam]);

  // Launch fresh exam session for ANY exam (from Upload or Practice Hub)
  const launchExamSession = useCallback(
    (targetExam: Exam, origin: ExamOrigin) => {
      setActiveExam(targetExam);
      setExamOrigin(origin);
      setAnswers(createEmptyAnswers());
      setMarkers({});
      setEliminatedOptions({});
      setHighlightMap({});
      setActiveHighlightTool('off');
      setScratchpadText('');
      setIsScratchpadOpen(false);
      setActiveFilter('all');
      setViewMode('list');
      setCurrentQuestionId(targetExam.questions[0]?.id ?? '');
      setGradingResult(null);
      setWasAutoSubmitted(false);
      setElapsedSeconds(0);
      setSecondsLeft(targetExam.meta.durationMinutes * 60);
      setIsSubmitModalOpen(false);
      setIsLeaveModalOpen(false);
      setScreen('exam');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const handleStartExamFromUpload = () => {
    if (!isAuthenticated) {
      replaceRoute('/');
      setScreen('home');
      openAuthModal(
        'login',
        'Vui lòng đăng nhập tài khoản đã duyệt để sử dụng Nạp đề.',
      );
      pushToast('Vui lòng đăng nhập để bắt đầu đề từ mục Nạp đề.', 'info');
      return;
    }
    if (!examFile || !answerKeyFile) return;
    // shortcut: File upload metadata & auto-detected examType drive the interactive exam room;
    // full PDF/DOCX question parsing replaces the built-in exam datasets in the next milestone.
    launchExamSession(EXAMS_BY_TYPE[uploadExamType], 'upload');
  };

  const handleQuickStartDemo = () => {
    if (!isAuthenticated) {
      replaceRoute('/');
      setScreen('home');
      openAuthModal(
        'login',
        'Vui lòng đăng nhập tài khoản đã duyệt để sử dụng Nạp đề.',
      );
      pushToast('Vui lòng đăng nhập để bắt đầu đề từ mục Nạp đề.', 'info');
      return;
    }
    const pair = SAMPLE_FILES_BY_TYPE[uploadExamType];
    if (!examFile) setExamFile(pair.examFile);
    if (!answerKeyFile) setAnswerKeyFile(pair.answerKeyFile);
    launchExamSession(EXAMS_BY_TYPE[uploadExamType], 'upload');
  };

  const handleStartPracticeExam = useCallback(
    (selectedExam: Exam) => {
      if (!isAuthenticated && (selectedExam.meta.setNumber ?? 1) !== 1) {
        const setLabel = getMinimalSetLabel(selectedExam);
        openAuthModal(
          'login',
          `Đăng nhập tài khoản đã duyệt để mở ${setLabel}.`,
        );
        pushToast(`Bạn cần đăng nhập để mở ${setLabel}.`, 'info');
        return;
      }
      launchExamSession(selectedExam, 'practice');
    },
    [isAuthenticated, launchExamSession, openAuthModal, pushToast],
  );

  const handleExitToOrigin = useCallback(() => {
    if (examOrigin === 'practice') {
      handleOpenPracticeHub(activeExam.meta.examType);
    } else {
      handleOpenUploadWeb();
    }
  }, [
    activeExam.meta.examType,
    examOrigin,
    handleOpenPracticeHub,
    handleOpenUploadWeb,
  ]);

  const handleRequestBackToOrigin = () => {
    if (screen === 'exam') {
      setIsLeaveModalOpen(true);
    } else {
      handleExitToOrigin();
    }
  };

  const handleConfirmLeave = () => {
    setIsLeaveModalOpen(false);
    handleExitToOrigin();
  };

  const handleClearPracticeHistory = useCallback(() => {
    clearPracticeHistory(practiceScopeId);
    setPracticeHistory({});
    pushToast('Đã xóa lịch sử luyện thi trên trình duyệt.', 'info');
  }, [practiceScopeId, pushToast]);

  // Option strikethrough helper
  const clearOptionElimination = useCallback(
    (questionId: string, optionKey: string) => {
      setEliminatedOptions((prev) => {
        const list = prev[questionId];
        if (!list || !list.includes(optionKey)) return prev;
        return {
          ...prev,
          [questionId]: list.filter((k) => k !== optionKey),
        };
      });
    },
    [],
  );

  const handleToggleEliminate = useCallback(
    (questionId: string, optionKey: string) => {
      setEliminatedOptions((prev) => {
        const list = prev[questionId] ?? [];
        const exists = list.includes(optionKey);
        return {
          ...prev,
          [questionId]: exists
            ? list.filter((k) => k !== optionKey)
            : [...list, optionKey],
        };
      });
    },
    [],
  );

  // Answer handlers
  const handleSelectMcq = useCallback(
    (questionId: string, option: McqOptionKey) => {
      setAnswers((prev) => ({
        ...prev,
        mcq: { ...prev.mcq, [questionId]: option },
      }));
      clearOptionElimination(questionId, option);
    },
    [clearOptionElimination],
  );

  const handleToggleMultiSelect = useCallback(
    (questionId: string, option: MultiSelectOptionKey) => {
      setAnswers((prev) => {
        const current = prev.multiSelect[questionId] ?? [];
        const exists = current.includes(option);
        const nextList = exists
          ? current.filter((item) => item !== option)
          : [...current, option].sort();
        return {
          ...prev,
          multiSelect: {
            ...prev.multiSelect,
            [questionId]: nextList,
          },
        };
      });
      clearOptionElimination(questionId, option);
    },
    [clearOptionElimination],
  );

  const handleSelectTrueFalse = useCallback(
    (
      questionId: string,
      statementKey: TrueFalseStatementKey,
      value: boolean,
    ) => {
      setAnswers((prev) => ({
        ...prev,
        trueFalse: {
          ...prev.trueFalse,
          [questionId]: {
            ...prev.trueFalse[questionId],
            [statementKey]: value,
          },
        },
      }));
    },
    [],
  );

  const handleChangeShortAnswer = useCallback(
    (questionId: string, value: string) => {
      setAnswers((prev) => ({
        ...prev,
        shortAnswer: {
          ...prev.shortAnswer,
          [questionId]: value,
        },
      }));
    },
    [],
  );

  const handleChangeShortAnswerBlank = useCallback(
    (questionId: string, blankId: string, value: string) => {
      setAnswers((prev) => ({
        ...prev,
        shortAnswerBlanks: {
          ...prev.shortAnswerBlanks,
          [questionId]: {
            ...(prev.shortAnswerBlanks[questionId] ?? {}),
            [blankId]: value,
          },
        },
      }));
    },
    [],
  );

  const handlePlaceDragChip = useCallback(
    (questionId: string, slotId: string, chipId: string) => {
      setAnswers((prev) => {
        const currentSlots = { ...(prev.dragDrop[questionId] ?? {}) };
        for (const [existingSlotId, existingChipId] of Object.entries(
          currentSlots,
        )) {
          if (existingChipId === chipId) {
            delete currentSlots[existingSlotId];
          }
        }
        currentSlots[slotId] = chipId;
        return {
          ...prev,
          dragDrop: {
            ...prev.dragDrop,
            [questionId]: currentSlots,
          },
        };
      });
    },
    [],
  );

  const handleRemoveDragChip = useCallback(
    (questionId: string, slotId: string) => {
      setAnswers((prev) => {
        const currentSlots = { ...(prev.dragDrop[questionId] ?? {}) };
        delete currentSlots[slotId];
        return {
          ...prev,
          dragDrop: {
            ...prev.dragDrop,
            [questionId]: currentSlots,
          },
        };
      });
    },
    [],
  );

  const handleResetDragQuestion = useCallback((questionId: string) => {
    setAnswers((prev) => {
      const nextDragDrop = { ...prev.dragDrop };
      delete nextDragDrop[questionId];
      return {
        ...prev,
        dragDrop: nextDragDrop,
      };
    });
  }, []);

  // Dual marker handler ('review' | 'stuck')
  const handleToggleMarker = useCallback(
    (questionId: string, marker: QuestionMarker) => {
      setMarkers((prev) => {
        const next = { ...prev };
        if (next[questionId] === marker) {
          delete next[questionId];
        } else {
          next[questionId] = marker;
        }
        return next;
      });
    },
    [],
  );

  // KaTeX-safe Highlight handlers
  const handleAddHighlight = useCallback(
    (
      targetKey: string,
      start: number,
      end: number,
      color: HighlightColor,
    ) => {
      const id = `hl-${highlightSeqRef.current++}`;
      setHighlightMap((prev) => ({
        ...prev,
        [targetKey]: addHighlightSpan(prev[targetKey] ?? [], {
          id,
          start,
          end,
          color,
        }),
      }));
    },
    [],
  );

  const handleRemoveHighlight = useCallback(
    (targetKey: string, highlightId: string) => {
      setHighlightMap((prev) => {
        const nextSpans = removeHighlightSpan(
          prev[targetKey] ?? [],
          highlightId,
        );
        if (nextSpans.length === 0) {
          const rest = { ...prev };
          delete rest[targetKey];
          return rest;
        }
        return { ...prev, [targetKey]: nextSpans };
      });
    },
    [],
  );

  const handleClearAllHighlights = useCallback(() => {
    setHighlightMap({});
  }, []);

  const totalHighlightCount = useMemo(
    () =>
      Object.values(highlightMap).reduce((sum, list) => sum + list.length, 0),
    [highlightMap],
  );

  // Dynamic filter tabs (only when exam has multiple parts)
  const filterTabs = useMemo(() => {
    if (activeExam.parts.length <= 1) return [];
    const tabs: { key: ActiveFilter; label: string }[] = [
      { key: 'all', label: 'Tất cả' },
    ];
    for (const part of activeExam.parts) {
      tabs.push({
        key: `part:${part.part}`,
        label: `Phần ${part.roman}`,
      });
    }
    return tabs;
  }, [activeExam]);

  const visibleSections = useMemo(() => {
    if (activeFilter.startsWith('part:')) {
      const partNum = Number(activeFilter.slice(5)) as ExamPartNumber;
      return activeExam.parts
        .filter((p) => p.part === partNum)
        .map((partInfo) => ({
          partInfo,
          questions: activeExam.questions.filter(
            (q) => q.part === partInfo.part,
          ),
        }));
    }

    return activeExam.parts.map((partInfo) => ({
      partInfo,
      questions: activeExam.questions.filter((q) => q.part === partInfo.part),
    }));
  }, [activeExam, activeFilter]);

  const filteredQuestions = useMemo(
    () => visibleSections.flatMap((sec) => sec.questions),
    [visibleSections],
  );

  // Active question in Single-Question View
  const activeSingleIndex = useMemo(() => {
    const idx = filteredQuestions.findIndex((q) => q.id === currentQuestionId);
    return idx >= 0 ? idx : 0;
  }, [currentQuestionId, filteredQuestions]);

  const activeSingleQuestion = filteredQuestions[activeSingleIndex] ?? null;

  const handleStepSingleQuestion = useCallback(
    (delta: number) => {
      if (filteredQuestions.length === 0) return;
      const nextIdx = Math.min(
        filteredQuestions.length - 1,
        Math.max(0, activeSingleIndex + delta),
      );
      const nextQ = filteredQuestions[nextIdx];
      if (nextQ) {
        setCurrentQuestionId(nextQ.id);
      }
    },
    [activeSingleIndex, filteredQuestions],
  );

  // Alt + Left/Right keyboard navigation in Single-Question View
  useEffect(() => {
    if ((screen !== 'exam' && screen !== 'review') || viewMode !== 'single') {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepSingleQuestion(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepSingleQuestion(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStepSingleQuestion, screen, viewMode]);

  const handleJumpToQuestion = useCallback(
    (question: Question) => {
      setCurrentQuestionId(question.id);

      if (viewMode === 'single') {
        if (!filteredQuestions.some((q) => q.id === question.id)) {
          setActiveFilter('all');
        }
        const startEl = document.getElementById('exam-questions-start');
        if (startEl) {
          startEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }

      const scrollToTarget = () => {
        const el = document.getElementById(`question-${question.number}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };

      const targetEl = document.getElementById(`question-${question.number}`);
      if (!targetEl) {
        setActiveFilter('all');
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(scrollToTarget);
        });
      } else {
        scrollToTarget();
      }
    },
    [filteredQuestions, viewMode],
  );

  const handleScrollToQuestions = useCallback(() => {
    const el = document.getElementById('exam-questions-start');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleScrollToResult = useCallback(() => {
    const el = document.getElementById('result-summary');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // Derived exam stats for SubmitModal
  const { answeredCount, incompleteCount, reviewCount, stuckCount } =
    useMemo(() => {
      let answered = 0;
      let incomplete = 0;
      let review = 0;
      let stuck = 0;
      for (const q of activeExam.questions) {
        const isAns = isQuestionAnswered(q, answers);
        const isComp = isQuestionComplete(q, answers);
        if (isAns) answered += 1;
        if (isAns && !isComp) incomplete += 1;
        if (markers[q.id] === 'review') review += 1;
        if (markers[q.id] === 'stuck') stuck += 1;
      }
      return {
        answeredCount: answered,
        incompleteCount: incomplete,
        reviewCount: review,
        stuckCount: stuck,
      };
    }, [activeExam.questions, answers, markers]);

  const isReview = screen === 'review';

  const renderQuestionCard = (question: Question) => {
    const marker = markers[question.id];
    const result = gradingResult?.resultsByQuestionId[question.id];
    const sharedHighlightProps = {
      highlightMap,
      activeHighlightTool,
      onAddHighlight: handleAddHighlight,
      onRemoveHighlight: handleRemoveHighlight,
    };

    switch (question.type) {
      case 'mcq':
        return (
          <McqCard
            key={question.id}
            question={question}
            examType={activeExam.meta.examType}
            selectedOption={answers.mcq[question.id]}
            onSelect={handleSelectMcq}
            eliminatedKeys={eliminatedOptions[question.id] ?? []}
            onToggleEliminate={handleToggleEliminate}
            marker={marker}
            onToggleMarker={handleToggleMarker}
            isReview={isReview}
            result={result}
            {...sharedHighlightProps}
          />
        );

      case 'multi_select':
        return (
          <MultiSelectCard
            key={question.id}
            question={question}
            selectedOptions={answers.multiSelect[question.id] ?? []}
            onToggleOption={handleToggleMultiSelect}
            eliminatedKeys={eliminatedOptions[question.id] ?? []}
            onToggleEliminate={handleToggleEliminate}
            marker={marker}
            onToggleMarker={handleToggleMarker}
            isReview={isReview}
            result={result}
            {...sharedHighlightProps}
          />
        );

      case 'true_false':
        return (
          <TrueFalseCard
            key={question.id}
            question={question}
            selections={answers.trueFalse[question.id] ?? {}}
            onSelect={handleSelectTrueFalse}
            scoringMode={activeExam.meta.scoringMode}
            marker={marker}
            onToggleMarker={handleToggleMarker}
            isReview={isReview}
            result={result}
            {...sharedHighlightProps}
          />
        );

      case 'short_answer':
        return (
          <ShortAnswerCard
            key={question.id}
            question={question}
            value={answers.shortAnswer[question.id] ?? ''}
            onChange={handleChangeShortAnswer}
            blankValues={answers.shortAnswerBlanks[question.id]}
            onChangeBlank={handleChangeShortAnswerBlank}
            scoringMode={activeExam.meta.scoringMode}
            marker={marker}
            onToggleMarker={handleToggleMarker}
            isReview={isReview}
            result={result}
            {...sharedHighlightProps}
          />
        );

      case 'drag_drop':
        return (
          <DragDropCard
            key={question.id}
            question={question}
            placements={answers.dragDrop[question.id] ?? {}}
            onPlaceChip={handlePlaceDragChip}
            onRemoveChip={handleRemoveDragChip}
            onResetQuestion={handleResetDragQuestion}
            scoringMode={activeExam.meta.scoringMode}
            marker={marker}
            onToggleMarker={handleToggleMarker}
            isReview={isReview}
            result={result}
            {...sharedHighlightProps}
          />
        );
    }
  };

  const userRoleLabel = currentUser
    ? currentUser.role === 'teacher'
      ? 'Giáo viên'
      : currentUser.className.toLowerCase().startsWith('lớp')
        ? currentUser.className
        : `Lớp ${currentUser.className}`
    : undefined;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        screen={screen}
        examOrigin={examOrigin}
        examType={currentExamType}
        examTitle={getMinimalExamTitle(exam)}
        isAuthenticated={isAuthenticated}
        isTeacher={isTeacher}
        userName={currentUser?.fullName}
        userRoleLabel={userRoleLabel}
        onOpenHome={handleOpenHome}
        onOpenPractice={() => handleOpenPracticeHub()}
        onOpenUpload={handleOpenUploadWeb}
        onOpenAdmin={handleOpenAdmin}
        onOpenAuth={() => openAuthModal('login')}
        onLogout={() => void handleLogout()}
        onRequestBackToOrigin={handleRequestBackToOrigin}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {(screen === 'upload' && (!isAuthReady || !isAuthenticated)) ||
      (screen === 'admin' && (!isAuthReady || !isTeacher)) ? (
        <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-4">
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-600 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            Đang kiểm tra phiên đăng nhập...
          </div>
        </main>
      ) : screen === 'home' ? (
        <HomeScreen
          onTryDemo={() => handleOpenPracticeHub('thpt')}
          onOpenPractice={(track) => handleOpenPracticeHub(track)}
          onOpenAuth={(tab) => openAuthModal(tab ?? 'login')}
          onOpenAdmin={handleOpenAdmin}
        />
      ) : screen === 'admin' && isTeacher ? (
        <TeacherAdminScreen
          onShowToast={(title, detail) =>
            pushToast(detail ? `${title}: ${detail}` : title, 'info')
          }
          onBackToPractice={() => handleOpenPracticeHub()}
        />
      ) : screen === 'upload' && isAuthenticated ? (
        <UploadScreen
          examType={uploadExamType}
          examFile={examFile}
          answerKeyFile={answerKeyFile}
          detectionResult={detectionResult}
          onSelectExamType={handleSelectExamType}
          onSelectExamFile={handleSelectExamFile}
          onSelectAnswerKeyFile={handleSelectAnswerKeyFile}
          onDismissDetection={() => setDetectionResult(null)}
          onFillSampleFiles={handleFillSampleFiles}
          onStartExam={handleStartExamFromUpload}
          onQuickStartDemo={handleQuickStartDemo}
        />
      ) : screen === 'practice' ? (
        <PracticeHubScreen
          activeTrack={practiceTrack}
          onChangeTrack={handleChangePracticeTrack}
          history={practiceHistory}
          hasFullAccess={isAuthenticated}
          onStartExam={handleStartPracticeExam}
          onRequestAuth={(reason) => openAuthModal('login', reason)}
          onClearHistory={handleClearPracticeHistory}
        />
      ) : (
        <main className="mx-auto max-w-7xl px-4 pt-5 pb-28 sm:px-6 lg:pb-14">
          {/* Minimal Exam Title Strip */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
              {getMinimalExamTitle(activeExam)}
            </h1>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isReview
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : isTsa
                    ? 'bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-600/20 dark:bg-teal-950/60 dark:text-teal-300'
                    : 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-950/60 dark:text-blue-300'
              }`}
            >
              {isReview ? 'Xem lại' : 'Đang làm bài'}
            </span>
          </div>

          {/* 2-column Exam Layout */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_316px] lg:items-start">
            {/* Left Main Column */}
            <div className="min-w-0 space-y-5">
              {/* Result Summary (Screen 3) */}
              {isReview && gradingResult && (
                <ResultSummary
                  examType={activeExam.meta.examType}
                  examOrigin={examOrigin}
                  result={gradingResult}
                  elapsedSeconds={elapsedSeconds}
                  wasAutoSubmitted={wasAutoSubmitted}
                  onViewDetails={handleScrollToQuestions}
                  onRetryExam={() => launchExamSession(activeExam, examOrigin)}
                  onExitExam={handleExitToOrigin}
                />
              )}

              {/* Exam Toolkit Utility Bar */}
              <ExamToolbar
                examType={activeExam.meta.examType}
                activeHighlightTool={activeHighlightTool}
                onChangeHighlightTool={setActiveHighlightTool}
                totalHighlightCount={totalHighlightCount}
                onClearAllHighlights={handleClearAllHighlights}
                viewMode={viewMode}
                onChangeViewMode={(nextMode) => {
                  setViewMode(nextMode);
                  if (
                    nextMode === 'single' &&
                    !filteredQuestions.some((q) => q.id === currentQuestionId)
                  ) {
                    setCurrentQuestionId(filteredQuestions[0]?.id ?? '');
                  }
                }}
                fontScale={fontScale}
                onChangeFontScale={setFontScale}
                isScratchpadOpen={isScratchpadOpen}
                hasScratchpadNotes={scratchpadText.trim().length > 0}
                onToggleScratchpad={() =>
                  setIsScratchpadOpen((prev) => !prev)
                }
                isReview={isReview}
              />

              {/* Quick Part Filter Bar (only for multi-part exams) */}
              {filterTabs.length > 0 ? (
                <nav
                  id="exam-questions-start"
                  aria-label="Lọc theo phần thi"
                  className="scroll-mt-24 flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                >
                  {filterTabs.map((tab) => {
                    const isActive = activeFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActiveFilter(tab.key)}
                        className={`min-h-9 cursor-pointer rounded-xl px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 sm:text-sm ${
                          isActive
                            ? isTsa
                              ? 'bg-teal-700 text-white shadow-xs focus-visible:ring-teal-600 dark:bg-teal-600'
                              : 'bg-blue-700 text-white shadow-xs focus-visible:ring-blue-600 dark:bg-blue-600'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-blue-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </nav>
              ) : (
                <div id="exam-questions-start" className="scroll-mt-24" />
              )}

              {/* Questions Workspace with Font Scale */}
              <div className={`exam-scale-${fontScale}`}>
                {viewMode === 'single' && activeSingleQuestion ? (
                  <div className="space-y-4">
                    {/* Single Question Top Progress Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-100/80 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/80">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        Chế độ từng câu · Câu{' '}
                        <span className="font-mono font-bold">
                          {activeSingleIndex + 1}/{filteredQuestions.length}
                        </span>
                      </span>
                      <span className="hidden font-mono text-[11px] text-slate-500 sm:inline dark:text-slate-400">
                        Phím tắt: Alt + ← / →
                      </span>
                    </div>

                    {renderQuestionCard(activeSingleQuestion)}

                    {/* Prev / Next Navigation Bar */}
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                      <button
                        type="button"
                        disabled={activeSingleIndex <= 0}
                        onClick={() => handleStepSingleQuestion(-1)}
                        className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          activeSingleIndex <= 0
                            ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-600'
                            : 'cursor-pointer border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                        }`}
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        Câu trước
                      </button>

                      <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                        Câu {activeSingleQuestion.number} (
                        {activeSingleIndex + 1}/{filteredQuestions.length})
                      </span>

                      <button
                        type="button"
                        disabled={
                          activeSingleIndex >= filteredQuestions.length - 1
                        }
                        onClick={() => handleStepSingleQuestion(1)}
                        className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                          activeSingleIndex >= filteredQuestions.length - 1
                            ? 'cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
                            : isTsa
                              ? 'cursor-pointer bg-teal-700 text-white hover:bg-teal-800 focus-visible:ring-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500'
                              : 'cursor-pointer bg-blue-700 text-white hover:bg-blue-800 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500'
                        }`}
                      >
                        Câu tiếp theo
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {visibleSections.map(({ partInfo, questions }) => (
                      <section
                        key={partInfo.part}
                        aria-labelledby={
                          activeExam.parts.length > 1
                            ? `part-heading-${partInfo.part}`
                            : undefined
                        }
                        className="space-y-4"
                      >
                        {activeExam.parts.length > 1 && (
                          <h2
                            id={`part-heading-${partInfo.part}`}
                            className="text-sm font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400"
                          >
                            Phần {partInfo.roman}
                          </h2>
                        )}

                        {/* Questions */}
                        <div className="space-y-4">
                          {questions.map(renderQuestionCard)}
                        </div>
                      </section>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Sticky Sidebar (Desktop) + Mobile Bottom Bar & Drawer */}
            <ExamSidebar
              exam={activeExam}
              examType={activeExam.meta.examType}
              examOrigin={examOrigin}
              answers={answers}
              markers={markers}
              viewMode={viewMode}
              activeQuestionId={activeSingleQuestion?.id ?? null}
              secondsLeft={secondsLeft}
              elapsedSeconds={elapsedSeconds}
              isReview={isReview}
              gradingResult={gradingResult}
              onJumpToQuestion={handleJumpToQuestion}
              onOpenSubmitModal={() => setIsSubmitModalOpen(true)}
              onRetryExam={() => launchExamSession(activeExam, examOrigin)}
              onBackToUpload={handleExitToOrigin}
              onScrollToResult={handleScrollToResult}
            />
          </div>

          {/* Floating Scratchpad Panel */}
          <ScratchpadPanel
            isOpen={isScratchpadOpen}
            value={scratchpadText}
            onChange={setScratchpadText}
            onClose={() => setIsScratchpadOpen(false)}
            isReview={isReview}
            examType={activeExam.meta.examType}
          />
        </main>
      )}

      {/* Modals */}
      <SubmitModal
        isOpen={isSubmitModalOpen}
        examType={activeExam.meta.examType}
        answeredCount={answeredCount}
        incompleteCount={incompleteCount}
        totalQuestions={activeExam.questions.length}
        reviewCount={reviewCount}
        stuckCount={stuckCount}
        onClose={() => setIsSubmitModalOpen(false)}
        onConfirmSubmit={() => finalizeExam(false)}
      />

      <ConfirmLeaveModal
        isOpen={isLeaveModalOpen}
        examOrigin={examOrigin}
        onClose={() => setIsLeaveModalOpen(false)}
        onConfirmLeave={handleConfirmLeave}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        theme={theme}
        screen={screen}
        activeExam={activeExam}
        allBankExams={ALL_BANK_EXAMS}
        isAuthenticated={isAuthenticated}
        isTeacher={isTeacher}
        onOpenAuth={(reason) => openAuthModal('login', reason)}
        onNavigateHome={handleOpenHome}
        onNavigateAdmin={handleOpenAdmin}
        onSwitchWorkspace={handleSwitchWorkspace}
        onLaunchBankExam={handleStartPracticeExam}
        onJumpToQuestion={(num) => {
          const found = activeExam.questions.find((q) => q.number === num);
          if (found) handleJumpToQuestion(found);
        }}
        onToggleTheme={handleToggleTheme}
        onToggleScratchpad={() => setIsScratchpadOpen((prev) => !prev)}
      />

      <AuthModal
        open={isAuthModalOpen}
        initialTab={authModalTab}
        promptMessage={authModalPrompt}
        onClose={() => {
          setIsAuthModalOpen(false);
          setAuthModalPrompt(undefined);
        }}
        onAuthSuccess={handleAuthSuccess}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
