import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Camera,
  Check,
  CreditCard,
  EyeOff,
  Film,
  Focus,
  Hand,
  LayoutGrid,
  ListOrdered,
  Loader2,
  Lock,
  MapPin,
  Maximize2,
  Mic,
  MicOff,
  Minus,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Unlock,
  Video,
  X,
} from 'lucide-react';
import { SurahCatalogItem } from '../data/surahCatalog';
import {
  AuthUserAccount,
  CompletedRecitation,
  CourseConfig,
  PaymentEnrollmentRequest,
  PublishedVideo,
  StudentParticipant,
  StudentTilawatGoal,
  SurahData,
  TajweedRuleType,
  TranslationLang,
  UstadProfile,
} from '../types/classroom';
import {
  buildStudentMonthTrack,
  evaluateStudentPaymentStatus,
  formatReadableDate,
} from '../utils/paymentStatus';
import {
  getVideoAudienceLabel,
  isVideoVisibleToStudent,
} from '../utils/videoAccess';
import { compressAvatarDataUrl } from '../lib/firebase';
import { DailyTilawatGoals } from './DailyTilawatGoals';
import { StudentPaymentPopup } from './StudentPaymentPopup';

interface StudentDashboardProps {
  ustad: UstadProfile;
  students: StudentParticipant[];
  previewStudentId: string;
  currentUser: AuthUserAccount | null;
  queueIds: string[];
  queueLocked: boolean;
  completedList: CompletedRecitation[];
  goalsMap: Record<string, StudentTilawatGoal>;
  publishedVideos: PublishedVideo[];
  courseConfig: CourseConfig;
  selectedSurah: SurahData;
  surahCatalog: SurahCatalogItem[];
  isLoadingSurah?: boolean;
  studentQuranLocked: boolean;
  quranViewMode?: 'whole-surah' | 'single-ayah';
  hideTranslationForMemorization?: boolean;
  activeAyah: number;
  translationLang: TranslationLang;
  tajweedEnabled: boolean;
  fontScale: number;
  onChangePreviewStudent: (studentId: string) => void;
  onJoinOrLeaveQueue: (studentId: string) => void;
  onAdjustGoalCount: (
    studentId: string,
    field: 'memorizedCount' | 'reviewedCount',
    delta: number
  ) => void;
  onLogActiveAyah: (
    studentId: string,
    mode: 'memorized' | 'reviewed',
    ayahNum: number
  ) => void;
  onChangeDailyTarget: (studentId: string, target: number) => void;
  onSelectSurah: (surahId: number) => void;
  onSelectAyah: (ayahNum: number) => void;
  onChangeTranslation: (lang: TranslationLang) => void;
  onToggleTajweed: () => void;
  onChangeFontScale: (delta: number) => void;
  onRenewalSubmitted: (
    studentId: string,
    enrollment: PaymentEnrollmentRequest,
    enrolledImmediately: boolean
  ) => void;
  onUpdateStudentProfile?: (
    studentId: string,
    updates: { fullName: string; location: string; avatarUrl?: string }
  ) => void;
  onOpenAuthModal: () => void;
  onOpenEnrollUpgrade?: () => void;
  onOpenCoursesModal?: () => void;
  onOpenFullscreenUstad?: () => void;
  onOpenLiveClassroom: () => void;
  onOpenSurahInMushaf: (surahId: number) => void;
  onPreviewVideo: (video: PublishedVideo) => void;
}

const RULE_COLOR_MAP: Record<TajweedRuleType, string> = {
  normal: 'text-slate-900 dark:text-amber-50/95',
  ghunnah: 'text-emerald-700 dark:text-emerald-400 font-semibold',
  madd: 'text-red-600 dark:text-rose-400 font-semibold',
  qalqalah: 'text-blue-600 dark:text-sky-400 font-semibold',
};

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  ustad,
  students,
  previewStudentId,
  currentUser,
  queueIds,
  queueLocked,
  completedList,
  goalsMap,
  publishedVideos,
  courseConfig,
  selectedSurah,
  surahCatalog,
  isLoadingSurah = false,
  studentQuranLocked,
  quranViewMode = 'whole-surah',
  hideTranslationForMemorization = false,
  activeAyah,
  translationLang,
  tajweedEnabled,
  fontScale,
  onChangePreviewStudent,
  onJoinOrLeaveQueue,
  onAdjustGoalCount,
  onLogActiveAyah,
  onChangeDailyTarget,
  onSelectSurah,
  onSelectAyah,
  onChangeTranslation,
  onToggleTajweed,
  onChangeFontScale,
  onRenewalSubmitted,
  onUpdateStudentProfile,
  onOpenAuthModal,
  onOpenEnrollUpgrade,
  onOpenCoursesModal,
  onOpenFullscreenUstad,
  onOpenLiveClassroom,
  onOpenSurahInMushaf,
  onPreviewVideo,
}) => {
  const [selectedVideoId, setSelectedVideoId] = useState<string>(
    publishedVideos[0]?.id ?? ''
  );
  const [paymentPopupOpen, setPaymentPopupOpen] = useState<boolean>(false);
  const [dismissedPopupFor, setDismissedPopupFor] = useState<
    Record<string, boolean>
  >({});

  const student =
    students.find((s) => s.id === previewStudentId) ?? students[0];
  const accessTier = student.accessTier ?? 'paid';

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileNameDraft, setProfileNameDraft] = useState(student.fullName);
  const [profileLocationDraft, setProfileLocationDraft] = useState(student.location);
  const [profileAvatarDraft, setProfileAvatarDraft] = useState<string | undefined>(
    student.avatarUrl
  );
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    setProfileNameDraft(student.fullName);
    setProfileLocationDraft(student.location);
    setProfileAvatarDraft(student.avatarUrl);
    setProfileError(null);
  }, [student.id, student.fullName, student.location, student.avatarUrl]);

  const handleStudentPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileError('Please choose an image file (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setProfileError('Image must be 4 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const compact = await compressAvatarDataUrl(reader.result);
        setProfileAvatarDraft(compact || reader.result);
        setProfileError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const paymentSummary = useMemo(
    () =>
      evaluateStudentPaymentStatus(
        student.lastPaymentDate,
        courseConfig.billingCycle,
        courseConfig.requirePaymentToJoin,
        accessTier
      ),
    [
      student.lastPaymentDate,
      courseConfig.billingCycle,
      courseConfig.requirePaymentToJoin,
      accessTier,
    ]
  );

  const monthTrack = useMemo(
    () =>
      buildStudentMonthTrack(
        student.lastPaymentDate,
        student.paidMonths,
        courseConfig.billingCycle,
        accessTier
      ),
    [
      student.lastPaymentDate,
      student.paidMonths,
      courseConfig.billingCycle,
      accessTier,
    ]
  );

  // Automatically trigger payment expiry or early renewal popup when entering or switching to an expired/expiring-soon student
  useEffect(() => {
    const needsAttention =
      paymentSummary.state === 'expired' ||
      paymentSummary.state === 'expiring-soon';
    if (needsAttention && !dismissedPopupFor[student.id]) {
      setPaymentPopupOpen(true);
    } else if (!needsAttention) {
      setPaymentPopupOpen(false);
    }
  }, [student.id, paymentSummary.state, dismissedPopupFor]);

  const surahMeta = useMemo(
    () => surahCatalog.find((s) => s.id === selectedSurah.id),
    [surahCatalog, selectedSurah.id]
  );
  const surahAyahCount =
    selectedSurah.ayahs.length > 0
      ? selectedSurah.ayahs.length
      : surahMeta?.ayahCount ?? 30;

  const clampedStartAyah = Math.min(
    Math.max(1, student.targetAyahStart),
    surahAyahCount
  );
  const clampedEndAyah = Math.min(
    Math.max(clampedStartAyah, student.targetAyahEnd),
    surahAyahCount
  );
  const matchedActiveAyah = Math.min(Math.max(1, activeAyah), surahAyahCount);

  const serialIndex = queueIds.indexOf(student.id);
  const serialNumber = serialIndex >= 0 ? serialIndex + 1 : null;

  const goal = goalsMap[student.id] ?? {
    studentId: student.id,
    dailyTarget: 10,
    memorizedCount: 0,
    reviewedCount: 0,
    loggedAyahNumbers: [],
  };
  const totalLogged = goal.memorizedCount + goal.reviewedCount;
  const progressPct = Math.min(
    100,
    Math.round((totalLogged / Math.max(1, goal.dailyTarget)) * 100)
  );

  const studentCompletions = useMemo(
    () => completedList.filter((item) => item.studentId === student.id),
    [completedList, student.id]
  );

  const accessibleVideos = useMemo(
    () => publishedVideos.filter((v) => isVideoVisibleToStudent(v, student)),
    [publishedVideos, student]
  );

  const lockedVideos = useMemo(
    () => publishedVideos.filter((v) => !isVideoVisibleToStudent(v, student)),
    [publishedVideos, student]
  );

  const featuredVideo =
    accessibleVideos.find((v) => v.id === selectedVideoId) ??
    accessibleVideos[0] ??
    null;

  const displayRegion =
    currentUser &&
    (currentUser.id === student.id ||
      currentUser.fullName === student.fullName)
      ? currentUser.region.label
      : student.location;

  const arabicFontPx = Math.round(25 * fontScale);

  return (
    <div className="w-full max-w-[1520px] mx-auto px-3 sm:px-4 lg:px-6 pt-5 pb-6 flex flex-col gap-5">
      {/* 1. Student Dashboard Hero Profile & Quick Actions */}
      <section className="surface-3d-emerald rounded-2xl p-5 bg-emerald-950 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-950 text-white border border-amber-400/25 shadow-[0_18px_36px_-14px_rgba(6,78,59,0.5)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl overflow-hidden ring-2 ring-amber-400/60 shadow-lg shrink-0 bg-emerald-900">
              {student.avatarUrl ? (
                <img
                  src={student.avatarUrl}
                  alt={student.fullName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xl font-bold text-amber-200">
                  {student.name.charAt(0)}
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-[11px] font-bold uppercase tracking-wider text-amber-200">
                  Student Dashboard
                </span>
                {accessTier === 'free-preview' && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-300/40 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                    Free Preview Access
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs text-emerald-200">
                  <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{displayRegion}</span>
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight mt-1 truncate">
                Assalamu Alaikum, {student.fullName}
              </h1>
              <p className="text-xs text-emerald-100/90 mt-0.5">
                Active Surah: <strong>{selectedSurah.id}. {selectedSurah.name}</strong> ({surahAyahCount} Ayahs) · Assigned Range: Ayah{' '}
                <span className="font-mono-tabular">
                  {clampedStartAyah}–{clampedEndAyah}
                </span>
              </p>
            </div>
          </div>

          {/* Student Switcher & Primary Navigation Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              aria-label="Select student dashboard profile"
              value={student.id}
              onChange={(e) => onChangePreviewStudent(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-amber-400/50"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id} className="text-slate-900">
                  Student: {s.fullName}
                  {s.accessTier === 'free-preview' ? ' (Free Preview)' : ''}
                </option>
              ))}
            </select>

            {onUpdateStudentProfile && (
              <button
                type="button"
                onClick={() => setEditingProfile((prev) => !prev)}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5 text-amber-300" />
                <span>{editingProfile ? 'Close Editor' : 'Edit Profile & Photo'}</span>
              </button>
            )}

            {onOpenCoursesModal && (
              <button
                type="button"
                onClick={onOpenCoursesModal}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-amber-300" />
                <span>All Courses</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenAuthModal}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-amber-300" />
              <span>Region</span>
            </button>

            <button
              type="button"
              onClick={onOpenLiveClassroom}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 text-xs font-bold flex items-center gap-1.5 shadow-md transition-colors"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Enter Live Classroom</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Inline Student Profile Picture & Details Editor */}
        {editingProfile && onUpdateStudentProfile && (
          <div className="mt-4 pt-4 border-t border-white/15 flex flex-col gap-3">
            {profileError && (
              <p className="text-xs text-rose-200 bg-rose-950/70 px-3 py-1.5 rounded-lg border border-rose-400/30">
                {profileError}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-14 h-14 rounded-2xl overflow-hidden ring-2 ring-amber-400/70 bg-emerald-900 shrink-0 flex items-center justify-center text-lg font-bold text-amber-200">
                {profileAvatarDraft ? (
                  <img
                    src={profileAvatarDraft}
                    alt={profileNameDraft}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{student.name.charAt(0)}</span>
                )}
              </div>

              <label className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer shrink-0">
                <Camera className="w-3.5 h-3.5 text-amber-300" />
                <span>Upload Profile Picture</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleStudentPhotoUpload}
                  className="hidden"
                />
              </label>

              <input
                type="text"
                value={profileNameDraft}
                onChange={(e) => setProfileNameDraft(e.target.value)}
                placeholder="Full Name"
                aria-label="Student full name"
                className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-black/25 border border-white/20 text-xs text-white placeholder:text-emerald-200/60"
              />
              <input
                type="text"
                value={profileLocationDraft}
                onChange={(e) => setProfileLocationDraft(e.target.value)}
                placeholder="City, Country"
                aria-label="Student city and country"
                className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-black/25 border border-white/20 text-xs text-white placeholder:text-emerald-200/60"
              />

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStudentProfile(student.id, {
                      fullName: profileNameDraft.trim() || student.fullName,
                      location: profileLocationDraft.trim() || student.location,
                      avatarUrl: profileAvatarDraft,
                    });
                    setEditingProfile(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 text-xs font-bold"
                >
                  Save Profile
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
                  aria-label="Cancel profile editing"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 1B. Tuition, 1-Month Payment Cycle & Monthly Track */}
      <section
        className={`rounded-2xl p-4 border flex flex-col gap-3.5 ${
          paymentSummary.state === 'expired'
            ? 'bg-red-50 dark:bg-rose-950/50 border-red-300 dark:border-rose-500/40 text-red-950 dark:text-rose-100'
            : paymentSummary.state === 'expiring-soon'
            ? 'bg-amber-50 dark:bg-amber-950/45 border-amber-300 dark:border-amber-500/40 text-amber-950 dark:text-amber-100'
            : paymentSummary.state === 'preview'
            ? 'bg-emerald-50/90 dark:bg-emerald-950/60 border-amber-300/80 dark:border-amber-400/35 text-emerald-950 dark:text-emerald-100'
            : 'bg-emerald-50/85 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-400/25 text-emerald-950 dark:text-emerald-100'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                paymentSummary.state === 'expired'
                  ? 'bg-red-600 text-white'
                  : paymentSummary.state === 'expiring-soon'
                  ? 'bg-amber-500 text-emerald-950'
                  : paymentSummary.state === 'preview'
                  ? 'bg-amber-500 text-emerald-950'
                  : 'bg-emerald-800 text-amber-200'
              }`}
            >
              {paymentSummary.state === 'expired' ? (
                <AlertTriangle className="w-4 h-4" />
              ) : paymentSummary.state === 'expiring-soon' ? (
                <CalendarClock className="w-4 h-4" />
              ) : paymentSummary.state === 'preview' ? (
                <Sparkles className="w-4 h-4" />
              ) : (
                <CreditCard className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold">
                  {paymentSummary.state === 'expired'
                    ? 'Monthly Payment Expired (Over 1 Month)'
                    : paymentSummary.state === 'expiring-soon'
                    ? 'Early Renewal Reminder'
                    : paymentSummary.state === 'preview'
                    ? 'Free Preview Account (Unpaid)'
                    : paymentSummary.state === 'lifetime'
                    ? 'Full Course Enrollment Active'
                    : 'Monthly Tuition Active'}
                </span>
                <span className="text-[11px] font-mono-tabular font-semibold opacity-90">
                  · {paymentSummary.label}
                </span>
              </div>
              {paymentSummary.state === 'preview' ? (
                <p className="text-[11px] opacity-90 mt-0.5">
                  You have unlocked <strong>{accessibleVideos.length} selected lesson videos</strong> without paying yet. Enroll for ৳{courseConfig.priceBdt} / ${courseConfig.priceUsd} ({courseConfig.billingCycle}) to unlock all {publishedVideos.length} lessons.
                </p>
              ) : (
                <p className="text-[11px] opacity-85 mt-0.5">
                  Paid on{' '}
                  <strong className="font-mono-tabular">
                    {formatReadableDate(paymentSummary.paidOnIso)}
                  </strong>
                  {courseConfig.billingCycle === 'Monthly' &&
                    courseConfig.requirePaymentToJoin && (
                      <>
                        {' '}
                        · Next due date:{' '}
                        <strong className="font-mono-tabular">
                          {formatReadableDate(paymentSummary.expiresOnIso)}
                        </strong>
                      </>
                    )}{' '}
                  · Course Plan: <strong>{courseConfig.billingCycle}</strong> (৳
                  {courseConfig.priceBdt} / ${courseConfig.priceUsd})
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (paymentSummary.state === 'preview') {
                if (onOpenEnrollUpgrade) {
                  onOpenEnrollUpgrade();
                } else {
                  onOpenAuthModal();
                }
              } else {
                setPaymentPopupOpen(true);
              }
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors ${
              paymentSummary.state === 'expired'
                ? 'bg-red-700 hover:bg-red-800 text-white shadow-sm'
                : paymentSummary.state === 'expiring-soon' ||
                  paymentSummary.state === 'preview'
                ? 'bg-amber-500 hover:bg-amber-400 text-emerald-950 shadow-sm'
                : 'btn-3d-tactile text-emerald-950 dark:text-emerald-100'
            }`}
          >
            {paymentSummary.state === 'expired'
              ? 'Pay Expired Tuition'
              : paymentSummary.state === 'expiring-soon'
              ? 'Pay Early Now'
              : paymentSummary.state === 'preview'
              ? 'Enroll & Pay to Unlock All'
              : 'Renew / View Billing'}
          </button>
        </div>

        {/* Student Monthly Payment Track (6-Month Rolling Ledger) */}
        <div className="pt-3 border-t border-black/10 dark:border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider opacity-80 flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Monthly Payment Track</span>
            </span>
            <span className="text-[11px] opacity-80">
              {monthTrack.filter((m) => m.status === 'paid' || m.status === 'included').length} of {monthTrack.length} months covered
            </span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {monthTrack.map((entry) => {
              const badgeStyles =
                entry.status === 'paid' || entry.status === 'included'
                  ? 'bg-emerald-600/15 dark:bg-emerald-500/20 border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                  : entry.status === 'due'
                  ? 'bg-red-600/15 dark:bg-rose-500/20 border-red-400/50 text-red-900 dark:text-rose-200'
                  : 'bg-white/60 dark:bg-black/20 border-slate-300/60 dark:border-white/15 text-slate-600 dark:text-slate-300';

              return (
                <div
                  key={entry.monthKey}
                  className={`rounded-xl px-2.5 py-2 border flex items-center justify-between gap-1.5 ${badgeStyles}`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold truncate">{entry.fullLabel}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wide opacity-85">
                      {entry.status === 'included'
                        ? 'Included'
                        : entry.status === 'paid'
                        ? 'Paid'
                        : entry.status === 'due'
                        ? 'Due'
                        : 'Upcoming'}
                    </p>
                  </div>
                  {entry.status === 'paid' || entry.status === 'included' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300 shrink-0" />
                  ) : entry.status === 'due' ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-rose-300 shrink-0" />
                  ) : (
                    <CalendarClock className="w-3.5 h-3.5 opacity-60 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Student Key Metrics Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* Serial Turn Status */}
        <div className="surface-3d rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Live Queue Serial
            </span>
            <ListOrdered className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100">
              {serialNumber ? `#${serialNumber}` : 'Not Queued'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {serialNumber === 1
                ? 'Your turn — Reciting Now'
                : serialNumber === 2
                ? 'Up Next — Get ready!'
                : serialNumber
                ? `Est. wait ~${(serialNumber - 1) * 3} min`
                : 'Raise hand to join Tilawat'}
            </p>
          </div>
          <button
            type="button"
            disabled={queueLocked && serialNumber === null}
            onClick={() => onJoinOrLeaveQueue(student.id)}
            className="btn-3d-tactile mt-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-emerald-950 dark:text-emerald-100 flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Hand className="w-3 h-3" />
            <span>
              {serialNumber !== null
                ? 'Leave Queue'
                : queueLocked
                ? 'Queue Locked'
                : 'Join Queue'}
            </span>
          </button>
        </div>

        {/* Daily Progress */}
        <div className="surface-3d rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Today&rsquo;s Progress
            </span>
            <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100">
              {totalLogged} / {goal.dailyTarget}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {goal.memorizedCount} Memorized · {goal.reviewedCount} Reviewed
            </p>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-emerald-950 overflow-hidden">
            <div
              className="h-full bg-emerald-700 dark:bg-emerald-400 rounded-full transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Audio & Recitation Completions */}
        <div className="surface-3d rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Mic &amp; Completions
            </span>
            {student.isMuted ? (
              <MicOff className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            ) : (
              <Mic className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            )}
          </div>
          <div>
            <p className="text-xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100">
              {studentCompletions.length} Turns
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Mic is {student.isMuted ? 'Muted (Wait for turn)' : 'Live in Classroom'}
            </p>
          </div>
          <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
            {accessibleVideos.length} Unlocked
            {lockedVideos.length > 0 ? ` · ${lockedVideos.length} Locked` : ''}
          </span>
        </div>
      </section>

      {/* 3. Main Dashboard 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left (7 cols): Admin-Controlled Student Quran Reader, Video Lesson & Feedback */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* 3A. Admin-Controlled Quran Lesson Panel (Ayah strictly matched with Surah) */}
          <section className="surface-3d rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>
                      {selectedSurah.id}. {selectedSurah.name}
                    </span>
                  </h2>
                  <span className="font-quran text-base font-bold text-amber-700 dark:text-amber-400">
                    {selectedSurah.arabicName}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                      studentQuranLocked
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/35'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-500/35'
                    }`}
                  >
                    {studentQuranLocked ? (
                      <>
                        <Lock className="w-3 h-3" />
                        <span>Synced by Ustad</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3 h-3" />
                        <span>Student Browse Open</span>
                      </>
                    )}
                  </span>
                  {quranViewMode === 'single-ayah' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-amber-500 text-emerald-950">
                      <Focus className="w-3 h-3" />
                      <span>Focus: Ayah #{matchedActiveAyah}</span>
                    </span>
                  )}
                  {hideTranslationForMemorization && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-slate-800 text-amber-200">
                      <EyeOff className="w-3 h-3" />
                      <span>Memorization Test</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {selectedSurah.meaning} · {surahAyahCount} Ayahs · Active Focus:{' '}
                  <strong className="font-mono-tabular text-emerald-900 dark:text-emerald-300">
                    Ayah {matchedActiveAyah} / {surahAyahCount}
                  </strong>{' '}
                  · Your Range:{' '}
                  <strong className="font-mono-tabular">
                    {clampedStartAyah}–{clampedEndAyah}
                  </strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenSurahInMushaf(selectedSurah.id)}
                className="btn-3d-emerald px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Open Full Mushaf</span>
              </button>
            </div>

            {/* Quran Controls Toolbar (Locked or Open per Admin Governance) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-emerald-400/15">
              <div className="flex flex-wrap items-center gap-2">
                {studentQuranLocked ? (
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    Ustad controls Surah &amp; Ayah synchronization in Student View.
                  </span>
                ) : (
                  <>
                    <select
                      aria-label="Select Surah in Student Dashboard"
                      value={selectedSurah.id}
                      onChange={(e) => onSelectSurah(Number(e.target.value))}
                      className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs font-semibold text-emerald-950 dark:text-emerald-100 max-w-[190px]"
                    >
                      {surahCatalog.map((s) => (
                        <option key={s.id} value={s.id} className="dark:bg-[#081511]">
                          {s.id}. {s.name} ({s.ayahCount})
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Select Ayah in Student Dashboard"
                      value={matchedActiveAyah}
                      onChange={(e) => onSelectAyah(Number(e.target.value))}
                      className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs font-semibold font-mono-tabular text-emerald-950 dark:text-emerald-100"
                    >
                      {Array.from({ length: surahAyahCount }, (_, idx) => idx + 1).map(
                        (num) => (
                          <option key={num} value={num} className="dark:bg-[#081511]">
                            Ayah {num}
                          </option>
                        )
                      )}
                    </select>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20">
                  {(
                    [
                      { key: 'en', label: 'EN' },
                      { key: 'bn', label: 'বাংলা' },
                      { key: 'none', label: 'AR' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => onChangeTranslation(item.key)}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                        translationLang === item.key
                          ? 'bg-white dark:bg-emerald-800 text-emerald-950 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onToggleTajweed}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold border ${
                    tajweedEnabled
                      ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-500/40'
                      : 'bg-white dark:bg-[#081511] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-emerald-400/20'
                  }`}
                >
                  Tajweed
                </button>

                <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-emerald-400/20 bg-white dark:bg-[#081511]">
                  <button
                    type="button"
                    onClick={() => onChangeFontScale(-0.1)}
                    disabled={fontScale <= 0.85}
                    aria-label="Decrease Quran text size"
                    className="p-1 text-slate-600 dark:text-slate-300 disabled:opacity-40"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeFontScale(0.1)}
                    disabled={fontScale >= 1.3}
                    aria-label="Increase Quran text size"
                    className="p-1 text-slate-600 dark:text-slate-300 disabled:opacity-40 border-l border-slate-200 dark:border-emerald-400/20"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Verses Stream Matched to Selected Surah */}
            <div className="mushaf-book-container rounded-2xl p-4 sm:p-5">
              {quranViewMode === 'single-ayah' && (
                <div className="mb-3 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-500/40 text-xs font-semibold text-amber-950 dark:text-amber-200">
                  Memorization Help: Ustad is displaying only <strong>Ayah {matchedActiveAyah}</strong> for focused recall.
                </div>
              )}

              {selectedSurah.id !== 1 && selectedSurah.id !== 9 && quranViewMode !== 'single-ayah' && (
                <p
                  dir="rtl"
                  className="font-quran text-center text-xl sm:text-2xl text-emerald-950 dark:text-amber-100 pb-3 mb-3 border-b border-amber-800/15 dark:border-amber-400/20"
                >
                  بِسْمِ اللَّهِ الرَّحْمَـٰنِ الرَّحِيمِ
                </p>
              )}

              {isLoadingSurah ? (
                <div className="py-6 flex items-center justify-center gap-2 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading Surah {selectedSurah.name}...</span>
                </div>
              ) : (
                <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1 thin-scrollbar">
                  {(quranViewMode === 'single-ayah'
                    ? selectedSurah.ayahs.filter((a) => a.number === matchedActiveAyah)
                    : selectedSurah.ayahs
                  ).map((ayah) => {
                    const isFocused = ayah.number === matchedActiveAyah;
                    const isAssigned =
                      ayah.number >= clampedStartAyah &&
                      ayah.number <= clampedEndAyah;

                    return (
                      <div
                        key={ayah.number}
                        onClick={() => {
                          if (!studentQuranLocked) onSelectAyah(ayah.number);
                        }}
                        className={`rounded-xl p-3.5 border transition-all ${
                          !studentQuranLocked ? 'cursor-pointer' : ''
                        } ${
                          isFocused
                            ? 'bg-gradient-to-b from-amber-50/95 to-emerald-50/70 dark:from-amber-950/40 dark:to-emerald-950/60 border-amber-500/60 ring-1 ring-amber-400/40'
                            : isAssigned
                            ? 'bg-emerald-50/50 dark:bg-emerald-950/45 border-emerald-300/60 dark:border-emerald-500/30'
                            : 'bg-white/60 dark:bg-emerald-950/30 border-amber-900/10 dark:border-emerald-400/15'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 text-[11px]">
                            <span className="font-mono-tabular font-bold text-emerald-900 dark:text-emerald-300">
                              {selectedSurah.id}:{ayah.number}
                            </span>
                            {isFocused && (
                              <span className="font-bold text-amber-800 dark:text-amber-300">
                                · Ustad Active Focus
                              </span>
                            )}
                            {isAssigned && (
                              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                · Assigned Ayah
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onLogActiveAyah(student.id, 'reviewed', ayah.number);
                            }}
                            className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 hover:underline"
                          >
                            + Log Reviewed
                          </button>
                        </div>

                        <p
                          dir="rtl"
                          lang="ar"
                          style={{ fontSize: `${arabicFontPx}px`, lineHeight: 2.3 }}
                          className="font-quran text-right text-slate-900 dark:text-amber-50/95"
                        >
                          {ayah.segments.map((seg, idx) => (
                            <span
                              key={idx}
                              className={
                                tajweedEnabled
                                  ? RULE_COLOR_MAP[seg.rule]
                                  : 'text-slate-900 dark:text-amber-50/95'
                              }
                            >
                              {seg.text}
                            </span>
                          ))}{' '}
                          <span className="text-amber-700 dark:text-amber-300 text-lg">
                            ۝{ayah.arabicNumber}
                          </span>
                        </p>

                        {translationLang !== 'none' && (
                          hideTranslationForMemorization ? (
                            <p className="mt-2 pt-2 border-t border-amber-900/10 dark:border-amber-400/15 text-[11px] italic text-amber-800 dark:text-amber-300">
                              Memorization Test Active — Meaning hidden by Ustad
                            </p>
                          ) : (
                            <p className="mt-2 pt-2 border-t border-amber-900/10 dark:border-amber-400/15 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                              {translationLang === 'en'
                                ? ayah.translationEn
                                : ayah.translationBn}
                            </p>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* 3B. Ustad Video Lesson Stage */}
          <section className="surface-3d rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-400/50 shrink-0">
                  <img
                    src={ustad.avatarUrl}
                    alt={ustad.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[center_58%]"
                  />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                    Ustad&rsquo;s Assigned Tilawat Video Lesson
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {ustad.name} ·{' '}
                    {accessTier === 'free-preview'
                      ? `${accessibleVideos.length} Free Preview Video${accessibleVideos.length === 1 ? '' : 's'} Unlocked`
                      : 'Watch & practice before your turn'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-400/25 text-[11px] font-semibold text-emerald-900 dark:text-emerald-200">
                  {accessibleVideos.length} Unlocked · {lockedVideos.length} Locked
                </span>
                {onOpenFullscreenUstad && (
                  <button
                    type="button"
                    onClick={onOpenFullscreenUstad}
                    className="btn-3d-emerald px-2.5 py-1 rounded-lg text-[11px] font-bold text-white flex items-center gap-1"
                    title="Watch Ustad entire screen for full concentration"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>Full Screen</span>
                  </button>
                )}
              </div>
            </div>

            {featuredVideo ? (
              <div className="flex flex-col gap-3">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-emerald-950/15 dark:border-emerald-400/20 shadow-md">
                  <video
                    key={featuredVideo.videoUrl ?? ustad.videoUrl}
                    src={featuredVideo.videoUrl ?? ustad.videoUrl}
                    poster={ustad.avatarUrl}
                    controls
                    playsInline
                    className="w-full h-full object-contain bg-slate-950"
                  />
                </div>

                <div className="rounded-xl p-3.5 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                        {featuredVideo.title}
                      </p>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold uppercase">
                        {getVideoAudienceLabel(featuredVideo, students)}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono-tabular font-semibold text-amber-800 dark:text-amber-300">
                      {featuredVideo.surahName} · {featuredVideo.ayahRange}
                    </span>
                  </div>
                  {featuredVideo.notes && (
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {featuredVideo.notes}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                No lesson videos unlocked for your account yet.
              </p>
            )}

            {/* Unlocked Playlist Picker */}
            {accessibleVideos.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>
                    {accessTier === 'free-preview'
                      ? `Selected Free Preview Lessons (${accessibleVideos.length})`
                      : `Unlocked Lesson Library (${accessibleVideos.length})`}
                  </span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {accessibleVideos.map((vid) => {
                    const isSelected = featuredVideo?.id === vid.id;
                    return (
                      <div
                        key={vid.id}
                        className={`rounded-xl p-3 border transition-all flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-400/50 shadow-xs'
                            : 'bg-white dark:bg-[#091813]/90 border-slate-200 dark:border-emerald-400/15 hover:bg-slate-50 dark:hover:bg-emerald-950/40'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedVideoId(vid.id)}
                          className="min-w-0 text-left flex-1"
                        >
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-bold text-emerald-950 dark:text-emerald-100 truncate">
                              {vid.title}
                            </p>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {vid.surahName} · {vid.ayahRange} · {vid.duration}
                          </p>
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-emerald-100/80 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-semibold">
                            {getVideoAudienceLabel(vid, students)}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onPreviewVideo(vid)}
                          className="w-8 h-8 rounded-lg bg-emerald-900 dark:bg-emerald-800 text-amber-300 flex items-center justify-center shrink-0 hover:bg-emerald-800 dark:hover:bg-emerald-700"
                          title="Open in Theater Modal"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Locked Paid-Course Videos (Shown to Free Preview or Unselected Students) */}
            {lockedVideos.length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-emerald-400/15">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Paid Course Videos ({lockedVideos.length} Locked)</span>
                  </h3>
                  {accessTier === 'free-preview' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenEnrollUpgrade) {
                          onOpenEnrollUpgrade();
                        } else {
                          onOpenAuthModal();
                        }
                      }}
                      className="text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:underline"
                    >
                      Enroll to Unlock All
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {lockedVideos.map((vid) => (
                    <div
                      key={vid.id}
                      className="rounded-xl p-3 border border-dashed border-slate-300 dark:border-emerald-400/20 bg-slate-50/80 dark:bg-[#081511]/70 flex items-center justify-between gap-2 opacity-80"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
                          {vid.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {vid.surahName} · {getVideoAudienceLabel(vid, students)}
                        </p>
                      </div>
                      <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right (5 cols): Student Daily Tilawat Goals */}
        <div className="lg:col-span-5">
          <DailyTilawatGoals
            role="student"
            students={students}
            goalsMap={goalsMap}
            activeStudentId={student.id}
            activeAyah={matchedActiveAyah}
            surahName={selectedSurah.name}
            onAdjustGoalCount={onAdjustGoalCount}
            onLogActiveAyah={onLogActiveAyah}
            onChangeDailyTarget={onChangeDailyTarget}
          />
        </div>
      </div>

      {/* Automatic & Manual 1-Month Expiry / Early Renewal Popup */}
      <StudentPaymentPopup
        open={paymentPopupOpen}
        student={student}
        studentEmail={currentUser?.email}
        regionLabel={displayRegion}
        paymentSummary={paymentSummary}
        courseConfig={courseConfig}
        onClose={() => {
          setPaymentPopupOpen(false);
          setDismissedPopupFor((prev) => ({ ...prev, [student.id]: true }));
        }}
        onRenewalSubmitted={onRenewalSubmitted}
      />
    </div>
  );
};
