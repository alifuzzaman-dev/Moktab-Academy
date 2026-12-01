import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CreditCard,
  Disc,
  Eye,
  Film,
  Globe2,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  Mic,
  MicOff,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Unlock,
  Upload,
  UserPlus,
  Users,
  Video,
  VideoOff,
  XCircle,
} from 'lucide-react';
import {
  STUDENT_DIRECTORY_CANDIDATES,
  StudentDirectoryCandidate,
} from '../data/classroomData';
import { SURAH_CATALOG } from '../data/quranData';
import {
  AuthUserAccount,
  ClassroomSettings,
  CompletedRecitation,
  CourseConfig,
  PaymentEnrollmentRequest,
  PaymentMethod,
  PublishedVideo,
  StudentParticipant,
  StudentTilawatGoal,
  SurahData,
  UstadProfile,
} from '../types/classroom';
import {
  addDaysIso,
  buildStudentMonthTrack,
  evaluateStudentPaymentStatus,
  getTodayIso,
} from '../utils/paymentStatus';
import { getVideoAudienceLabel } from '../utils/videoAccess';
import { StudentProgressChart } from './StudentProgressChart';
import { WorldCoverageMap } from './WorldCoverageMap';

type AdminSectionTab = 'live' | 'progress' | 'billing' | 'videos';

interface AdminDashboardProps {
  ustad: UstadProfile;
  students: StudentParticipant[];
  registeredAccounts: AuthUserAccount[];
  queueIds: string[];
  completedList: CompletedRecitation[];
  videos: PublishedVideo[];
  settings: ClassroomSettings;
  goalsMap: Record<string, StudentTilawatGoal>;
  liveStampCounts: {
    mashallah: number;
    madd: number;
    ghunnah: number;
    repeat: number;
  };
  courseConfig: CourseConfig;
  paymentRequests: PaymentEnrollmentRequest[];
  isRecording: boolean;
  selectedSurah: SurahData;
  activeAyah: number;
  onUpdateUstadProfile: (partial: Partial<UstadProfile>) => void;
  onToggleRecording: () => void;
  onSelectSurah: (surahId: number) => void;
  onSelectAyah: (ayahNum: number) => void;
  onPublishVideo: (video: Omit<PublishedVideo, 'id' | 'publishedAt'>) => void;
  onToggleVideoStatus: (videoId: string) => void;
  onDeleteVideo: (videoId: string) => void;
  onPreviewVideo: (video: PublishedVideo) => void;
  onUpdateSettings: (partial: Partial<ClassroomSettings>) => void;
  onSaveCourseConfig: (config: CourseConfig) => Promise<boolean>;
  onApprovePayment: (paymentId: string) => Promise<void>;
  onRejectPayment: (paymentId: string) => Promise<void>;
  onToggleStudentMic: (studentId: string) => void;
  onToggleStudentCam: (studentId: string) => void;
  onPromoteStudent: (studentId: string) => void;
  onToggleStudentInQueue: (studentId: string) => void;
  onUpdateStudentAyahRange: (studentId: string, start: number, end: number) => void;
  onUpdateStudentPaymentDate: (studentId: string, isoDate: string) => void;
  onToggleStudentPaidMonth: (studentId: string, monthKey: string) => void;
  onMatchAllStudentsAyahs: () => void;
  onMuteAllStudents: () => void;
  onUnmuteAllStudents: () => void;
  onAddStudent: (payload: {
    fullName: string;
    location: string;
    targetAyahStart: number;
    targetAyahEnd: number;
    joinQueue: boolean;
    accessTier?: 'paid' | 'free-preview';
  }) => void;
  onAddMultipleStudents: (
    items: Array<{
      id?: string;
      fullName: string;
      location: string;
      targetAyahStart: number;
      targetAyahEnd: number;
      joinQueue: boolean;
      accessTier: 'paid' | 'free-preview';
    }>
  ) => void;
  onRemoveStudent: (studentId: string) => void;
  onOpenLiveClassroom: () => void;
  onAdminLogout: () => void;
  isDarkMode?: boolean;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  ustad,
  students,
  registeredAccounts,
  queueIds,
  completedList,
  videos,
  settings,
  goalsMap,
  liveStampCounts,
  courseConfig,
  paymentRequests,
  isRecording,
  selectedSurah,
  activeAyah,
  onUpdateUstadProfile,
  onToggleRecording,
  onSelectSurah,
  onSelectAyah,
  onPublishVideo,
  onToggleVideoStatus,
  onDeleteVideo,
  onPreviewVideo,
  onUpdateSettings,
  onSaveCourseConfig,
  onApprovePayment,
  onRejectPayment,
  onToggleStudentMic,
  onToggleStudentCam,
  onPromoteStudent,
  onToggleStudentInQueue,
  onUpdateStudentAyahRange,
  onUpdateStudentPaymentDate,
  onToggleStudentPaidMonth,
  onMatchAllStudentsAyahs,
  onMuteAllStudents,
  onUnmuteAllStudents,
  onAddStudent,
  onAddMultipleStudents,
  onRemoveStudent,
  onOpenLiveClassroom,
  onAdminLogout,
  isDarkMode = false,
}) => {
  const [activeSection, setActiveSection] = useState<AdminSectionTab>('live');
  const [showGlobalMap, setShowGlobalMap] = useState<boolean>(false);

  const [announcementDraft, setAnnouncementDraft] = useState(settings.announcement);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Video Publishing State
  const [title, setTitle] = useState('Surah Al-Kawthar — Cadence & Humming Drill');
  const [surahName, setSurahName] = useState(
    SURAH_CATALOG[107]?.name ?? SURAH_CATALOG[0].name
  );
  const [ayahRange, setAyahRange] = useState('Verses 1–3');
  const [notes, setNotes] = useState(
    'Practice Surah Al-Kawthar with steady humming and calm Madd transitions before the next session.'
  );
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | undefined>(
    ustad.videoUrl
  );
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [audienceType, setAudienceType] = useState<
    'all' | 'paid-only' | 'selected-students' | 'free-preview'
  >('all');
  const [targetStudentIds, setTargetStudentIds] = useState<string[]>([]);
  const [allowFreePreview, setAllowFreePreview] = useState<boolean>(true);

  // Course Pricing & Payment Methods Draft
  const [pricingDraft, setPricingDraft] = useState<CourseConfig>(courseConfig);
  const [savingPricing, setSavingPricing] = useState(false);

  useEffect(() => {
    setPricingDraft(courseConfig);
  }, [courseConfig]);

  const currentSurahCatalogItem = SURAH_CATALOG.find(
    (s) => s.id === selectedSurah.id
  );
  const currentSurahAyahCount =
    selectedSurah.ayahs.length > 0
      ? selectedSurah.ayahs.length
      : currentSurahCatalogItem?.ayahCount ?? 30;

  // Direct Student Add — Dropdown Option Grid (Single or Multi-Select) + Custom Entry
  const [directoryDropdownOpen, setDirectoryDropdownOpen] = useState(true);
  const [directorySearch, setDirectorySearch] = useState('');
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<string[]>([]);
  const [showCustomStudentForm, setShowCustomStudentForm] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentRegion, setNewStudentRegion] = useState('Dhaka, Bangladesh');
  const [newStartAyah, setNewStartAyah] = useState(1);
  const [newEndAyah, setNewEndAyah] = useState(
    Math.min(3, currentSurahAyahCount)
  );
  const [newJoinQueue, setNewJoinQueue] = useState(true);
  const [newAccessTier, setNewAccessTier] = useState<'paid' | 'free-preview'>('paid');

  useEffect(() => {
    setNewStartAyah((prev) => Math.min(Math.max(1, prev), currentSurahAyahCount));
    setNewEndAyah((prev) => Math.min(Math.max(1, prev), currentSurahAyahCount));
  }, [currentSurahAyahCount]);

  // Combine built-in directory candidates + registered student accounts
  const directoryOptions = useMemo<
    Array<StudentDirectoryCandidate & { alreadyInClass: boolean }>
  >(() => {
    const enrolledNames = new Set(
      students.map((s) => s.fullName.trim().toLowerCase())
    );
    const merged: StudentDirectoryCandidate[] = [...STUDENT_DIRECTORY_CANDIDATES];

    for (const acc of registeredAccounts) {
      if (acc.role !== 'student') continue;
      const existsInDir = merged.some(
        (item) => item.fullName.toLowerCase() === acc.fullName.toLowerCase()
      );
      if (!existsInDir) {
        merged.push({
          id: acc.id,
          fullName: acc.fullName,
          location: acc.region.label,
          paymentBadge:
            acc.accessTier === 'free-preview'
              ? 'Free Preview'
              : acc.paymentVerified
              ? 'Paid'
              : 'Pending Payment',
          accessTier: acc.accessTier ?? 'paid',
        });
      }
    }

    const q = directorySearch.trim().toLowerCase();
    return merged
      .filter(
        (item) =>
          !q ||
          item.fullName.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q)
      )
      .map((item) => ({
        ...item,
        alreadyInClass: enrolledNames.has(item.fullName.trim().toLowerCase()),
      }));
  }, [students, registeredAccounts, directorySearch]);

  const availableCandidates = useMemo(
    () => directoryOptions.filter((c) => !c.alreadyInClass),
    [directoryOptions]
  );

  const publishedCount = videos.filter((v) => v.status === 'published').length;
  const pendingPaymentsCount = paymentRequests.filter(
    (p) => p.status === 'pending'
  ).length;
  const clampedActiveAyah = Math.min(Math.max(1, activeAyah), currentSurahAyahCount);

  const showFlash = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 3200);
  };

  const handleToggleCandidate = (id: string) => {
    setSelectedCandidateIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddSelectedFromGrid = () => {
    const chosen = availableCandidates.filter((c) =>
      selectedCandidateIds.includes(c.id)
    );
    if (chosen.length === 0) return;

    onAddMultipleStudents(
      chosen.map((c) => ({
        id: c.id,
        fullName: c.fullName,
        location: c.location,
        targetAyahStart: Math.max(1, newStartAyah),
        targetAyahEnd: Math.max(newStartAyah, newEndAyah),
        joinQueue: newJoinQueue,
        accessTier: c.accessTier,
      }))
    );
    setSelectedCandidateIds([]);
    showFlash(
      `Added ${chosen.length} student${chosen.length === 1 ? '' : 's'} to the live classroom.`
    );
  };

  const handleCreateCustomStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    onAddStudent({
      fullName: newStudentName.trim(),
      location: newStudentRegion.trim() || 'Dhaka, Bangladesh',
      targetAyahStart: Math.max(1, newStartAyah),
      targetAyahEnd: Math.max(newStartAyah, newEndAyah),
      joinQueue: newJoinQueue,
      accessTier: newAccessTier,
    });
    setNewStudentName('');
    showFlash('Custom student added to live classroom roster.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setUploadedFileUrl(objectUrl);
    setUploadedFileName(file.name);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, ''));
    }
  };

  const toggleTargetVideoStudent = (studentId: string) => {
    setTargetStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSubmitVideo = (status: 'published' | 'draft') => {
    if (!title.trim()) return;
    if (audienceType === 'selected-students' && targetStudentIds.length === 0) {
      showFlash('Please select at least 1 student from the list for targeted video.');
      return;
    }

    onPublishVideo({
      title: title.trim(),
      surahName,
      ayahRange: ayahRange.trim() || 'Full Lesson',
      duration: uploadedFileName ? 'Video File' : '00:27',
      status,
      sourceType: uploadedFileUrl ? 'upload' : 'recording',
      videoUrl: uploadedFileUrl ?? ustad.videoUrl,
      notes: notes.trim(),
      audienceType,
      targetStudentIds:
        audienceType === 'selected-students' ? targetStudentIds : undefined,
      allowFreePreview:
        audienceType === 'free-preview'
          ? true
          : audienceType === 'paid-only'
          ? false
          : allowFreePreview,
    });
    setUploadedFileName('');
    showFlash(
      status === 'published'
        ? 'Lesson video published with selected student access settings.'
        : 'Video saved to drafts.'
    );
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPricing(true);
    const ok = await onSaveCourseConfig(pricingDraft);
    setSavingPricing(false);
    if (ok) {
      showFlash('Course price & payment methods updated for all visitors.');
    }
  };

  const openGlobalCoverageOnDemand = () => {
    setActiveSection('progress');
    setShowGlobalMap(true);
  };

  return (
    <div className="w-full max-w-[1520px] mx-auto px-3 sm:px-4 lg:px-6 pt-5 pb-6 flex flex-col gap-5">
      {/* 1. Compact Admin Studio Header */}
      <section className="surface-3d rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white border border-amber-400/30 shadow-[0_18px_36px_-14px_rgba(6,78,59,0.5)]">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl overflow-hidden ring-2 ring-amber-400/70 shadow-lg shrink-0 bg-slate-900">
              <img
                src={ustad.avatarUrl}
                alt={ustad.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[center_58%]"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-[11px] font-bold uppercase tracking-wider text-amber-200 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Ustad Admin Control
                </span>
                {isRecording && (
                  <span className="px-2 py-0.5 rounded-md bg-red-600 text-white text-[11px] font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    Recording Active
                  </span>
                )}
              </div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight mt-1 truncate">
                {ustad.name}
              </h1>
              <p className="text-xs text-emerald-100/85 mt-0.5">
                {students.length} Live Students · Surah{' '}
                <strong>
                  {selectedSurah.id}. {selectedSurah.name}
                </strong>{' '}
                (Ayah{' '}
                <span className="font-mono-tabular">
                  {clampedActiveAyah}/{currentSurahAyahCount}
                </span>
                ) · ৳{courseConfig.priceBdt} / ${courseConfig.priceUsd} (
                {courseConfig.billingCycle})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openGlobalCoverageOnDemand}
              className="px-3 py-2 rounded-xl bg-emerald-800/80 hover:bg-emerald-700 border border-emerald-400/35 text-xs font-semibold text-emerald-100 flex items-center gap-1.5 transition-colors"
            >
              <Globe2 className="w-3.5 h-3.5 text-emerald-300" />
              <span>Global Coverage</span>
            </button>

            <button
              type="button"
              onClick={onToggleRecording}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                isRecording
                  ? 'bg-red-600 border-red-400 text-white'
                  : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
              }`}
            >
              <Disc className="w-3.5 h-3.5" />
              <span>{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenLiveClassroom}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 text-xs font-bold flex items-center gap-1.5 shadow-md transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Live Classroom</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onAdminLogout}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-red-600/80 border border-white/20 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
              title="Lock Admin Dashboard"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock</span>
            </button>
          </div>
        </div>

        {statusNotice && (
          <div className="mt-3 px-3.5 py-2 rounded-xl bg-emerald-800/80 border border-emerald-400/40 text-xs font-semibold text-amber-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{statusNotice}</span>
          </div>
        )}
      </section>

      {/* 2. Simple Section Navigation Tabs */}
      <nav
        aria-label="Admin dashboard sections"
        className="surface-3d rounded-2xl p-1.5 grid grid-cols-2 sm:grid-cols-4 gap-1.5"
      >
        {(
          [
            {
              id: 'live',
              label: 'Live Class & Quran Control',
              icon: BookOpen,
              badge: `${students.length} Live`,
            },
            {
              id: 'progress',
              label: 'Progress & Global Map',
              icon: BarChart3,
              badge: `${completedList.length} Turns`,
            },
            {
              id: 'billing',
              label: 'Pricing & Payments',
              icon: CreditCard,
              badge:
                pendingPaymentsCount > 0 ? `${pendingPaymentsCount} Pending` : 'Active',
            },
            {
              id: 'videos',
              label: 'Video Publishing',
              icon: Film,
              badge: `${publishedCount} Live`,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                active
                  ? 'bg-emerald-900 dark:bg-emerald-700 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono-tabular ${
                  active
                    ? 'bg-white/20 text-amber-200'
                    : 'bg-slate-100 dark:bg-[#081511] text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </nav>

      {/* SECTION 1 (DEFAULT): LIVE CLASS, SURAH/AYAH CONTROL & DIRECT STUDENT ADD */}
      {activeSection === 'live' && (
        <div className="flex flex-col gap-5">
          {/* Top Row: Surah & Ayah Control (7 cols) + Direct Student Add Option Grid (5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Live Surah, Ayah & Classroom Control */}
            <section className="lg:col-span-7 surface-3d rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Live Surah &amp; Ayah Control (All 114 Surahs)</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Selecting a Surah or Ayah immediately updates Student Dashboard &amp; Live Mushaf
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-500/30 text-xs font-mono-tabular font-bold text-amber-900 dark:text-amber-200">
                  {selectedSurah.id}. {selectedSurah.name} · {clampedActiveAyah}/
                  {currentSurahAyahCount}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-6">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Active Surah
                  </label>
                  <select
                    aria-label="Select active Surah"
                    value={selectedSurah.id}
                    onChange={(e) => onSelectSurah(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs font-semibold text-emerald-950 dark:text-emerald-100"
                  >
                    {SURAH_CATALOG.map((s) => (
                      <option key={s.id} value={s.id} className="dark:bg-[#081511]">
                        {s.id}. {s.name} ({s.ayahCount} Ayahs)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-6">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Active Ayah (1–{currentSurahAyahCount})
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={clampedActiveAyah <= 1}
                      onClick={() => onSelectAyah(Math.max(1, clampedActiveAyah - 1))}
                      className="btn-3d-tactile p-2.5 rounded-xl text-emerald-950 dark:text-emerald-100 disabled:opacity-40"
                      aria-label="Previous Ayah"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <select
                      aria-label="Select active Ayah"
                      value={clampedActiveAyah}
                      onChange={(e) => onSelectAyah(Number(e.target.value))}
                      className="flex-1 px-3 py-2.5 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs font-semibold text-emerald-950 dark:text-emerald-100 font-mono-tabular"
                    >
                      {Array.from(
                        { length: currentSurahAyahCount },
                        (_, idx) => idx + 1
                      ).map((num) => (
                        <option key={num} value={num} className="dark:bg-[#081511]">
                          Ayah {num} of {currentSurahAyahCount}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={clampedActiveAyah >= currentSurahAyahCount}
                      onClick={() =>
                        onSelectAyah(
                          Math.min(currentSurahAyahCount, clampedActiveAyah + 1)
                        )
                      }
                      className="btn-3d-tactile p-2.5 rounded-xl text-emerald-950 dark:text-emerald-100 disabled:opacity-40"
                      aria-label="Next Ayah"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Classroom & Quran Governance Controls */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      studentQuranLocked: !settings.studentQuranLocked,
                    })
                  }
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border ${
                    settings.studentQuranLocked
                      ? 'bg-emerald-900 dark:bg-emerald-700 text-white border-emerald-900 dark:border-emerald-500'
                      : 'bg-white dark:bg-[#081511] text-emerald-950 dark:text-emerald-100 border-slate-200 dark:border-emerald-400/20'
                  }`}
                >
                  {settings.studentQuranLocked ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {settings.studentQuranLocked
                      ? 'Student Quran: Ustad Synced'
                      : 'Student Quran: Browse Open'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onMatchAllStudentsAyahs();
                    showFlash(
                      `Matched all students’ Ayah ranges to ${selectedSurah.name} (1–${currentSurahAyahCount}).`
                    );
                  }}
                  className="btn-3d-tactile px-3 py-2 rounded-xl text-xs font-semibold text-amber-900 dark:text-amber-300"
                >
                  Match All Ayahs to Surah
                </button>

                <button
                  type="button"
                  onClick={() => onUpdateSettings({ queueLocked: !settings.queueLocked })}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border ${
                    settings.queueLocked
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white dark:bg-[#081511] text-emerald-950 dark:text-emerald-100 border-slate-200 dark:border-emerald-400/20'
                  }`}
                >
                  {settings.queueLocked ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5" />
                  )}
                  <span>{settings.queueLocked ? 'Queue Locked' : 'Queue Open'}</span>
                </button>

                <button
                  type="button"
                  onClick={onMuteAllStudents}
                  className="btn-3d-tactile px-3 py-2 rounded-xl text-xs font-semibold text-red-700 dark:text-rose-300 flex items-center gap-1.5"
                >
                  <MicOff className="w-3.5 h-3.5" />
                  <span>Mute All</span>
                </button>

                <button
                  type="button"
                  onClick={onUnmuteAllStudents}
                  className="btn-3d-tactile px-3 py-2 rounded-xl text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Unmute All</span>
                </button>
              </div>

              {/* Broadcast Class Notice */}
              <div className="pt-3 border-t border-slate-100 dark:border-emerald-400/15">
                <label className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5 mb-1.5">
                  <Megaphone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Live Class Notice</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={announcementDraft}
                    onChange={(e) => setAnnouncementDraft(e.target.value)}
                    placeholder="e.g., Practice Surah Al-Kawthar humming before next turn"
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSettings({ announcement: announcementDraft.trim() });
                      showFlash('Pinned announcement updated for all students.');
                    }}
                    className="btn-3d-emerald px-3.5 py-2 rounded-xl text-xs font-semibold text-white shrink-0"
                  >
                    Broadcast
                  </button>
                </div>
              </div>
            </section>

            {/* Direct Student Add — Dropdown Option Grid (Single or Multi-Select) */}
            <section className="lg:col-span-5 surface-3d rounded-2xl p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    <span>Direct Student Add (Select 1 or Multiple)</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Pick one or multiple students from the dropdown option grid
                  </p>
                </div>
              </div>

              {/* Dropdown Trigger Button */}
              <button
                type="button"
                onClick={() => setDirectoryDropdownOpen((o) => !o)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/25 text-xs font-semibold text-emerald-950 dark:text-emerald-100 flex items-center justify-between gap-2 hover:border-emerald-500/50 transition-colors"
              >
                <span className="truncate">
                  {selectedCandidateIds.length > 0
                    ? `${selectedCandidateIds.length} student${
                        selectedCandidateIds.length === 1 ? '' : 's'
                      } selected to add`
                    : `Choose from Student Directory Grid (${availableCandidates.length} available)`}
                </span>
                {directoryDropdownOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                )}
              </button>

              {directoryDropdownOpen && (
                <div className="rounded-xl p-3 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-emerald-400/20 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={directorySearch}
                        onChange={(e) => setDirectorySearch(e.target.value)}
                        placeholder="Filter by name or city..."
                        className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedCandidateIds(availableCandidates.map((c) => c.id))
                      }
                      className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:underline shrink-0"
                    >
                      Select All
                    </button>
                    {selectedCandidateIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedCandidateIds([])}
                        className="text-[11px] font-semibold text-slate-500 hover:underline shrink-0"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {/* Multi-Select Option Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto thin-scrollbar pr-0.5">
                    {directoryOptions.map((candidate) => {
                      const isSelected = selectedCandidateIds.includes(candidate.id);
                      return (
                        <button
                          key={candidate.id}
                          type="button"
                          disabled={candidate.alreadyInClass}
                          onClick={() => handleToggleCandidate(candidate.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                            candidate.alreadyInClass
                              ? 'opacity-50 bg-slate-100 dark:bg-[#0D211B]/50 border-slate-200 dark:border-white/10 cursor-not-allowed'
                              : isSelected
                              ? 'bg-emerald-900 dark:bg-emerald-700 text-white border-emerald-900 dark:border-emerald-400 shadow-sm'
                              : 'bg-white dark:bg-[#0D211B] text-slate-800 dark:text-slate-100 border-slate-200 dark:border-emerald-400/20 hover:border-emerald-400'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">
                              {candidate.fullName}
                            </p>
                            <p
                              className={`text-[10px] truncate mt-0.5 ${
                                isSelected
                                  ? 'text-emerald-100'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {candidate.location}
                            </p>
                            <span
                              className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                                candidate.alreadyInClass
                                  ? 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                                  : isSelected
                                  ? 'bg-white/20 text-amber-200'
                                  : candidate.paymentBadge === 'Paid'
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                                  : candidate.paymentBadge === 'Free Preview'
                                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {candidate.alreadyInClass
                                ? 'In Class'
                                : candidate.paymentBadge}
                            </span>
                          </div>
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 border ${
                              isSelected
                                ? 'bg-amber-400 border-amber-300 text-emerald-950'
                                : 'border-slate-300 dark:border-emerald-400/30'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Shared Ayah Range & Queue Toggle for Selected Students */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-amber-900/10 dark:border-emerald-400/15">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        Ayahs:
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={currentSurahAyahCount}
                        value={newStartAyah}
                        onChange={(e) =>
                          setNewStartAyah(
                            Math.min(
                              currentSurahAyahCount,
                              Math.max(1, Number(e.target.value) || 1)
                            )
                          )
                        }
                        className="w-12 px-1 py-1 rounded-lg bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-center font-mono-tabular text-slate-900 dark:text-slate-100"
                      />
                      <span className="text-slate-400">–</span>
                      <input
                        type="number"
                        min={1}
                        max={currentSurahAyahCount}
                        value={newEndAyah}
                        onChange={(e) =>
                          setNewEndAyah(
                            Math.min(
                              currentSurahAyahCount,
                              Math.max(1, Number(e.target.value) || 1)
                            )
                          )
                        }
                        className="w-12 px-1 py-1 rounded-lg bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-center font-mono-tabular text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newJoinQueue}
                        onChange={(e) => setNewJoinQueue(e.target.checked)}
                      />
                      <span>Join Serial</span>
                    </label>

                    <button
                      type="button"
                      disabled={selectedCandidateIds.length === 0}
                      onClick={handleAddSelectedFromGrid}
                      className="btn-3d-emerald px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white disabled:opacity-45"
                    >
                      Add Selected ({selectedCandidateIds.length})
                    </button>
                  </div>
                </div>
              )}

              {/* Optional Custom Manual Entry Toggle */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowCustomStudentForm((prev) => !prev)}
                  className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>
                    {showCustomStudentForm
                      ? 'Hide custom student form'
                      : 'Or enter a custom student manually'}
                  </span>
                </button>

                {showCustomStudentForm && (
                  <form
                    onSubmit={handleCreateCustomStudent}
                    className="mt-2 p-3 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 flex flex-col gap-2"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={newStudentName}
                        onChange={(e) => setNewStudentName(e.target.value)}
                        placeholder="Student full name"
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                      />
                      <input
                        type="text"
                        value={newStudentRegion}
                        onChange={(e) => setNewStudentRegion(e.target.value)}
                        placeholder="City, Country"
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={newAccessTier}
                        onChange={(e) =>
                          setNewAccessTier(
                            e.target.value === 'free-preview' ? 'free-preview' : 'paid'
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                      >
                        <option value="paid">Paid Enrolled</option>
                        <option value="free-preview">Free Preview (Unpaid)</option>
                      </select>
                      <button
                        type="submit"
                        className="btn-3d-emerald px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                      >
                        Add Custom Student
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </section>
          </div>

          {/* Live Student Roster & Monthly Payment Track */}
          <section className="surface-3d rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>
                    Live Students, Ayah Targets &amp; Monthly Payment Track ({students.length})
                  </span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Click any month pill to mark Paid / Due, adjust Ayah range, or spotlight #1 reciter
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-emerald-400/20 overflow-x-auto bg-white dark:bg-[#081511]">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-[#0C1D17] border-b border-slate-200 dark:border-emerald-400/15 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3.5">Student &amp; Region</th>
                    <th className="py-2.5 px-2.5">Monthly Payment Track</th>
                    <th className="py-2.5 px-2.5">Serial</th>
                    <th className="py-2.5 px-2.5">Target Ayah</th>
                    <th className="py-2.5 px-2.5">Mic / Cam</th>
                    <th className="py-2.5 px-3.5 text-right">Ustad Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-emerald-400/10 text-xs">
                  {students.map((student) => {
                    const serialIdx = queueIds.indexOf(student.id);
                    const inQueue = serialIdx !== -1;
                    const isFirst = serialIdx === 0;
                    const accessTier = student.accessTier ?? 'paid';
                    const payStatus = evaluateStudentPaymentStatus(
                      student.lastPaymentDate,
                      courseConfig.billingCycle,
                      courseConfig.requirePaymentToJoin,
                      accessTier
                    );
                    const monthTrack = buildStudentMonthTrack(
                      student.lastPaymentDate,
                      student.paidMonths,
                      courseConfig.billingCycle,
                      accessTier
                    );

                    return (
                      <tr
                        key={student.id}
                        className="hover:bg-emerald-950/[0.02] dark:hover:bg-emerald-400/[0.04]"
                      >
                        <td className="py-3 px-3.5">
                          <div className="flex items-center gap-1.5">
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              {student.fullName}
                            </p>
                            {accessTier === 'free-preview' && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 text-[9px] font-bold uppercase">
                                Free Preview
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                            <span>{student.location}</span>
                          </p>
                        </td>

                        <td className="py-3 px-2.5">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex flex-wrap items-center gap-1">
                              {monthTrack.map((entry) => {
                                const isPaidOrIncluded =
                                  entry.status === 'paid' || entry.status === 'included';
                                return (
                                  <button
                                    key={entry.monthKey}
                                    type="button"
                                    onClick={() =>
                                      onToggleStudentPaidMonth(student.id, entry.monthKey)
                                    }
                                    title={`Click to toggle ${entry.fullLabel} (${entry.status})`}
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold font-mono-tabular border transition-colors ${
                                      isPaidOrIncluded
                                        ? 'bg-emerald-100 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                                        : entry.status === 'due'
                                        ? 'bg-red-100 dark:bg-rose-950/60 border-red-300 dark:border-rose-500/40 text-red-800 dark:text-rose-300'
                                        : 'bg-slate-100 dark:bg-[#0D211B] border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
                                    }`}
                                  >
                                    {entry.shortLabel}
                                  </button>
                                );
                              })}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                              <span
                                className={`font-semibold ${
                                  payStatus.state === 'expired'
                                    ? 'text-red-700 dark:text-rose-300'
                                    : payStatus.state === 'expiring-soon' ||
                                      payStatus.state === 'preview'
                                    ? 'text-amber-700 dark:text-amber-300'
                                    : 'text-emerald-700 dark:text-emerald-300'
                                }`}
                              >
                                {payStatus.label}
                              </span>
                              <span className="text-slate-300 dark:text-slate-600">·</span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateStudentPaymentDate(student.id, getTodayIso())
                                }
                                className="font-semibold text-emerald-700 dark:text-emerald-300 hover:underline"
                              >
                                Mark Paid
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateStudentPaymentDate(
                                    student.id,
                                    addDaysIso(getTodayIso(), -35)
                                  )
                                }
                                className="font-semibold text-amber-700 dark:text-amber-300 hover:underline"
                              >
                                Expire
                              </button>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-2.5 font-mono-tabular">
                          {inQueue ? (
                            <span
                              className={`font-semibold ${
                                isFirst
                                  ? 'text-emerald-700 dark:text-emerald-300'
                                  : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              #{serialIdx + 1} {isFirst ? 'Live' : ''}
                            </span>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500">—</span>
                          )}
                        </td>

                        <td className="py-3 px-2.5">
                          <div className="flex items-center gap-1 font-mono-tabular">
                            <input
                              type="number"
                              min={1}
                              max={currentSurahAyahCount}
                              value={Math.min(
                                student.targetAyahStart,
                                currentSurahAyahCount
                              )}
                              onChange={(e) =>
                                onUpdateStudentAyahRange(
                                  student.id,
                                  Math.min(
                                    currentSurahAyahCount,
                                    Math.max(1, Number(e.target.value) || 1)
                                  ),
                                  student.targetAyahEnd
                                )
                              }
                              aria-label={`${student.name} start ayah`}
                              className="w-12 px-1 py-1 rounded-md bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-center text-xs text-slate-900 dark:text-slate-100"
                            />
                            <span className="text-slate-400">–</span>
                            <input
                              type="number"
                              min={1}
                              max={currentSurahAyahCount}
                              value={Math.min(
                                student.targetAyahEnd,
                                currentSurahAyahCount
                              )}
                              onChange={(e) =>
                                onUpdateStudentAyahRange(
                                  student.id,
                                  student.targetAyahStart,
                                  Math.min(
                                    currentSurahAyahCount,
                                    Math.max(1, Number(e.target.value) || 1)
                                  )
                                )
                              }
                              aria-label={`${student.name} end ayah`}
                              className="w-12 px-1 py-1 rounded-md bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-center text-xs text-slate-900 dark:text-slate-100"
                            />
                          </div>
                        </td>

                        <td className="py-3 px-2.5">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onToggleStudentMic(student.id)}
                              className={`p-1.5 rounded-lg border ${
                                student.isMuted
                                  ? 'bg-red-50 dark:bg-rose-950/50 border-red-200 dark:border-rose-500/30 text-red-600 dark:text-rose-300'
                                  : 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                              }`}
                              title="Toggle Mic"
                            >
                              {student.isMuted ? (
                                <MicOff className="w-3.5 h-3.5" />
                              ) : (
                                <Mic className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleStudentCam(student.id)}
                              className={`p-1.5 rounded-lg border ${
                                student.isCameraOn
                                  ? 'bg-slate-50 dark:bg-[#0D211B] border-slate-200 dark:border-emerald-400/20 text-slate-700 dark:text-slate-200'
                                  : 'bg-red-50 dark:bg-rose-950/50 border-red-200 dark:border-rose-500/30 text-red-600 dark:text-rose-300'
                              }`}
                              title="Toggle Camera"
                            >
                              {student.isCameraOn ? (
                                <Video className="w-3.5 h-3.5" />
                              ) : (
                                <VideoOff className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>

                        <td className="py-3 px-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            {!isFirst && (
                              <button
                                type="button"
                                onClick={() => onPromoteStudent(student.id)}
                                className="px-2 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold whitespace-nowrap"
                              >
                                #1
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onToggleStudentInQueue(student.id)}
                              className="px-2 py-1 rounded-lg border border-slate-200 dark:border-emerald-400/20 hover:bg-slate-100 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-200 font-semibold whitespace-nowrap"
                            >
                              {inQueue ? 'Dequeue' : 'Queue'}
                            </button>
                            {students.length > 1 && (
                              <button
                                type="button"
                                onClick={() => onRemoveStudent(student.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/50"
                                title={`Remove ${student.fullName}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Compact Ustad Profile & Mic/Cam Quick Bar */}
          <section className="surface-3d rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-20 aspect-video rounded-xl overflow-hidden bg-slate-950 border border-amber-500/40 shrink-0">
                <img
                  src={ustad.avatarUrl}
                  alt={ustad.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[center_58%]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                <input
                  type="text"
                  value={ustad.name}
                  onChange={(e) => onUpdateUstadProfile({ name: e.target.value })}
                  aria-label="Ustad Display Name"
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  value={ustad.title}
                  onChange={(e) => onUpdateUstadProfile({ title: e.target.value })}
                  aria-label="Ustad Title"
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onUpdateUstadProfile({ isMuted: !ustad.isMuted })}
                className={`btn-3d-tactile px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                  ustad.isMuted
                    ? 'text-red-700 dark:text-rose-300'
                    : 'text-emerald-900 dark:text-emerald-300'
                }`}
              >
                {ustad.isMuted ? (
                  <MicOff className="w-3.5 h-3.5" />
                ) : (
                  <Mic className="w-3.5 h-3.5" />
                )}
                <span>{ustad.isMuted ? 'Ustad Mic Muted' : 'Ustad Mic Live'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateUstadProfile({ isCameraOn: !ustad.isCameraOn })
                }
                className="btn-3d-tactile px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
              >
                {ustad.isCameraOn ? (
                  <Video className="w-3.5 h-3.5" />
                ) : (
                  <VideoOff className="w-3.5 h-3.5" />
                )}
                <span>{ustad.isCameraOn ? 'Camera On' : 'Camera Off'}</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* SECTION 2: STUDENT PROGRESS ANALYTICS & ON-DEMAND GLOBAL COVERAGE MAP */}
      {activeSection === 'progress' && (
        <div className="flex flex-col gap-5">
          {/* On-Demand Global Student Coverage Toggle Bar */}
          <section className="surface-3d rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                <Globe2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                  Global Student Coverage Atlas
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Covered countries appear in <strong>Green</strong>; uncovered regions appear in <strong>Slate</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGlobalMap((prev) => !prev)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
                showGlobalMap
                  ? 'btn-3d-tactile text-emerald-950 dark:text-emerald-100'
                  : 'btn-3d-emerald text-white'
              }`}
            >
              <Globe2 className="w-4 h-4" />
              <span>
                {showGlobalMap
                  ? 'Hide Global Student Coverage'
                  : 'Show Global Student Coverage'}
              </span>
            </button>
          </section>

          {showGlobalMap && (
            <WorldCoverageMap
              students={students}
              registeredAccounts={registeredAccounts}
              isDarkMode={isDarkMode}
              onTargetUncoveredRegion={(regionName) => {
                setAnnouncementDraft(
                  `Open Tilawat enrollment for ${regionName} — Invite friends & family to join!`
                );
                onUpdateSettings({
                  announcement: `Open Tilawat enrollment for ${regionName} — Invite friends & family to join!`,
                });
                showFlash(`Broadcasted outreach announcement for ${regionName}.`);
              }}
            />
          )}

          {/* Recharts 'Student Progress' Analytics Visualization */}
          <StudentProgressChart
            students={students}
            completedList={completedList}
            liveStampCounts={liveStampCounts}
            isDarkMode={isDarkMode}
          />
        </div>
      )}

      {/* SECTION 3: COURSE PRICING, SINGLE/MULTI GATEWAYS & PAYMENT APPROVALS */}
      {activeSection === 'billing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Course Price & Payment Gateway Settings (5 cols) */}
          <section className="lg:col-span-5 surface-3d rounded-2xl p-5 flex flex-col gap-4">
            <div>
              <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Course Pricing &amp; Payment Methods</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Set tuition fee and configure bKash, Nagad, Rocket, and Bank/Card wallets
              </p>
            </div>

            <form onSubmit={handleSavePricing} className="flex flex-col gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Course Title
                </label>
                <input
                  type="text"
                  value={pricingDraft.courseTitle}
                  onChange={(e) =>
                    setPricingDraft((p) => ({ ...p, courseTitle: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Price (BDT ৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={pricingDraft.priceBdt}
                    onChange={(e) =>
                      setPricingDraft((p) => ({
                        ...p,
                        priceBdt: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs font-mono-tabular text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Price (USD $)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={pricingDraft.priceUsd}
                    onChange={(e) =>
                      setPricingDraft((p) => ({
                        ...p,
                        priceUsd: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs font-mono-tabular text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Active Course Payment Plan (Select One at a Time) */}
              <div className="rounded-xl p-3 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20 flex flex-col gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200">
                  Course Payment Plan (Select One)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: 'Monthly',
                        title: 'Monthly (30 Days)',
                        sub: 'Shows month track & expiry popup',
                      },
                      {
                        id: 'Full Course',
                        title: 'Full Course',
                        sub: 'One-time fee · Never expires',
                      },
                    ] as const
                  ).map((plan) => {
                    const selected = pricingDraft.billingCycle === plan.id;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() =>
                          setPricingDraft((p) => ({
                            ...p,
                            billingCycle: plan.id,
                          }))
                        }
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          selected
                            ? 'bg-emerald-900 dark:bg-emerald-700 text-white border-emerald-900 dark:border-emerald-400 shadow-sm'
                            : 'bg-white dark:bg-[#0D211B] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-emerald-400/20'
                        }`}
                      >
                        <p className="text-xs font-bold">{plan.title}</p>
                        <p
                          className={`text-[10px] mt-0.5 ${
                            selected
                              ? 'text-emerald-100'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {plan.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Enrollment Gate & Single Payment Method Toggle */}
              <div className="rounded-xl p-3 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20 flex flex-col gap-2">
                <label className="flex items-center justify-between gap-2 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
                  <span>Require payment before adding student</span>
                  <input
                    type="checkbox"
                    checked={pricingDraft.requirePaymentToJoin}
                    onChange={(e) =>
                      setPricingDraft((p) => ({
                        ...p,
                        requirePaymentToJoin: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-300 dark:border-emerald-400/30 text-emerald-700"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
                  <span>Auto-enroll immediately on TrxID submission</span>
                  <input
                    type="checkbox"
                    checked={pricingDraft.autoApproveVerifiedTrx}
                    onChange={(e) =>
                      setPricingDraft((p) => ({
                        ...p,
                        autoApproveVerifiedTrx: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-300 dark:border-emerald-400/30 text-emerald-700"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 text-xs font-semibold text-amber-900 dark:text-amber-300 cursor-pointer pt-1 border-t border-amber-900/10 dark:border-amber-400/15">
                  <span>Single Payment Method at a Time (Course Lock)</span>
                  <input
                    type="checkbox"
                    checked={Boolean(pricingDraft.singlePaymentMethodOnly)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      const primary = pricingDraft.primaryPaymentMethod ?? 'bkash';
                      setPricingDraft((p) => ({
                        ...p,
                        singlePaymentMethodOnly: checked,
                        primaryPaymentMethod: primary,
                        paymentMethods: checked
                          ? {
                              ...p.paymentMethods,
                              bkashEnabled: primary === 'bkash',
                              nagadEnabled: primary === 'nagad',
                              rocketEnabled: primary === 'rocket',
                              cardEnabled: primary === 'card',
                            }
                          : p.paymentMethods,
                      }));
                    }}
                    className="rounded border-slate-300 dark:border-emerald-400/30 text-amber-600"
                  />
                </label>
              </div>

              {/* Wallet Numbers Configuration */}
              <div className="flex flex-col gap-2.5">
                {(
                  [
                    {
                      id: 'bkash' as PaymentMethod,
                      label: 'bKash',
                      colorClass: 'text-[#E2136E] dark:text-[#FF4F9A]',
                      enabled: pricingDraft.paymentMethods.bkashEnabled,
                      value: pricingDraft.paymentMethods.bkashNumber,
                      onToggleMulti: (val: boolean) =>
                        setPricingDraft((p) => ({
                          ...p,
                          paymentMethods: { ...p.paymentMethods, bkashEnabled: val },
                        })),
                      onChangeValue: (val: string) =>
                        setPricingDraft((p) => ({
                          ...p,
                          paymentMethods: { ...p.paymentMethods, bkashNumber: val },
                        })),
                    },
                    {
                      id: 'nagad' as PaymentMethod,
                      label: 'Nagad',
                      colorClass: 'text-[#ED1C24] dark:text-[#FB7185]',
                      enabled: pricingDraft.paymentMethods.nagadEnabled,
                      value: pricingDraft.paymentMethods.nagadNumber,
                      onToggleMulti: (val: boolean) =>
                        setPricingDraft((p) => ({
                          ...p,
                          paymentMethods: { ...p.paymentMethods, nagadEnabled: val },
                        })),
                      onChangeValue: (val: string) =>
                        setPricingDraft((p) => ({
                          ...p,
                          paymentMethods: { ...p.paymentMethods, nagadNumber: val },
                        })),
                    },
                    {
                      id: 'rocket' as PaymentMethod,
                      label: 'Rocket',
                      colorClass: 'text-[#8C3494] dark:text-[#D98CE0]',
                      enabled: pricingDraft.paymentMethods.rocketEnabled,
                      value: pricingDraft.paymentMethods.rocketNumber,
                      onToggleMulti: (val: boolean) =>
                        setPricingDraft((p) => ({
                          ...p,
                          paymentMethods: { ...p.paymentMethods, rocketEnabled: val },
                        })),
                      onChangeValue: (val: string) =>
                        setPricingDraft((p) => ({
                          ...p,
                          paymentMethods: { ...p.paymentMethods, rocketNumber: val },
                        })),
                    },
                    {
                      id: 'card' as PaymentMethod,
                      label: 'Bank/Card',
                      colorClass: 'text-emerald-900 dark:text-emerald-300',
                      enabled: pricingDraft.paymentMethods.cardEnabled,
                      value: pricingDraft.paymentMethods.bankDetails,
                      onToggleMulti: (val: boolean) =>
                        setPricingDraft((p) => ({
                          ...p,
                          paymentMethods: { ...p.paymentMethods, cardEnabled: val },
                        })),
                      onChangeValue: (val: string) =>
                        setPricingDraft((p) => ({
                          ...p,
                          paymentMethods: { ...p.paymentMethods, bankDetails: val },
                        })),
                    },
                  ] as const
                ).map((gw) => {
                  const isSingleMode = Boolean(pricingDraft.singlePaymentMethodOnly);
                  const isSelectedSingle =
                    (pricingDraft.primaryPaymentMethod ?? 'bkash') === gw.id;
                  const activeRow = isSingleMode ? isSelectedSingle : gw.enabled;

                  return (
                    <div
                      key={gw.id}
                      className={`flex items-center gap-2 transition-opacity ${
                        activeRow ? 'opacity-100' : 'opacity-55'
                      }`}
                    >
                      {isSingleMode ? (
                        <input
                          type="radio"
                          name="single-primary-gateway"
                          checked={isSelectedSingle}
                          onChange={() =>
                            setPricingDraft((p) => ({
                              ...p,
                              primaryPaymentMethod: gw.id,
                              paymentMethods: {
                                ...p.paymentMethods,
                                bkashEnabled: gw.id === 'bkash',
                                nagadEnabled: gw.id === 'nagad',
                                rocketEnabled: gw.id === 'rocket',
                                cardEnabled: gw.id === 'card',
                              },
                            }))
                          }
                          aria-label={`Select ${gw.label} as sole payment method`}
                        />
                      ) : (
                        <input
                          type="checkbox"
                          checked={gw.enabled}
                          onChange={(e) => gw.onToggleMulti(e.target.checked)}
                          aria-label={`Enable ${gw.label}`}
                        />
                      )}
                      <span
                        className={`text-xs font-bold w-16 shrink-0 ${gw.colorClass}`}
                      >
                        {gw.label}
                      </span>
                      <input
                        type="text"
                        value={gw.value}
                        onChange={(e) => gw.onChangeValue(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 font-mono-tabular"
                      />
                    </div>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={savingPricing}
                className="btn-3d-emerald w-full py-2 rounded-xl text-xs font-semibold text-white disabled:opacity-50"
              >
                {savingPricing
                  ? 'Saving Pricing...'
                  : 'Save Course Price & Payment Settings'}
              </button>
            </form>
          </section>

          {/* Payment Submissions & Approval Queue (7 cols) */}
          <section className="lg:col-span-7 surface-3d rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                  <CalendarClock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Payment Verification &amp; Paid Student Enrollment</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Verify bKash, Nagad, Rocket, or Bank TrxID before adding students to class
                </p>
              </div>
              <span className="text-xs font-mono-tabular font-semibold text-amber-800 dark:text-amber-300">
                {pendingPaymentsCount} Pending
              </span>
            </div>

            {paymentRequests.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-emerald-400/20 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No payment enrollment submissions yet.
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 max-h-[460px] overflow-y-auto thin-scrollbar">
                {paymentRequests.map((pay) => (
                  <div
                    key={pay.id}
                    className={`rounded-xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      pay.status === 'pending'
                        ? 'bg-amber-50/60 dark:bg-amber-950/35 border-amber-300/70 dark:border-amber-500/40'
                        : pay.status === 'approved'
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-400/25'
                        : 'bg-slate-50 dark:bg-[#081511] border-slate-200 dark:border-emerald-400/15 opacity-75'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {pay.fullName}
                        </span>
                        <span className="text-[11px] font-bold uppercase text-emerald-900 dark:text-emerald-300">
                          {pay.paymentMethod}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#0C1D17] text-slate-700 dark:text-slate-300">
                          {pay.paymentType === 'renewal' ? 'Renewal' : 'Enrollment'}
                        </span>
                        <span className="text-xs font-mono-tabular font-bold text-slate-800 dark:text-slate-200">
                          {pay.currency === 'BDT' ? `৳${pay.amount}` : `$${pay.amount}`}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase ${
                            pay.status === 'approved'
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : pay.status === 'rejected'
                              ? 'text-red-700 dark:text-rose-400'
                              : 'text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          · {pay.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                        Region: {pay.region.label} · From:{' '}
                        <span className="font-mono-tabular">{pay.senderAccount}</span> ·
                        TrxID:{' '}
                        <strong className="font-mono-tabular text-slate-900 dark:text-slate-100">
                          {pay.transactionId}
                        </strong>{' '}
                        · {pay.submittedAt}
                      </p>
                    </div>

                    {pay.status === 'pending' && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void onApprovePayment(pay.id)}
                          className="btn-3d-emerald px-3 py-1.5 rounded-lg text-xs font-semibold text-white flex items-center gap-1 whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve &amp; Add</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onRejectPayment(pay.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-red-50 dark:bg-rose-950/50 hover:bg-red-100 dark:hover:bg-rose-900/60 border border-red-200 dark:border-rose-500/35 text-red-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* SECTION 4: TARGETED VIDEO PUBLISHING STUDIO */}
      {activeSection === 'videos' && (
        <section className="surface-3d rounded-2xl p-5 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                <Film className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Ustad Targeted Video Publishing Studio ({videos.length})</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Publish videos for all students, paid course students only, free preview learners, or specific selected students
              </p>
            </div>
          </div>

          <div className="rounded-2xl p-4 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20 flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Lesson video title"
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
              />
              <select
                value={surahName}
                onChange={(e) => setSurahName(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
              >
                {SURAH_CATALOG.map((s) => (
                  <option key={s.id} value={s.name} className="dark:bg-[#0D211B]">
                    {s.id}. {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={ayahRange}
                onChange={(e) => setAyahRange(e.target.value)}
                placeholder="Verses 1–3"
                className="px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Practice notes for students..."
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Target Student / Course Audience Selector */}
            <div className="rounded-xl p-3 bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200">
                  Target Audience (All or Selected Students)
                </span>
                {audienceType === 'all' && (
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowFreePreview}
                      onChange={(e) => setAllowFreePreview(e.target.checked)}
                    />
                    <span>Allow unpaid Free Preview students to watch</span>
                  </label>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    {
                      id: 'all',
                      title: 'All Students',
                      sub: 'Open across course',
                    },
                    {
                      id: 'paid-only',
                      title: 'Paid Enrolled Only',
                      sub: 'Locked for unpaid preview',
                    },
                    {
                      id: 'free-preview',
                      title: 'Free Preview Selection',
                      sub: 'Highlight for new signups',
                    },
                    {
                      id: 'selected-students',
                      title: 'Specific Students',
                      sub: 'Pick 1 or multiple students',
                    },
                  ] as const
                ).map((opt) => {
                  const selected = audienceType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAudienceType(opt.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        selected
                          ? 'bg-emerald-900 dark:bg-emerald-700 text-white border-emerald-900 dark:border-emerald-400 shadow-sm'
                          : 'bg-[#FAF8F5] dark:bg-[#081511] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-emerald-400/20'
                      }`}
                    >
                      <p className="text-xs font-bold">{opt.title}</p>
                      <p
                        className={`text-[10px] mt-0.5 ${
                          selected
                            ? 'text-emerald-100'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {opt.sub}
                      </p>
                    </button>
                  );
                })}
              </div>

              {audienceType === 'selected-students' && (
                <div className="pt-1 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      Select Course Students ({targetStudentIds.length} chosen)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTargetStudentIds(students.map((s) => s.id))}
                        className="font-semibold text-emerald-700 dark:text-emerald-300 hover:underline"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => setTargetStudentIds([])}
                        className="font-semibold text-slate-500 hover:underline"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-40 overflow-y-auto thin-scrollbar">
                    {students.map((st) => {
                      const checked = targetStudentIds.includes(st.id);
                      return (
                        <label
                          key={st.id}
                          className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                            checked
                              ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-400 text-emerald-950 dark:text-emerald-100 font-semibold'
                              : 'bg-white dark:bg-[#081511] border-slate-200 dark:border-emerald-400/15 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleTargetVideoStudent(st.id)}
                          />
                          <div className="min-w-0">
                            <p className="truncate">{st.fullName}</p>
                            <p className="text-[10px] opacity-70 truncate">
                              {st.location}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="btn-3d-tactile px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>{uploadedFileName || 'Upload Replacement Video'}</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSubmitVideo('draft')}
                  className="btn-3d-tactile px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmitVideo('published')}
                  className="btn-3d-emerald px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Publish Video</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {videos.map((vid) => (
              <div
                key={vid.id}
                className="rounded-xl p-3 bg-white dark:bg-[#091813] border border-slate-200 dark:border-emerald-400/15 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => onPreviewVideo(vid)}
                    className="w-9 h-9 rounded-xl bg-emerald-950 text-amber-300 flex items-center justify-center shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {vid.title}
                      </p>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold uppercase">
                        {getVideoAudienceLabel(vid, students)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {vid.surahName} · {vid.ayahRange} ·{' '}
                      <span className="uppercase font-semibold">{vid.status}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPreviewVideo(vid)}
                    className="btn-3d-tactile px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Watch</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleVideoStatus(vid.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                      vid.status === 'published'
                        ? 'bg-slate-100 dark:bg-emerald-950/70 text-slate-700 dark:text-slate-200'
                        : 'bg-emerald-700 text-white'
                    }`}
                  >
                    {vid.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteVideo(vid.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/50"
                    aria-label={`Delete ${vid.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
