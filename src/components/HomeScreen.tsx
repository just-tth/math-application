import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  GraduationCap,
  Lock,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { EXAM_BANKS_BY_TYPE, getMinimalSetLabel } from '../data/exams';
import { TEACHER_PROFILE } from '../data/teacherProfile';
import type { ExamType } from '../types/exam';

export interface HomeScreenProps {
  onTryDemo: () => void;
  onOpenPractice: (track?: ExamType) => void;
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onOpenAdmin?: () => void;
}

export function HomeScreen({
  onTryDemo,
  onOpenPractice,
  onOpenAuth,
  onOpenAdmin,
}: HomeScreenProps) {
  const { currentUser, isAuthenticated, isTeacher } = useAuth();
  const profile = TEACHER_PROFILE;

  const thptCount = EXAM_BANKS_BY_TYPE.thpt.length;
  const tsaCount = EXAM_BANKS_BY_TYPE.tsa.length;
  const totalCount = thptCount + tsaCount;

  const roomPreviews: ReadonlyArray<{
    track: ExamType;
    title: string;
    subtitle: string;
    count: number;
    exams: typeof EXAM_BANKS_BY_TYPE.thpt;
  }> = [
    {
      track: 'thpt',
      title: 'Phòng luyện THPT',
      subtitle: 'Luyện đề chuẩn cấu trúc Toán THPT',
      count: thptCount,
      exams: EXAM_BANKS_BY_TYPE.thpt,
    },
    {
      track: 'tsa',
      title: 'Phòng luyện TSA',
      subtitle: 'Rèn luyện Tư duy Toán học',
      count: tsaCount,
      exams: EXAM_BANKS_BY_TYPE.tsa,
    },
  ];

  return (
    <main className="pb-12">
      {/* Hero Section */}
      <section
        aria-label="Giới thiệu phòng luyện thi"
        className="academic-hero-grid border-b border-slate-200/80 bg-slate-50/70 dark:border-slate-800/80 dark:bg-slate-950"
      >
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left: Platform Intro & Primary Actions */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-700 shadow-2xs dark:border-blue-900/80 dark:bg-slate-900 dark:text-blue-300">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Không gian luyện đề Toán trực tuyến</span>
              </div>

              <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl dark:text-white">
                Phòng luyện thi Toán cùng {profile.fullName}
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
                {profile.platformPurpose}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                {profile.studentAudienceNote}
              </p>

              {/* Action Bar */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onTryDemo}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:bg-blue-600 dark:hover:bg-blue-500 dark:focus-visible:ring-offset-slate-950"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Làm thử Demo</span>
                </button>

                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => onOpenPractice('thpt')}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    <span>Vào Phòng luyện</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>Đăng nhập / Đăng ký</span>
                  </button>
                )}

                {isTeacher && onOpenAdmin && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-teal-300 bg-teal-50/80 px-4 py-2.5 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300 dark:hover:bg-teal-900/60"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Quản lý lớp</span>
                  </button>
                )}
              </div>

              {/* Status Banner for Signed-in vs Guest */}
              {isAuthenticated && currentUser ? (
                <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Đã đăng nhập: <strong>{currentUser.fullName}</strong> (
                    {currentUser.className}) — Toàn bộ {totalCount} đề đã được mở khóa.
                  </span>
                </div>
              ) : (
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    Mở sẵn Đề số 01 (Demo) cho khách
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Lock
                      className="h-3.5 w-3.5 text-slate-400"
                      aria-hidden="true"
                    />
                    Mở toàn bộ {totalCount} đề sau khi được thầy duyệt
                  </span>
                </div>
              )}
            </div>

            {/* Right: Teacher Bio Card (strictly zero achievements/awards) */}
            <aside
              aria-label="Thông tin giáo viên"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-base font-bold text-white shadow-2xs dark:bg-blue-600">
                  {profile.fullName
                    .split(' ')
                    .slice(-1)[0]
                    ?.charAt(0)
                    .toUpperCase() || 'G'}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-wider text-blue-700 uppercase dark:text-blue-400">
                    Giáo viên phụ trách
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                    {profile.fullName}
                  </h2>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {profile.roleTitle}
                  </p>
                </div>
              </div>

              <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-xs sm:text-sm dark:border-slate-800">
                <div className="flex items-start gap-2.5">
                  <GraduationCap
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="sr-only">Trường THPT</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">
                      {profile.highSchool}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <BookOpen
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="sr-only">Đào tạo đại học và chuyên ngành</dt>
                    <dd className="text-slate-700 dark:text-slate-300">
                      <span className="font-medium">{profile.university}</span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">
                        {profile.major}
                      </span>
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {profile.teachingSubjects.map((subject) => (
                  <span
                    key={subject}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {subject}
                  </span>
                ))}
              </div>

              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  Thông tin liên hệ
                </p>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <span className="font-mono">{profile.contact.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <span>{profile.contact.email}</span>
                </div>
                {profile.contact.zalo && (
                  <div className="flex items-center gap-2">
                    <MessageCircle
                      className="h-3.5 w-3.5 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <span>Zalo: {profile.contact.zalo}</span>
                  </div>
                )}
                {profile.contact.location && (
                  <div className="flex items-center gap-2">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <span>{profile.contact.location}</span>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Practice Rooms Preview */}
      <section
        aria-label="Các phòng luyện thi"
        className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 sm:pt-10"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
              Hệ thống phòng luyện
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
              {isAuthenticated
                ? `Tất cả ${totalCount} đề thuộc hai phòng luyện đã sẵn sàng cho bạn.`
                : 'Khách có thể làm thử Đề số 01 ở mỗi phòng luyện; các đề còn lại mở khóa sau khi tài khoản được duyệt.'}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {roomPreviews.map((room) => {
            const isTsa = room.track === 'tsa';
            const Icon = isTsa ? Cpu : GraduationCap;
            return (
              <article
                key={room.track}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isTsa
                            ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-400'
                            : 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {room.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {room.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {room.count} đề
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-4 gap-1.5">
                    {room.exams.map((exam) => {
                      const setNum = exam.meta.setNumber ?? 1;
                      const unlocked = isAuthenticated || setNum === 1;
                      return (
                        <span
                          key={exam.meta.id}
                          className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium ${
                            unlocked
                              ? isTsa
                                ? 'border-teal-200 bg-teal-50/70 text-teal-800 dark:border-teal-900/70 dark:bg-teal-950/40 dark:text-teal-300'
                                : 'border-blue-200 bg-blue-50/70 text-blue-800 dark:border-blue-900/70 dark:bg-blue-950/40 dark:text-blue-300'
                              : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-500'
                          }`}
                        >
                          {!unlocked && (
                            <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>{getMinimalSetLabel(exam)}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {isAuthenticated
                      ? 'Mở khóa toàn bộ đề'
                      : 'Đề số 01 miễn phí cho khách'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenPractice(room.track)}
                    className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                      isTsa
                        ? 'bg-teal-700 hover:bg-teal-800 focus-visible:ring-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500'
                        : 'bg-blue-700 hover:bg-blue-800 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500'
                    }`}
                  >
                    <span>Mở {room.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
