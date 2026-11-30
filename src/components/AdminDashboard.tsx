import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CreditCard,
  Disc,
  Eye,
  Film,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  Mic,
  MicOff,
  Play,
  Plus,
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
import { SURAH_CATALOG } from '../data/quranData';
import {
  ClassroomSettings,
  CompletedRecitation,
  CourseConfig,
  PaymentEnrollmentRequest,
  PublishedVideo,
  StudentParticipant,
  StudentTilawatGoal,
  SurahData,
  UstadProfile,
} from '../types/classroom';
import { StudentProgressChart } from './StudentProgressChart';

interface AdminDashboardProps {
  ustad: UstadProfile;
  students: StudentParticipant[];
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
  onMuteAllStudents: () => void;
  onUnmuteAllStudents: () => void;
  onAddStudent: (payload: {
    fullName: string;
    location: string;
    targetAyahStart: number;
    targetAyahEnd: number;
    joinQueue: boolean;
  }) => void;
  onRemoveStudent: (studentId: string) => void;
  onOpenLiveClassroom: () => void;
  onAdminLogout: () => void;
  isDarkMode?: boolean;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  ustad,
  students,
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
  onMuteAllStudents,
  onUnmuteAllStudents,
  onAddStudent,
  onRemoveStudent,
  onOpenLiveClassroom,
  onAdminLogout,
  isDarkMode = false,
}) => {
  const [announcementDraft, setAnnouncementDraft] = useState(settings.announcement);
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
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Course Pricing & Payment Methods Draft
  const [pricingDraft, setPricingDraft] = useState<CourseConfig>(courseConfig);
  const [savingPricing, setSavingPricing] = useState(false);

  useEffect(() => {
    setPricingDraft(courseConfig);
  }, [courseConfig]);

  // Add Student Form state
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentRegion, setNewStudentRegion] = useState('Dhaka, Bangladesh');
  const [newStartAyah, setNewStartAyah] = useState(1);
  const [newEndAyah, setNewEndAyah] = useState(3);
  const [newJoinQueue, setNewJoinQueue] = useState(true);

  const publishedCount = videos.filter((v) => v.status === 'published').length;
  const pendingPaymentsCount = paymentRequests.filter(
    (p) => p.status === 'pending'
  ).length;

  const showFlash = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 3200);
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

  const handleSubmitVideo = (status: 'published' | 'draft') => {
    if (!title.trim()) return;
    onPublishVideo({
      title: title.trim(),
      surahName,
      ayahRange: ayahRange.trim() || 'Full Lesson',
      duration: uploadedFileName ? 'Video File' : '00:27',
      status,
      sourceType: uploadedFileUrl ? 'upload' : 'recording',
      videoUrl: uploadedFileUrl ?? ustad.videoUrl,
      notes: notes.trim(),
    });
    setUploadedFileName('');
    showFlash(
      status === 'published'
        ? 'Lesson video published to Student Dashboard & Library.'
        : 'Video saved to drafts.'
    );
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    onAddStudent({
      fullName: newStudentName.trim(),
      location: newStudentRegion.trim() || 'Dhaka, Bangladesh',
      targetAyahStart: Math.max(1, newStartAyah),
      targetAyahEnd: Math.max(newStartAyah, newEndAyah),
      joinQueue: newJoinQueue,
    });
    setNewStudentName('');
    showFlash('Student added to live classroom roster.');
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

  return (
    <div className="w-full max-w-[1520px] mx-auto px-3 sm:px-4 lg:px-6 pt-5 pb-6 flex flex-col gap-5">
      {/* 1. Admin Studio Header & Ustad Live Identity */}
      <section className="surface-3d rounded-2xl p-5 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white border border-amber-400/30 shadow-[0_18px_36px_-14px_rgba(6,78,59,0.5)]">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-2xl overflow-hidden ring-2 ring-amber-400/70 shadow-lg shrink-0 bg-slate-900">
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
                  Protected Ustad Admin Dashboard
                </span>
                {isRecording && (
                  <span className="px-2 py-0.5 rounded-md bg-red-600 text-white text-[11px] font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    Recording Active
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight mt-1 truncate">
                {ustad.name}
              </h1>
              <p className="text-xs text-emerald-100/90 mt-0.5">
                {ustad.title} · Course Pricing, bKash/Nagad Approvals, Student Progress Analytics &amp; Classroom Controls
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleRecording}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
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
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 text-xs font-bold flex items-center gap-1.5 shadow-md transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Open Live Classroom</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onAdminLogout}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-red-600/80 border border-white/20 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
              title="Lock Admin Dashboard"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock Admin</span>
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

      {/* 2. Admin KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="surface-3d rounded-2xl p-4">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Enrolled Students</span>
          <p className="text-2xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100 mt-1">
            {students.length}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {queueIds.length} active in recitation serial
          </p>
        </div>

        <div className="surface-3d rounded-2xl p-4">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Course Fee</span>
          <p className="text-2xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100 mt-1">
            ৳{courseConfig.priceBdt} / ${courseConfig.priceUsd}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {courseConfig.billingCycle} ·{' '}
            {courseConfig.requirePaymentToJoin ? 'Payment Required' : 'Open Entry'}
          </p>
        </div>

        <div className="surface-3d rounded-2xl p-4">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Pending Payments</span>
          <p className="text-2xl font-bold font-mono-tabular text-amber-700 dark:text-amber-400 mt-1">
            {pendingPaymentsCount}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Verify TrxID before adding student
          </p>
        </div>

        <div className="surface-3d rounded-2xl p-4">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Published Lessons</span>
          <p className="text-2xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100 mt-1">
            {publishedCount} / {videos.length}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {completedList.length} turns completed today
          </p>
        </div>
      </section>

      {/* 3. Recharts 'Student Progress' Analytics Visualization */}
      <StudentProgressChart
        students={students}
        completedList={completedList}
        liveStampCounts={liveStampCounts}
        isDarkMode={isDarkMode}
      />

      {/* 4. Course Pricing, Payment Methods (bKash/Nagad/Rocket/Card) & Enrollment Approvals */}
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

            <div className="grid grid-cols-3 gap-2.5">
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
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Billing Cycle
                </label>
                <select
                  value={pricingDraft.billingCycle}
                  onChange={(e) =>
                    setPricingDraft((p) => ({
                      ...p,
                      billingCycle:
                        e.target.value === 'Full Course' ? 'Full Course' : 'Monthly',
                    }))
                  }
                  className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="Monthly" className="dark:bg-[#081511]">Monthly</option>
                  <option value="Full Course" className="dark:bg-[#081511]">Full Course</option>
                </select>
              </div>
            </div>

            {/* Enrollment Gate Switches */}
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
            </div>

            {/* Wallet Numbers Configuration */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={pricingDraft.paymentMethods.bkashEnabled}
                  onChange={(e) =>
                    setPricingDraft((p) => ({
                      ...p,
                      paymentMethods: {
                        ...p.paymentMethods,
                        bkashEnabled: e.target.checked,
                      },
                    }))
                  }
                />
                <span className="text-xs font-bold text-[#E2136E] dark:text-[#FF4F9A] w-16 shrink-0">
                  bKash
                </span>
                <input
                  type="text"
                  value={pricingDraft.paymentMethods.bkashNumber}
                  onChange={(e) =>
                    setPricingDraft((p) => ({
                      ...p,
                      paymentMethods: {
                        ...p.paymentMethods,
                        bkashNumber: e.target.value,
                      },
                    }))
                  }
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 font-mono-tabular"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={pricingDraft.paymentMethods.nagadEnabled}
                  onChange={(e) =>
                    setPricingDraft((p) => ({
                      ...p,
                      paymentMethods: {
                        ...p.paymentMethods,
                        nagadEnabled: e.target.checked,
                      },
                    }))
                  }
                />
                <span className="text-xs font-bold text-[#ED1C24] dark:text-[#FB7185] w-16 shrink-0">
                  Nagad
                </span>
                <input
                  type="text"
                  value={pricingDraft.paymentMethods.nagadNumber}
                  onChange={(e) =>
                    setPricingDraft((p) => ({
                      ...p,
                      paymentMethods: {
                        ...p.paymentMethods,
                        nagadNumber: e.target.value,
                      },
                    }))
                  }
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 font-mono-tabular"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={pricingDraft.paymentMethods.rocketEnabled}
                  onChange={(e) =>
                    setPricingDraft((p) => ({
                      ...p,
                      paymentMethods: {
                        ...p.paymentMethods,
                        rocketEnabled: e.target.checked,
                      },
                    }))
                  }
                />
                <span className="text-xs font-bold text-[#8C3494] dark:text-[#D98CE0] w-16 shrink-0">
                  Rocket
                </span>
                <input
                  type="text"
                  value={pricingDraft.paymentMethods.rocketNumber}
                  onChange={(e) =>
                    setPricingDraft((p) => ({
                      ...p,
                      paymentMethods: {
                        ...p.paymentMethods,
                        rocketNumber: e.target.value,
                      },
                    }))
                  }
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 font-mono-tabular"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={pricingDraft.paymentMethods.cardEnabled}
                  onChange={(e) =>
                    setPricingDraft((p) => ({
                      ...p,
                      paymentMethods: {
                        ...p.paymentMethods,
                        cardEnabled: e.target.checked,
                      },
                    }))
                  }
                />
                <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300 w-16 shrink-0">
                  Bank/Card
                </span>
                <input
                  type="text"
                  value={pricingDraft.paymentMethods.bankDetails}
                  onChange={(e) =>
                    setPricingDraft((p) => ({
                      ...p,
                      paymentMethods: {
                        ...p.paymentMethods,
                        bankDetails: e.target.value,
                      },
                    }))
                  }
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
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
              <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                Payment Verification &amp; Paid Student Enrollment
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
            <div className="flex flex-col gap-2.5 max-h-[420px] overflow-y-auto thin-scrollbar">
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
                      Region: {pay.region.label} · From: <span className="font-mono-tabular">{pay.senderAccount}</span> · TrxID:{' '}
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
                        <span>Approve &amp; Add Student</span>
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

      {/* 5. Main Admin Split Grid: Ustad Feed/Governance & Roster/Video Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left (5 cols): Ustad Profile, Live Video Feed & Classroom Governance */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Ustad Profile & Real Video Feed Card */}
          <section className="surface-3d rounded-2xl p-4 flex flex-col gap-3">
            <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
              Ustad Live Feed &amp; Profile Settings
            </h2>

            <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-amber-500/40">
              {ustad.videoUrl ? (
                <video
                  src={ustad.videoUrl}
                  poster={ustad.avatarUrl}
                  controls
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <img
                  src={ustad.avatarUrl}
                  alt={ustad.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[center_58%]"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Ustad Display Name
                </label>
                <input
                  type="text"
                  value={ustad.name}
                  onChange={(e) => onUpdateUstadProfile({ name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Title / Ijazah
                </label>
                <input
                  type="text"
                  value={ustad.title}
                  onChange={(e) => onUpdateUstadProfile({ title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onUpdateUstadProfile({ isMuted: !ustad.isMuted })}
                className={`btn-3d-tactile px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                  ustad.isMuted ? 'text-red-700 dark:text-rose-300' : 'text-emerald-900 dark:text-emerald-300'
                }`}
              >
                {ustad.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{ustad.isMuted ? 'Ustad Mic Muted' : 'Ustad Mic Live'}</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateUstadProfile({ isCameraOn: !ustad.isCameraOn })}
                className="btn-3d-tactile px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
              >
                {ustad.isCameraOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
                <span>{ustad.isCameraOn ? 'Camera On' : 'Camera Off'}</span>
              </button>
            </div>
          </section>

          {/* Classroom Governance & Lesson Assignment */}
          <section className="surface-3d rounded-2xl p-4 flex flex-col gap-3.5">
            <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
              Classroom Governance &amp; Lesson Focus
            </h2>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Active Surah
                </label>
                <select
                  value={selectedSurah.id}
                  onChange={(e) => onSelectSurah(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs font-semibold text-emerald-950 dark:text-emerald-100"
                >
                  {SURAH_CATALOG.map((s) => (
                    <option key={s.id} value={s.id} className="dark:bg-[#081511]">
                      {s.id}. {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Synced Ayah
                </label>
                <select
                  value={activeAyah}
                  onChange={(e) => onSelectAyah(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs font-semibold text-emerald-950 dark:text-emerald-100 font-mono-tabular"
                >
                  {selectedSurah.ayahs.map((a) => (
                    <option key={a.number} value={a.number} className="dark:bg-[#081511]">
                      Ayah {a.number}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ queueLocked: !settings.queueLocked })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border ${
                  settings.queueLocked
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-white dark:bg-[#081511] text-emerald-950 dark:text-emerald-100 border-slate-200 dark:border-emerald-400/20'
                }`}
              >
                {settings.queueLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                <span>{settings.queueLocked ? 'Queue Locked' : 'Queue Open'}</span>
              </button>

              <button
                type="button"
                onClick={onMuteAllStudents}
                className="btn-3d-tactile px-3 py-1.5 rounded-xl text-xs font-semibold text-red-700 dark:text-rose-300 flex items-center gap-1.5"
              >
                <MicOff className="w-3.5 h-3.5" />
                <span>Mute All</span>
              </button>

              <button
                type="button"
                onClick={onUnmuteAllStudents}
                className="btn-3d-tactile px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Unmute All</span>
              </button>
            </div>

            {/* Announcement */}
            <div className="pt-2 border-t border-slate-100 dark:border-emerald-400/15">
              <label className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5 mb-1.5">
                <Megaphone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Broadcast Class Notice</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={announcementDraft}
                  onChange={(e) => setAnnouncementDraft(e.target.value)}
                  placeholder="e.g., Practice Surah Al-Kawthar humming before next class"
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

          {/* Direct Student Override (Admin Only) */}
          <section className="surface-3d rounded-2xl p-4 flex flex-col gap-3">
            <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>Admin Direct Student Add (Complimentary / Paid)</span>
            </h2>
            <form onSubmit={handleCreateStudent} className="flex flex-col gap-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  placeholder="Student full name"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  value={newStudentRegion}
                  onChange={(e) => setNewStudentRegion(e.target.value)}
                  placeholder="Region (e.g., Dhaka, Bangladesh)"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">Ayahs:</span>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={newStartAyah}
                    onChange={(e) => setNewStartAyah(Number(e.target.value) || 1)}
                    className="w-12 px-1.5 py-1 rounded-lg bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-center font-mono-tabular text-slate-900 dark:text-slate-100"
                  />
                  <span className="text-slate-400">–</span>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={newEndAyah}
                    onChange={(e) => setNewEndAyah(Number(e.target.value) || 3)}
                    className="w-12 px-1.5 py-1 rounded-lg bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-center font-mono-tabular text-slate-900 dark:text-slate-100"
                  />
                </div>
                <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={newJoinQueue}
                    onChange={(e) => setNewJoinQueue(e.target.checked)}
                  />
                  <span>Add to Serial</span>
                </label>
                <button
                  type="submit"
                  className="btn-3d-emerald px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white"
                >
                  Add Student
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Right (7 cols): Student Roster Table + Video Publishing Studio */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Student Roster Moderation Table */}
          <section className="surface-3d rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Enrolled Student Roster, Regions &amp; Permissions ({students.length})</span>
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-emerald-400/20 overflow-x-auto bg-white dark:bg-[#081511]">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-[#0C1D17] border-b border-slate-200 dark:border-emerald-400/15 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3.5">Student &amp; Region</th>
                    <th className="py-2.5 px-2.5">Serial</th>
                    <th className="py-2.5 px-2.5">Goals</th>
                    <th className="py-2.5 px-2.5">Target Ayah</th>
                    <th className="py-2.5 px-2.5">Mic / Cam</th>
                    <th className="py-2.5 px-3.5 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-emerald-400/10 text-xs">
                  {students.map((student) => {
                    const serialIdx = queueIds.indexOf(student.id);
                    const inQueue = serialIdx !== -1;
                    const isFirst = serialIdx === 0;
                    const g = goalsMap[student.id];
                    const pts = (g?.memorizedCount ?? 0) * 2 + (g?.reviewedCount ?? 0);

                    return (
                      <tr key={student.id} className="hover:bg-emerald-950/[0.02] dark:hover:bg-emerald-400/[0.04]">
                        <td className="py-2.5 px-3.5">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">{student.fullName}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                            <span>{student.location}</span>
                          </p>
                        </td>
                        <td className="py-2.5 px-2.5 font-mono-tabular">
                          {inQueue ? (
                            <span className={`font-semibold ${isFirst ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300'}`}>
                              #{serialIdx + 1}
                            </span>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono-tabular text-[11px] text-slate-600 dark:text-slate-400">
                          {pts} pts
                        </td>
                        <td className="py-2.5 px-2.5">
                          <div className="flex items-center gap-1 font-mono-tabular">
                            <input
                              type="number"
                              min={1}
                              max={15}
                              value={student.targetAyahStart}
                              onChange={(e) =>
                                onUpdateStudentAyahRange(
                                  student.id,
                                  Math.max(1, Number(e.target.value) || 1),
                                  student.targetAyahEnd
                                )
                              }
                              aria-label={`${student.name} start ayah`}
                              className="w-11 px-1 py-1 rounded-md bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-center text-xs text-slate-900 dark:text-slate-100"
                            />
                            <span className="text-slate-400">–</span>
                            <input
                              type="number"
                              min={1}
                              max={15}
                              value={student.targetAyahEnd}
                              onChange={(e) =>
                                onUpdateStudentAyahRange(
                                  student.id,
                                  student.targetAyahStart,
                                  Math.max(1, Number(e.target.value) || 1)
                                )
                              }
                              aria-label={`${student.name} end ayah`}
                              className="w-11 px-1 py-1 rounded-md bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-center text-xs text-slate-900 dark:text-slate-100"
                            />
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5">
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
                              {student.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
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
                              {student.isCameraOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>
                        <td className="py-2.5 px-3.5 text-right">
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

          {/* Video Publishing Studio */}
          <section className="surface-3d rounded-2xl p-4 flex flex-col gap-4">
            <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
              <Film className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Ustad Video Publishing Studio ({videos.length})</span>
            </h2>

            <div className="rounded-xl p-4 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20 flex flex-col gap-3">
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
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{vid.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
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
        </div>
      </div>
    </div>
  );
};
