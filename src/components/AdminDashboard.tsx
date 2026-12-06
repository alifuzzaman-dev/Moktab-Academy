import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  CreditCard,
  Disc,
  Eye,
  EyeOff,
  Film,
  Focus,
  Globe2,
  LayoutGrid,
  Lock,
  LogOut,
  MapPin,
  Maximize2,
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
  UserCheck,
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
  CourseCatalogItem,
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
import { compressAvatarDataUrl } from '../lib/firebase';
import { getVideoAudienceLabel } from '../utils/videoAccess';
import { StudentProgressChart } from './StudentProgressChart';
import { WorldCoverageMap } from './WorldCoverageMap';

type AdminSectionTab =
  | 'live'
  | 'registrations'
  | 'courses'
  | 'progress'
  | 'billing'
  | 'videos';

interface AdminDashboardProps {
  ustad: UstadProfile;
  students: StudentParticipant[];
  registeredAccounts: AuthUserAccount[];
  queueIds: string[];
  completedList: CompletedRecitation[];
  videos: PublishedVideo[];
  courses: CourseCatalogItem[];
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
  onNextSerial: () => void;
  onPublishVideo: (video: Omit<PublishedVideo, 'id' | 'publishedAt'>) => void;
  onToggleVideoStatus: (videoId: string) => void;
  onDeleteVideo: (videoId: string) => void;
  onPreviewVideo: (video: PublishedVideo) => void;
  onUpdateSettings: (partial: Partial<ClassroomSettings>) => void;
  onSaveCourseConfig: (config: CourseConfig) => Promise<boolean>;
  onToggleCourseActive: (courseId: string) => void;
  onSelectActiveCourse: (course: CourseCatalogItem) => void;
  onAddCourse: (course: Omit<CourseCatalogItem, 'id' | 'enrolledCount'>) => void;
  onApprovePayment: (paymentId: string) => Promise<void>;
  onRejectPayment: (paymentId: string) => Promise<void>;
  onApproveStudentRegistration: (
    id: string,
    source: 'account' | 'payment' | 'student'
  ) => void;
  onRejectStudentRegistration: (
    id: string,
    source: 'account' | 'payment' | 'student'
  ) => void;
  onToggleStudentMic: (studentId: string) => void;
  onToggleStudentCam: (studentId: string) => void;
  onPromoteStudent: (studentId: string) => void;
  onToggleStudentInQueue: (studentId: string) => void;
  onUpdateStudentAyahRange: (studentId: string, start: number, end: number) => void;
  onUpdateStudentPaymentDate: (studentId: string, isoDate: string) => void;
  onToggleStudentPaidMonth: (studentId: string, monthKey: string) => void;
  onUpdateStudentProfile?: (
    studentId: string,
    updates: { fullName?: string; location?: string; avatarUrl?: string }
  ) => void;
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
  onOpenFullscreenUstad?: () => void;
  onOpenLiveClassroom: () => void;
  onAdminLogout: () => void;
  isDarkMode?: boolean;
  cloudSeeded?: boolean;
  isSeedingCloud?: boolean;
  onSeedDatabase?: () => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  ustad,
  students,
  registeredAccounts,
  queueIds,
  completedList,
  videos,
  courses,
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
  onNextSerial,
  onPublishVideo,
  onToggleVideoStatus,
  onDeleteVideo,
  onPreviewVideo,
  onUpdateSettings,
  onSaveCourseConfig,
  onToggleCourseActive,
  onSelectActiveCourse,
  onAddCourse,
  onApprovePayment,
  onRejectPayment,
  onApproveStudentRegistration,
  onRejectStudentRegistration,
  onToggleStudentMic,
  onToggleStudentCam,
  onPromoteStudent,
  onToggleStudentInQueue,
  onUpdateStudentAyahRange,
  onUpdateStudentPaymentDate,
  onToggleStudentPaidMonth,
  onUpdateStudentProfile,
  onMatchAllStudentsAyahs,
  onMuteAllStudents,
  onUnmuteAllStudents,
  onAddStudent,
  onAddMultipleStudents,
  onRemoveStudent,
  onOpenFullscreenUstad,
  onOpenLiveClassroom,
  onAdminLogout,
  isDarkMode = false,
  cloudSeeded = true,
  isSeedingCloud = false,
  onSeedDatabase,
}) => {
  const [activeSection, setActiveSection] = useState<AdminSectionTab>('live');
  const [showGlobalMap, setShowGlobalMap] = useState<boolean>(false);
  const [regFilter, setRegFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [regSearch, setRegSearch] = useState<string>('');

  const [announcementDraft, setAnnouncementDraft] = useState(settings.announcement);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Add Course Form State
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseSubtitle, setNewCourseSubtitle] = useState('');
  const [newCourseCategory, setNewCourseCategory] =
    useState<CourseCatalogItem['category']>('Tilawat');
  const [newCourseLevel, setNewCourseLevel] =
    useState<CourseCatalogItem['level']>('All Levels');
  const [newCourseSchedule, setNewCourseSchedule] = useState('Mon & Thu · 8:00 PM BST');
  const [newCourseBdt, setNewCourseBdt] = useState(1500);
  const [newCourseUsd, setNewCourseUsd] = useState(15);
  const [newCourseCycle, setNewCourseCycle] =
    useState<CourseCatalogItem['billingCycle']>('Monthly');
  const [newCourseSurahId, setNewCourseSurahId] = useState(67);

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

  // Unified Student Registration Overview & Approval Queue
  const registrationRows = useMemo(() => {
    interface RegRow {
      id: string;
      source: 'account' | 'payment' | 'student';
      fullName: string;
      email: string;
      location: string;
      tierLabel: string;
      isFreePreview: boolean;
      status: 'approved' | 'pending' | 'rejected';
      registeredAt: string;
      inLiveRoster: boolean;
      trxNote?: string;
    }

    const rows: RegRow[] = [];
    const seenKeys = new Set<string>();

    // 1. Pending/Recent Payment Enrollments (highest priority for review)
    for (const pay of paymentRequests) {
      if (pay.paymentType === 'renewal') continue;
      const key = pay.email.trim().toLowerCase() || pay.fullName.trim().toLowerCase();
      seenKeys.add(key);
      const inRoster = students.some(
        (s) => s.fullName.trim().toLowerCase() === pay.fullName.trim().toLowerCase()
      );
      rows.push({
        id: pay.id,
        source: 'payment',
        fullName: pay.fullName,
        email: pay.email,
        location: pay.region.label,
        tierLabel: `${pay.paymentMethod.toUpperCase()} · ${
          pay.currency === 'BDT' ? `৳${pay.amount}` : `$${pay.amount}`
        }`,
        isFreePreview: false,
        status: pay.status,
        registeredAt: pay.submittedAt,
        inLiveRoster: inRoster,
        trxNote: `TrxID: ${pay.transactionId}`,
      });
    }

    // 2. Registered Student Accounts
    for (const acc of registeredAccounts) {
      if (acc.role !== 'student') continue;
      const emailKey = acc.email.trim().toLowerCase();
      const nameKey = acc.fullName.trim().toLowerCase();
      if (seenKeys.has(emailKey) || seenKeys.has(nameKey)) continue;
      seenKeys.add(emailKey);
      seenKeys.add(nameKey);

      const matchedStudent = students.find(
        (s) => s.id === acc.id || s.fullName.trim().toLowerCase() === nameKey
      );
      const tier = matchedStudent?.accessTier ?? acc.accessTier ?? 'paid';
      const status: 'approved' | 'pending' | 'rejected' =
        acc.approvalStatus ??
        matchedStudent?.approvalStatus ??
        (tier === 'free-preview' && !acc.paymentVerified ? 'pending' : 'approved');

      rows.push({
        id: acc.id,
        source: 'account',
        fullName: acc.fullName,
        email: acc.email,
        location: matchedStudent?.location ?? acc.region.label,
        tierLabel: tier === 'free-preview' ? 'Free Preview Signup' : 'Enrolled Student',
        isFreePreview: tier === 'free-preview',
        status,
        registeredAt: acc.registeredAt ?? 'Registered',
        inLiveRoster: Boolean(matchedStudent),
      });
    }

    // 3. Any live roster students not listed above
    for (const st of students) {
      const nameKey = st.fullName.trim().toLowerCase();
      if (seenKeys.has(nameKey)) continue;
      seenKeys.add(nameKey);
      const tier = st.accessTier ?? 'paid';
      rows.push({
        id: st.id,
        source: 'student',
        fullName: st.fullName,
        email: `${st.name.toLowerCase()}@moktabacademy.org`,
        location: st.location,
        tierLabel: tier === 'free-preview' ? 'Free Preview' : 'Enrolled Student',
        isFreePreview: tier === 'free-preview',
        status: st.approvalStatus ?? 'approved',
        registeredAt: st.lastPaymentDate ? `Paid ${st.lastPaymentDate}` : 'Active Roster',
        inLiveRoster: true,
      });
    }

    const order: Record<'pending' | 'approved' | 'rejected', number> = {
      pending: 0,
      approved: 1,
      rejected: 2,
    };
    return rows.sort((a, b) => order[a.status] - order[b.status]);
  }, [paymentRequests, registeredAccounts, students]);

  const regStats = useMemo(() => {
    const total = registrationRows.length;
    const approved = registrationRows.filter((r) => r.status === 'approved').length;
    const pending = registrationRows.filter((r) => r.status === 'pending').length;
    const freePreview = registrationRows.filter((r) => r.isFreePreview).length;
    return { total, approved, pending, freePreview };
  }, [registrationRows]);

  const filteredRegistrationRows = useMemo(() => {
    const q = regSearch.trim().toLowerCase();
    return registrationRows.filter((row) => {
      if (regFilter !== 'all' && row.status !== regFilter) return false;
      if (
        q &&
        !row.fullName.toLowerCase().includes(q) &&
        !row.email.toLowerCase().includes(q) &&
        !row.location.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [registrationRows, regFilter, regSearch]);

  const showFlash = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 3200);
  };

  const queuedStudents = useMemo(
    () =>
      queueIds
        .map((id) => students.find((s) => s.id === id))
        .filter((s): s is StudentParticipant => Boolean(s)),
    [queueIds, students]
  );

  const handleUstadPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showFlash('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      showFlash('Ustad profile photo must be 4 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const compact = await compressAvatarDataUrl(reader.result);
        onUpdateUstadProfile({ avatarUrl: compact || reader.result });
        showFlash('Ustad profile photo updated across MoktabAcademy.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStudentRowPhotoUpload = (
    studentId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !onUpdateStudentProfile) return;
    if (!file.type.startsWith('image/') || file.size > 4 * 1024 * 1024) {
      showFlash('Please select an image file under 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const compact = await compressAvatarDataUrl(reader.result);
        onUpdateStudentProfile(studentId, { avatarUrl: compact || reader.result });
        showFlash('Student profile picture updated.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) return;
    onAddCourse({
      title: newCourseTitle.trim(),
      subtitle:
        newCourseSubtitle.trim() ||
        'Guided live Tajweed, tilawat & memorization check with Ustad.',
      category: newCourseCategory,
      level: newCourseLevel,
      schedule: newCourseSchedule.trim() || 'Flexible Weekly Schedule',
      priceBdt: Math.max(0, newCourseBdt),
      priceUsd: Math.max(0, newCourseUsd),
      billingCycle: newCourseCycle,
      featuredSurahId: newCourseSurahId,
      instructorName: ustad.name,
      isActive: true,
    });
    setNewCourseTitle('');
    setNewCourseSubtitle('');
    showFlash('New course added to MoktabAcademy All Courses grid.');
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
      <section className="surface-3d-emerald rounded-2xl p-4 sm:p-5 bg-emerald-950 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white border border-amber-400/30 shadow-[0_18px_36px_-14px_rgba(6,78,59,0.5)]">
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

        {!cloudSeeded && onSeedDatabase && (
          <div className="mt-3 px-4 py-3 rounded-xl bg-amber-500/15 border border-amber-400/40 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-amber-100">
              <strong className="font-bold">Cloud Database Ready:</strong> Push MoktabAcademy&rsquo;s starter courses, lesson videos, and student roster to Firestore so all devices sync live.
            </div>
            <button
              type="button"
              disabled={isSeedingCloud}
              onClick={() => void onSeedDatabase()}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 text-xs font-bold shrink-0 disabled:opacity-50"
            >
              {isSeedingCloud ? 'Syncing to Cloud...' : 'Initialize Cloud Database'}
            </button>
          </div>
        )}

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
        className="surface-3d rounded-2xl p-1.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5"
      >
        {(
          [
            {
              id: 'live',
              label: 'Live Class & Quran',
              icon: BookOpen,
              badge: `${students.length} Live`,
            },
            {
              id: 'registrations',
              label: 'Registrations',
              icon: UserCheck,
              badge:
                regStats.pending > 0
                  ? `${regStats.pending} Pending`
                  : `${regStats.total} Total`,
            },
            {
              id: 'courses',
              label: 'All Courses',
              icon: LayoutGrid,
              badge: `${courses.filter((c) => c.isActive).length}/${courses.length}`,
            },
            {
              id: 'progress',
              label: 'Progress & Map',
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

      {/* Compact Registration Overview Quick Banner on Live Tab */}
      {activeSection === 'live' && regStats.pending > 0 && (
        <div className="rounded-2xl px-4 py-3 bg-amber-50 dark:bg-amber-950/45 border border-amber-300/80 dark:border-amber-500/35 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-950 dark:text-amber-100">
            <UserCheck className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <span>
              <strong>Registration Overview:</strong>{' '}
              <span className="font-mono-tabular">{regStats.pending}</span> student registration
              {regStats.pending === 1 ? '' : 's'} awaiting Ustad approval ({regStats.approved} approved · {regStats.total} total registered)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('registrations')}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <span>Review &amp; Approve Students</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* SECTION 1 (DEFAULT): LIVE CLASS ROW, SURAH/AYAH & MEMORIZATION CONTROL */}
      {activeSection === 'live' && (
        <div className="flex flex-col gap-5">
          {/* Live Classroom Row & Next Person Control Strip */}
          <section className="rounded-2xl p-4 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white border border-amber-400/30 shadow-md flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold flex items-center gap-2 text-amber-200">
                  <Users className="w-4 h-4 text-amber-300" />
                  <span>Live Classroom Recitation Row ({queuedStudents.length} In Row)</span>
                </h2>
                <p className="text-[11px] text-emerald-100/85 mt-0.5">
                  Students lined up in sequence — click any student to spotlight or press Next Person to advance the row
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onOpenFullscreenUstad && (
                  <button
                    type="button"
                    onClick={onOpenFullscreenUstad}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white flex items-center gap-1.5"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
                    <span>Full Screen Ustad</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onNextSerial}
                  disabled={queuedStudents.length === 0}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 text-xs font-bold flex items-center gap-1.5 shadow-md disabled:opacity-45"
                >
                  <span>Next Person in Row</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {queuedStudents.length > 0 ? (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1 thin-scrollbar">
                {queuedStudents.map((st, idx) => {
                  const isLive = idx === 0;
                  const isNext = idx === 1;
                  return (
                    <div
                      key={st.id}
                      className={`rounded-xl px-3 py-2 border flex items-center gap-2.5 shrink-0 ${
                        isLive
                          ? 'bg-emerald-700 border-amber-400 text-white shadow-sm'
                          : isNext
                          ? 'bg-white/15 border-amber-300/40 text-amber-100'
                          : 'bg-white/5 border-white/15 text-emerald-100'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onPromoteStudent(st.id)}
                        className="flex items-center gap-2 text-left"
                        title={isLive ? 'Currently reciting' : `Move ${st.fullName} to #1`}
                      >
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold font-mono-tabular ${
                            isLive
                              ? 'bg-amber-400 text-emerald-950'
                              : 'bg-black/30 text-amber-200'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <div>
                          <p className="text-xs font-bold whitespace-nowrap">{st.fullName}</p>
                          <p className="text-[10px] opacity-80">
                            {isLive
                              ? 'Reciting Now'
                              : isNext
                              ? 'Up Next'
                              : `Ayah ${st.targetAyahStart}–${st.targetAyahEnd}`}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleStudentMic(st.id)}
                        className={`p-1.5 rounded-lg border ${
                          st.isMuted
                            ? 'bg-red-500/20 border-red-400/40 text-rose-200'
                            : 'bg-emerald-500/20 border-emerald-300/40 text-emerald-100'
                        }`}
                        title={st.isMuted ? 'Unmute student' : 'Mute student'}
                      >
                        {st.isMuted ? (
                          <MicOff className="w-3 h-3" />
                        ) : (
                          <Mic className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-emerald-200/80">
                Queue is empty. Add or queue students from the roster below.
              </p>
            )}
          </section>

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

              {/* Student Memorization Verification Display Mode */}
              <div className="rounded-xl p-3 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20 flex flex-wrap items-center justify-between gap-2.5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
                    <Focus className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Student Memorization Check Mode</span>
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    If a student gets stuck on any Ayah, isolate that specific Ayah or show the whole Surah
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center p-0.5 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateSettings({ quranViewMode: 'whole-surah' });
                        showFlash('Student Dashboard & Mushaf now show the Whole Surah.');
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        (settings.quranViewMode ?? 'whole-surah') === 'whole-surah'
                          ? 'bg-emerald-800 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Whole Surah
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateSettings({ quranViewMode: 'single-ayah' });
                        showFlash(
                          `Student view isolated to Ayah #${clampedActiveAyah} for stuck-help recall.`
                        );
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        settings.quranViewMode === 'single-ayah'
                          ? 'bg-amber-500 text-emerald-950 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Only Ayah #{clampedActiveAyah} (Stuck Help)
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        hideTranslationForMemorization:
                          !settings.hideTranslationForMemorization,
                      })
                    }
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1 ${
                      settings.hideTranslationForMemorization
                        ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border-amber-400/50'
                        : 'bg-white dark:bg-[#0D211B] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-emerald-400/20'
                    }`}
                  >
                    {settings.hideTranslationForMemorization ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {settings.hideTranslationForMemorization
                        ? 'Meaning Hidden (Test)'
                        : 'Hide Meaning'}
                    </span>
                  </button>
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
                          <div className="flex items-center gap-2.5">
                            <div className="relative w-9 h-9 rounded-xl overflow-hidden bg-emerald-900 text-amber-200 border border-amber-400/40 shrink-0 flex items-center justify-center font-bold text-xs">
                              {student.avatarUrl ? (
                                <img
                                  src={student.avatarUrl}
                                  alt={student.fullName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span>{student.name.charAt(0)}</span>
                              )}
                              {onUpdateStudentProfile && (
                                <label
                                  title={`Upload photo for ${student.fullName}`}
                                  className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity"
                                >
                                  <Camera className="w-3.5 h-3.5 text-white" />
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                      handleStudentRowPhotoUpload(student.id, e)
                                    }
                                    className="hidden"
                                  />
                                </label>
                              )}
                            </div>
                            <div className="min-w-0">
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
                            </div>
                          </div>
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

          {/* Compact Ustad Profile, Photo Upload & Mic/Cam Quick Bar */}
          <section className="surface-3d rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 min-w-0 flex-1">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-950 border border-amber-500/50 shrink-0">
                <img
                  src={ustad.avatarUrl}
                  alt={ustad.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[center_58%]"
                />
              </div>
              <label className="btn-3d-tactile px-3 py-2 rounded-xl text-xs font-semibold text-emerald-950 dark:text-emerald-100 flex items-center gap-1.5 cursor-pointer shrink-0">
                <Camera className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Upload Ustad Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUstadPhotoUpload}
                  className="hidden"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 min-w-[220px]">
                <input
                  type="text"
                  value={ustad.name}
                  onChange={(e) => onUpdateUstadProfile({ name: e.target.value })}
                  aria-label="Ustad Display Name"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  value={ustad.title}
                  onChange={(e) => onUpdateUstadProfile({ title: e.target.value })}
                  aria-label="Ustad Title"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onOpenFullscreenUstad && (
                <button
                  type="button"
                  onClick={onOpenFullscreenUstad}
                  className="btn-3d-emerald px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Full Screen Video</span>
                </button>
              )}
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

      {/* SECTION 1B: STUDENT REGISTRATION OVERVIEW & APPROVALS */}
      {activeSection === 'registrations' && (
        <div className="flex flex-col gap-5">
          {/* Registration Overview KPI Strip */}
          <section
            aria-label="Registration Overview"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3.5"
          >
            <div className="surface-3d rounded-2xl p-4 flex flex-col justify-between gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Total Registrations
                </span>
                <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              </div>
              <p className="text-2xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100">
                {regStats.total}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                All enrolled &amp; signed-up students
              </p>
            </div>

            <div className="surface-3d rounded-2xl p-4 flex flex-col justify-between gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Approved Students
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="text-2xl font-bold font-mono-tabular text-emerald-800 dark:text-emerald-300">
                {regStats.approved}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Verified for live classroom access
              </p>
            </div>

            <div className="surface-3d rounded-2xl p-4 flex flex-col justify-between gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Pending Approval
                </span>
                <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <p className="text-2xl font-bold font-mono-tabular text-amber-700 dark:text-amber-300">
                {regStats.pending}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Awaiting Ustad verification
              </p>
            </div>

            <div className="surface-3d rounded-2xl p-4 flex flex-col justify-between gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Free Preview Tier
                </span>
                <Eye className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              </div>
              <p className="text-2xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100">
                {regStats.freePreview}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Unpaid preview accounts
              </p>
            </div>
          </section>

          {/* Student Approval Queue & Directory */}
          <section className="surface-3d rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>Student Registration Overview &amp; Approval</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Review new student signups and payment enrollments, and approve or reject classroom admission
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={regSearch}
                    onChange={(e) => setRegSearch(e.target.value)}
                    placeholder="Search student, email, region..."
                    className="pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20">
                  {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setRegFilter(f)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition-colors ${
                        regFilter === f
                          ? 'bg-emerald-900 dark:bg-emerald-700 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredRegistrationRows.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-emerald-400/20 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No student registrations match this filter.
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-emerald-400/20 overflow-x-auto bg-white dark:bg-[#081511]">
                <table className="w-full text-left border-collapse min-w-[780px]">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#0C1D17] border-b border-slate-200 dark:border-emerald-400/15 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-3.5">Student &amp; Email</th>
                      <th className="py-2.5 px-2.5">Region</th>
                      <th className="py-2.5 px-2.5">Plan / Verification</th>
                      <th className="py-2.5 px-2.5">Status</th>
                      <th className="py-2.5 px-3.5 text-right">Approval Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-emerald-400/10 text-xs">
                    {filteredRegistrationRows.map((row) => (
                      <tr
                        key={`${row.source}-${row.id}`}
                        className="hover:bg-emerald-950/[0.02] dark:hover:bg-emerald-400/[0.04]"
                      >
                        <td className="py-3 px-3.5">
                          <p className="font-bold text-slate-900 dark:text-slate-100">
                            {row.fullName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {row.email}
                          </p>
                        </td>

                        <td className="py-3 px-2.5 text-slate-700 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                            <span>{row.location}</span>
                          </span>
                        </td>

                        <td className="py-3 px-2.5">
                          <p className="font-semibold text-emerald-950 dark:text-emerald-200">
                            {row.tierLabel}
                          </p>
                          <p className="text-[10px] font-mono-tabular text-slate-500 dark:text-slate-400">
                            {row.trxNote ? `${row.trxNote} · ` : ''}
                            {row.registeredAt}
                          </p>
                        </td>

                        <td className="py-3 px-2.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                              row.status === 'approved'
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                                : row.status === 'rejected'
                                ? 'bg-red-100 dark:bg-rose-950 text-red-800 dark:text-rose-300'
                                : 'bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-300'
                            }`}
                          >
                            {row.status === 'approved'
                              ? 'Approved'
                              : row.status === 'rejected'
                              ? 'Rejected'
                              : 'Pending Approval'}
                          </span>
                        </td>

                        <td className="py-3 px-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {row.status !== 'approved' && (
                              <button
                                type="button"
                                onClick={() => {
                                  onApproveStudentRegistration(row.id, row.source);
                                  showFlash(
                                    `Approved ${row.fullName} for full MoktabAcademy classroom access.`
                                  );
                                }}
                                className="btn-3d-emerald px-3 py-1.5 rounded-lg text-[11px] font-bold text-white flex items-center gap-1 whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Approve Student</span>
                              </button>
                            )}
                            {row.status !== 'rejected' && (
                              <button
                                type="button"
                                onClick={() => {
                                  onRejectStudentRegistration(row.id, row.source);
                                  showFlash(`Updated ${row.fullName} status to Rejected.`);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-red-50 dark:bg-rose-950/50 hover:bg-red-100 dark:hover:bg-rose-900/60 border border-red-200 dark:border-rose-500/35 text-red-700 dark:text-rose-300 text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>{row.status === 'approved' ? 'Pause' : 'Reject'}</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* SECTION 2: ALL COURSES MANAGEMENT & GRID */}
      {activeSection === 'courses' && (
        <div className="flex flex-col gap-5">
          <section className="surface-3d rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>All MoktabAcademy Courses ({courses.length})</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Activate a course for your live circle or add new Tajweed, Hifz, and Qaida courses
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                Active Course: <strong>{courseConfig.courseTitle}</strong>
              </span>
            </div>

            {/* Courses Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courses.map((course) => {
                const isCurrentActive =
                  course.title.toLowerCase() === courseConfig.courseTitle.toLowerCase();
                const surahMeta = SURAH_CATALOG.find(
                  (s) => s.id === course.featuredSurahId
                );
                return (
                  <div
                    key={course.id}
                    className={`rounded-2xl p-4 border flex flex-col justify-between gap-3 transition-all ${
                      isCurrentActive
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/60 border-amber-400/70 shadow-sm'
                        : 'bg-white dark:bg-[#081511] border-slate-200 dark:border-emerald-400/20'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 text-[10px] font-bold uppercase">
                          {course.category} · {course.level}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                            course.isActive
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {course.isActive ? 'Open' : 'Paused'}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                        {course.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                        {course.subtitle}
                      </p>
                      <div className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
                        <p>
                          Focus:{' '}
                          <strong className="text-emerald-900 dark:text-emerald-200">
                            {surahMeta ? `${surahMeta.id}. ${surahMeta.name}` : 'Selected Surah'}
                          </strong>
                        </p>
                        <p>Schedule: {course.schedule}</p>
                        <p className="font-mono-tabular font-bold text-amber-800 dark:text-amber-300">
                          ৳{course.priceBdt} BDT / ${course.priceUsd} USD · {course.billingCycle}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 dark:border-emerald-400/15 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectActiveCourse(course);
                          showFlash(
                            `Switched active live course to "${course.title}" and synced its Surah.`
                          );
                        }}
                        className={`flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-bold ${
                          isCurrentActive
                            ? 'bg-amber-500 text-emerald-950'
                            : 'btn-3d-emerald text-white'
                        }`}
                      >
                        {isCurrentActive ? 'Active Live Course' : 'Set Active Live'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleCourseActive(course.id)}
                        className="btn-3d-tactile px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                      >
                        {course.isActive ? 'Pause' : 'Enable'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add New Course Form */}
            <form
              onSubmit={handleCreateCourse}
              className="rounded-2xl p-4 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20 flex flex-col gap-3"
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Add New Course to All Courses Grid</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  required
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  placeholder="Course title (e.g., Juz Amma Hifz Intensive)"
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
                <select
                  value={newCourseCategory}
                  onChange={(e) =>
                    setNewCourseCategory(
                      e.target.value as CourseCatalogItem['category']
                    )
                  }
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="Tilawat">Tilawat</option>
                  <option value="Hifz">Hifz</option>
                  <option value="Tajweed">Tajweed</option>
                  <option value="Qaida">Qaida</option>
                  <option value="Maqam">Maqam</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <input
                  type="text"
                  value={newCourseSubtitle}
                  onChange={(e) => setNewCourseSubtitle(e.target.value)}
                  placeholder="Short description..."
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
                <select
                  value={newCourseSurahId}
                  onChange={(e) => setNewCourseSurahId(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                >
                  {SURAH_CATALOG.map((s) => (
                    <option key={s.id} value={s.id}>
                      Surah {s.id}. {s.name}
                    </option>
                  ))}
                </select>
                <select
                  value={newCourseLevel}
                  onChange={(e) =>
                    setNewCourseLevel(e.target.value as CourseCatalogItem['level'])
                  }
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="All Levels">All Levels</option>
                </select>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-center">
                <input
                  type="text"
                  value={newCourseSchedule}
                  onChange={(e) => setNewCourseSchedule(e.target.value)}
                  placeholder="Schedule"
                  className="col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
                <input
                  type="number"
                  min={0}
                  value={newCourseBdt}
                  onChange={(e) => setNewCourseBdt(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="BDT ৳"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs font-mono-tabular text-slate-900 dark:text-slate-100"
                />
                <input
                  type="number"
                  min={0}
                  value={newCourseUsd}
                  onChange={(e) => setNewCourseUsd(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="USD $"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs font-mono-tabular text-slate-900 dark:text-slate-100"
                />
                <select
                  value={newCourseCycle}
                  onChange={(e) =>
                    setNewCourseCycle(
                      e.target.value === 'Full Course' ? 'Full Course' : 'Monthly'
                    )
                  }
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="Monthly">Monthly</option>
                  <option value="Full Course">Full Course</option>
                </select>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="btn-3d-emerald px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Course</span>
                </button>
              </div>
            </form>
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
