/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CreditCard,
  LayoutGrid,
  ListOrdered,
  MapPin,
  Megaphone,
  Trophy,
  Video,
} from 'lucide-react';
import { AdminAuthGate } from './components/AdminAuthGate';
import { AdminDashboard } from './components/AdminDashboard';
import { AllCoursesModal } from './components/AllCoursesModal';
import { AuthModal } from './components/AuthModal';
import { BottomDock } from './components/BottomDock';
import {
  AudioTestModal,
  LeaveClassModal,
  TajweedGuideModal,
} from './components/ClassroomModals';
import { DigitalMushaf } from './components/DigitalMushaf';
import { PublishedVideosModal } from './components/PublishedVideosModal';
import { RecitationQueue } from './components/RecitationQueue';
import { StudentDashboard } from './components/StudentDashboard';
import { TopBar } from './components/TopBar';
import { UstadAdminModal } from './components/UstadAdminModal';
import { UstadFullscreenModal } from './components/UstadFullscreenModal';
import { VideoStage } from './components/VideoStage';
import {
  INITIAL_COURSES,
  INITIAL_STUDENTS,
  INITIAL_TILAWAT_GOALS,
  INITIAL_USTAD,
} from './data/classroomData';
import { loadSurahById, SURAHS, SURAH_CATALOG } from './data/quranData';
import {
  AdminAuthStatus,
  AuthUserAccount,
  ClassroomSettings,
  CompletedRecitation,
  CourseCatalogItem,
  CourseConfig,
  FeedbackNotification,
  MobilePanelTab,
  PaymentEnrollmentRequest,
  PublishedVideo,
  RoleMode,
  StudentParticipant,
  StudentRegion,
  StudentTilawatGoal,
  SurahData,
  TajweedStamp,
  TranslationLang,
  UstadProfile,
  WorkspaceView,
} from './types/classroom';
import { getMonthKey, getTodayIso } from './utils/paymentStatus';
import { isVideoVisibleToStudent } from './utils/videoAccess';

const INITIAL_VIDEOS: PublishedVideo[] = [
  {
    id: 'vid-kawthar-ustad',
    title: 'Surah Al-Kawthar (1–3) — Humming & Cadence Practice by Ustad',
    surahName: 'Surah Al-Kawthar',
    ayahRange: 'Verses 1–3',
    duration: '00:27',
    publishedAt: 'Today · Featured Lesson',
    status: 'published',
    sourceType: 'upload',
    videoUrl: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_2.18.58_PM_1726d0ce.mp4',
    notes:
      'Ustad assigned Surah Al-Kawthar with calm humming cadence practice ("একটা সূরা দিলাম, ভালো করে জপে জপে হামিংটাকে প্র্যাকটিস করে আসবে ইনশাআল্লাহ").',
    audienceType: 'all',
    allowFreePreview: true,
  },
  {
    id: 'vid-fatiha-mashq-ustad',
    title: 'Surah Al-Fatihah (1–7) — Live Class Mashq & Madd Vocal Drill',
    surahName: 'Surah Al-Fatihah',
    ayahRange: 'Verses 1–7',
    duration: '04:50',
    publishedAt: 'Today · Live Class Mashq',
    status: 'published',
    sourceType: 'upload',
    videoUrl: '/assets/aistudio/WhatsApp_Video_2026-11-25_at_10.05.04_PM_198eff69.mp4',
    notes:
      'Ustad leads the full classroom in call-and-response Mashq recitation of Surah Al-Fatihah with breath control and Madd elongation.',
    audienceType: 'paid-only',
    allowFreePreview: false,
  },
  {
    id: 'vid-nahawand-ustad',
    title: 'Maqam Nahawand & Ta’awwudh / Bismillah Practice by Ustad',
    surahName: 'Ta’awwudh & Bismillah',
    ayahRange: 'Maqam Scale & Opening',
    duration: '00:50',
    publishedAt: 'Today · Tajweed & Maqam',
    status: 'published',
    sourceType: 'upload',
    videoUrl: '/assets/aistudio/WhatsApp_Video_2026-11-29_at_6.08.45_AM_bcba8d67.mp4',
    notes:
      'Ustad demonstrates Maqam Nahawand vocal scale transitions before Ta’awwudh and Bismillah ("ভালো করে বেশি বেশি জপে জপে পড়ে আসবেন ইনশাআল্লাহ").',
    audienceType: 'all',
    allowFreePreview: true,
  },
  {
    id: 'vid-mulk-intro',
    title: 'Surah Al-Mulk (1–4) — Qalqalah & Ghunnah Demonstration',
    surahName: 'Surah Al-Mulk',
    ayahRange: 'Verses 1–4',
    duration: '08:24',
    publishedAt: 'Today · 08:05 AM',
    status: 'published',
    sourceType: 'recording',
    notes:
      'Listen closely to the echoing Qalqalah on بْ in Liyabluwakum (Ayah 2) and full 2-count Ghunnah in Ayah 4.',
    audienceType: 'paid-only',
    allowFreePreview: false,
  },
];

const SEED_ACCOUNTS: AuthUserAccount[] = [
  {
    id: 'student-amina',
    fullName: 'Amina Rahman',
    email: 'amina@moktabacademy.org',
    role: 'student',
    region: { label: 'Dhaka, Bangladesh', lat: 23.8103, lng: 90.4125 },
    paymentVerified: true,
    accessTier: 'paid',
    approvalStatus: 'approved',
    registeredAt: 'Enrolled · Verified',
  },
  {
    id: 'student-tariq',
    fullName: 'Tariq Hassan',
    email: 'tariq@moktabacademy.org',
    role: 'student',
    region: { label: 'London, United Kingdom', lat: 51.5072, lng: -0.1276 },
    paymentVerified: true,
    accessTier: 'paid',
    approvalStatus: 'approved',
    registeredAt: 'Enrolled · Verified',
  },
  {
    id: 'ustad-main',
    fullName: 'Ustad (Hifz & Tajweed)',
    email: 'ustad@moktabacademy.org',
    role: 'ustad',
    region: { label: 'Dhaka, Bangladesh', lat: 23.8103, lng: 90.4125 },
    approvalStatus: 'approved',
  },
  {
    id: 'student-yusuf',
    fullName: 'Yusuf Siddiqui',
    email: 'yusuf@moktabacademy.org',
    role: 'student',
    region: { label: 'Toronto, Canada', lat: 43.6532, lng: -79.3832 },
    paymentVerified: true,
    accessTier: 'paid',
    approvalStatus: 'approved',
    registeredAt: 'Enrolled · Verified',
  },
  {
    id: 'reg-mahmudul',
    fullName: 'Mahmudul Hasan',
    email: 'mahmudul@moktabacademy.org',
    role: 'student',
    region: { label: 'Chattogram, Bangladesh', lat: 22.3569, lng: 91.7832 },
    paymentVerified: false,
    accessTier: 'free-preview',
    approvalStatus: 'pending',
    registeredAt: 'Today · New Signup',
  },
  {
    id: 'reg-nusrat',
    fullName: 'Nusrat Jahan',
    email: 'nusrat@moktabacademy.org',
    role: 'student',
    region: { label: 'Sylhet, Bangladesh', lat: 24.8949, lng: 91.8687 },
    paymentVerified: false,
    accessTier: 'free-preview',
    approvalStatus: 'pending',
    registeredAt: 'Today · New Signup',
  },
];

const DEFAULT_COURSE_CONFIG: CourseConfig = {
  courseTitle: 'Live Quran Tilawat & Tajweed Circle',
  priceBdt: 1500,
  priceUsd: 15,
  billingCycle: 'Monthly',
  requirePaymentToJoin: true,
  autoApproveVerifiedTrx: false,
  singlePaymentMethodOnly: false,
  primaryPaymentMethod: 'bkash',
  paymentMethods: {
    bkashEnabled: true,
    bkashNumber: '01711-000000 (Personal / Send Money)',
    nagadEnabled: true,
    nagadNumber: '01811-000000 (Personal / Send Money)',
    rocketEnabled: true,
    rocketNumber: '01911-000000-1 (DBBL Rocket)',
    cardEnabled: true,
    bankDetails: 'Islami Bank Bangladesh · A/C 2050-1122-3344',
  },
};

export default function App() {
  const [role, setRole] = useState<RoleMode>('ustad');
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>('classroom');
  const [ustad, setUstad] = useState<UstadProfile>(INITIAL_USTAD);
  const [students, setStudents] = useState<StudentParticipant[]>(INITIAL_STUDENTS);

  // Server-backed Admin Authentication (Bearer token held strictly in memory)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminAuthStatus>({
    hasConfiguredAdmin: false,
    isAuthenticated: false,
    envOverrideActive: false,
  });

  // Course Catalog, Pricing, Payment Methods & Pending Enrollment Queue
  const [courses, setCourses] = useState<CourseCatalogItem[]>(INITIAL_COURSES);
  const [courseConfig, setCourseConfig] = useState<CourseConfig>(
    DEFAULT_COURSE_CONFIG
  );
  const [pendingPaymentCount, setPendingPaymentCount] = useState<number>(2);
  const [paymentRequests, setPaymentRequests] = useState<
    PaymentEnrollmentRequest[]
  >([]);

  // Auth & Region Accounts
  const [registeredAccounts, setRegisteredAccounts] = useState<AuthUserAccount[]>(() => {
    try {
      const saved = localStorage.getItem('nuralquran_accounts_v1');
      return saved ? (JSON.parse(saved) as AuthUserAccount[]) : SEED_ACCOUNTS;
    } catch {
      return SEED_ACCOUNTS;
    }
  });
  const [currentUser, setCurrentUser] = useState<AuthUserAccount | null>(() => {
    try {
      const saved = localStorage.getItem('nuralquran_current_user_v1');
      return saved ? (JSON.parse(saved) as AuthUserAccount) : null;
    } catch {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('signup');

  // Google Maps Demo Quota Exceeded Banner State
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState<boolean>(false);

  // Mobile/cell-phone responsive workspace tab switcher (< lg)
  const [mobileTab, setMobileTab] = useState<MobilePanelTab>('mushaf');

  // Recitation serial queue ordered by student IDs; index 0 is Serial #1 (Reciting Now)
  const [queueIds, setQueueIds] = useState<string[]>(() =>
    INITIAL_STUDENTS.map((s) => s.id)
  );
  const [completedList, setCompletedList] = useState<CompletedRecitation[]>([]);
  const [turnStampsMap, setTurnStampsMap] = useState<Record<string, TajweedStamp[]>>({});
  const [liveStampCounts, setLiveStampCounts] = useState({
    mashallah: 0,
    madd: 0,
    ghunnah: 0,
    repeat: 0,
  });

  // Daily Tilawat Goals & Leaderboard state per student
  const [tilawatGoals, setTilawatGoals] =
    useState<Record<string, StudentTilawatGoal>>(INITIAL_TILAWAT_GOALS);

  // Default previewed student when viewing Student Dashboard: Amina (#2 — UP NEXT!)
  const [previewStudentId, setPreviewStudentId] = useState<string>('student-amina');

  // Mushaf state (supports all 114 Surahs loaded on demand)
  const [selectedSurahId, setSelectedSurahId] = useState<number>(67);
  const [loadedSurahs, setLoadedSurahs] = useState<Record<number, SurahData>>(() => {
    const initial: Record<number, SurahData> = {};
    for (const s of SURAHS) {
      initial[s.id] = s;
    }
    return initial;
  });
  const [loadedFullSurahIds, setLoadedFullSurahIds] = useState<Record<number, boolean>>({});
  const [isLoadingSurah, setIsLoadingSurah] = useState<boolean>(false);
  const [activeAyah, setActiveAyah] = useState<number>(1);
  const [translationLang, setTranslationLang] = useState<TranslationLang>('en');
  const [tajweedEnabled, setTajweedEnabled] = useState<boolean>(true);
  const [fontScale, setFontScale] = useState<number>(1);

  // Recording, Published Videos & Ustad Admin Controls
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [videos, setVideos] = useState<PublishedVideo[]>(INITIAL_VIDEOS);
  const [classroomSettings, setClassroomSettings] = useState<ClassroomSettings>({
    queueLocked: false,
    autoMuteStudents: false,
    allowStudentCameras: true,
    studentQuranLocked: true,
    quranViewMode: 'whole-surah',
    hideTranslationForMemorization: false,
    announcement: '',
  });

  // Modals & Banners
  const [latestFeedback, setLatestFeedback] = useState<FeedbackNotification | null>(null);
  const [isScreenSharing, setIsScreenSharing] = useState<boolean>(false);
  const [tajweedGuideOpen, setTajweedGuideOpen] = useState<boolean>(false);
  const [audioTestOpen, setAudioTestOpen] = useState<boolean>(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState<boolean>(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState<boolean>(false);
  const [videosModalOpen, setVideosModalOpen] = useState<boolean>(false);
  const [allCoursesOpen, setAllCoursesOpen] = useState<boolean>(false);
  const [fullscreenUstadOpen, setFullscreenUstadOpen] = useState<boolean>(false);
  const [previewVideoItem, setPreviewVideoItem] = useState<PublishedVideo | null>(null);
  const [hasLeftClass, setHasLeftClass] = useState<boolean>(false);

  // Session live clock (starts at 24m 18s)
  const [sessionSeconds, setSessionSeconds] = useState<number>(24 * 60 + 18);

  // Dark mode theme toggle state synced with <html class="dark"> & localStorage
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
        return true;
      }
      return localStorage.getItem('nuralquran_theme_v1') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', isDarkMode);
    }
    try {
      localStorage.setItem('nuralquran_theme_v1', isDarkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDarkMode]);

  useEffect(() => {
    const handleQuotaEvent = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaEvent);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaEvent);
  }, []);

  // Hydrate public course price/payment config and admin lock status
  useEffect(() => {
    let active = true;
    const loadInitialServerState = async () => {
      try {
        const [courseRes, statusRes] = await Promise.all([
          fetch('/api/course/public'),
          fetch('/api/admin/status'),
        ]);
        if (!active) return;
        if (courseRes.ok) {
          const cData = (await courseRes.json()) as {
            config?: CourseConfig;
            pendingCount?: number;
          };
          if (cData.config) setCourseConfig(cData.config);
          if (typeof cData.pendingCount === 'number') {
            setPendingPaymentCount(cData.pendingCount);
          }
        }
        if (statusRes.ok) {
          const sData = (await statusRes.json()) as AdminAuthStatus;
          setAdminStatus(sData);
        }
      } catch {
        // Keep local defaults if offline
      }
    };
    void loadInitialServerState();
    return () => {
      active = false;
    };
  }, []);

  // Hydrate payment verification queue once admin unlocks
  useEffect(() => {
    if (!adminToken) {
      setPaymentRequests([]);
      return;
    }
    let active = true;
    const loadPayments = async () => {
      try {
        const res = await fetch('/api/admin/payments', {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (!active) return;
        if (res.status === 401) {
          setAdminToken(null);
          setAdminStatus((prev) => ({ ...prev, isAuthenticated: false }));
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as {
            payments?: PaymentEnrollmentRequest[];
          };
          if (Array.isArray(data.payments)) {
            setPaymentRequests(data.payments);
            setPendingPaymentCount(
              data.payments.filter((p) => p.status === 'pending').length
            );
          }
        }
      } catch {
        // Ignore transient network errors
      }
    };
    void loadPayments();
    return () => {
      active = false;
    };
  }, [adminToken]);

  useEffect(() => {
    try {
      localStorage.setItem('nuralquran_accounts_v1', JSON.stringify(registeredAccounts));
    } catch {
      // Ignore storage failures
    }
  }, [registeredAccounts]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('nuralquran_current_user_v1', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('nuralquran_current_user_v1');
      }
    } catch {
      // Ignore storage failures
    }
  }, [currentUser]);

  useEffect(() => {
    if (hasLeftClass) return;
    const interval = setInterval(() => {
      setSessionSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [hasLeftClass]);

  // Recording live timer
  useEffect(() => {
    if (!isRecording || hasLeftClass) return;
    const interval = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording, hasLeftClass]);

  // Dynamically load the complete Surah data from /data/surahs/{id}.json (all 114 Surahs)
  useEffect(() => {
    if (loadedFullSurahIds[selectedSurahId]) return;
    let active = true;
    setIsLoadingSurah(true);
    void loadSurahById(selectedSurahId).then((data) => {
      if (!active) return;
      if (data) {
        setLoadedSurahs((prev) => ({ ...prev, [selectedSurahId]: data }));
        setLoadedFullSurahIds((prev) => ({ ...prev, [selectedSurahId]: true }));
      }
      setIsLoadingSurah(false);
    });
    return () => {
      active = false;
    };
  }, [selectedSurahId, loadedFullSurahIds]);

  const selectedSurah = useMemo<SurahData>(() => {
    if (loadedSurahs[selectedSurahId]) {
      return loadedSurahs[selectedSurahId];
    }
    const meta = SURAH_CATALOG.find((item) => item.id === selectedSurahId);
    if (meta) {
      return {
        id: meta.id,
        name: meta.name,
        arabicName: meta.arabicName,
        meaning: meta.meaning,
        revelationPlace: meta.revelationPlace,
        lessonRangeLabel: meta.lessonRangeLabel,
        ayahs: [],
      };
    }
    return SURAHS[0];
  }, [loadedSurahs, selectedSurahId]);

  const activeReciterId = queueIds.length > 0 ? queueIds[0] : null;
  const activeReciter = useMemo(
    () => students.find((s) => s.id === activeReciterId) ?? null,
    [students, activeReciterId]
  );

  const publishedVideos = useMemo(
    () => videos.filter((v) => v.status === 'published'),
    [videos]
  );

  const selectedSurahMaxAyah = useMemo(() => {
    if (selectedSurah.ayahs.length > 0) return selectedSurah.ayahs.length;
    return SURAH_CATALOG.find((s) => s.id === selectedSurahId)?.ayahCount ?? 30;
  }, [selectedSurah, selectedSurahId]);

  useEffect(() => {
    if (
      selectedSurah.ayahs.length > 0 &&
      !selectedSurah.ayahs.some((a) => a.number === activeAyah)
    ) {
      setActiveAyah(selectedSurah.ayahs[0]?.number ?? 1);
    }
  }, [selectedSurah, activeAyah]);

  const handleSelectSurah = (surahId: number) => {
    setSelectedSurahId(surahId);
    const cached = loadedSurahs[surahId];
    const catalogMeta = SURAH_CATALOG.find((s) => s.id === surahId);
    const nextMaxAyah =
      cached?.ayahs.length || catalogMeta?.ayahCount || 30;

    setActiveAyah(cached?.ayahs[0]?.number ?? 1);
    setStudents((prev) =>
      prev.map((s) => {
        const clampedStart = Math.min(Math.max(1, s.targetAyahStart), nextMaxAyah);
        const clampedEnd = Math.min(
          Math.max(clampedStart, s.targetAyahEnd),
          nextMaxAyah
        );
        return {
          ...s,
          targetAyahStart: clampedStart,
          targetAyahEnd: clampedEnd,
        };
      })
    );
  };

  const handleToggleStudentMute = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, isMuted: !s.isMuted } : s))
    );
  };

  const handleToggleStudentCam = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, isCameraOn: !s.isCameraOn } : s))
    );
  };

  const handleMuteAll = () => {
    setStudents((prev) => prev.map((s) => ({ ...s, isMuted: true })));
  };

  const handleUnmuteAll = () => {
    setStudents((prev) => prev.map((s) => ({ ...s, isMuted: false })));
  };

  const handleToggleRecording = () => {
    if (!isRecording) {
      setRecordingSeconds(0);
      setIsRecording(true);
    } else {
      const mins = Math.floor(recordingSeconds / 60);
      const secs = recordingSeconds % 60;
      const durationStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      const timeLabel = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      const recClip: PublishedVideo = {
        id: `rec-${Date.now()}`,
        title: `${selectedSurah.name} — Live Recording (Ayah ${activeAyah})`,
        surahName: selectedSurah.name,
        ayahRange: `Ayah ${activeAyah}`,
        duration: durationStr === '00:00' ? '00:01' : durationStr,
        publishedAt: `Recorded at ${timeLabel}`,
        status: 'draft',
        sourceType: 'recording',
        videoUrl: ustad.videoUrl,
        notes: activeReciter
          ? `Recorded during ${activeReciter.fullName}'s recitation turn.`
          : 'Classroom session recording ready to review and publish.',
      };
      setVideos((prev) => [recClip, ...prev]);
      setIsRecording(false);
      setRecordingSeconds(0);
    }
  };

  const handleNextSerial = () => {
    if (queueIds.length === 0) return;

    const finishingId = queueIds[0];
    const finishingStudent = students.find((s) => s.id === finishingId);
    const remainingIds = queueIds.slice(1);
    const nextId = remainingIds[0] ?? null;
    const nextStudent = students.find((s) => s.id === nextId);

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (finishingStudent) {
      const receivedStamps = turnStampsMap[finishingStudent.id] ?? [];
      setCompletedList((prev) => [
        {
          id: `${finishingStudent.id}-${Date.now()}`,
          studentId: finishingStudent.id,
          studentName: finishingStudent.fullName,
          surahName: selectedSurah.name,
          ayahRange: `Ayah ${finishingStudent.targetAyahStart}–${finishingStudent.targetAyahEnd}`,
          completedAt: nowLabel,
          stamps: receivedStamps,
        },
        ...prev,
      ]);
      setTurnStampsMap((prev) => {
        const copy = { ...prev };
        delete copy[finishingStudent.id];
        return copy;
      });
    }

    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === finishingId) return { ...s, isMuted: true, hasHandRaised: false };
        if (nextId && s.id === nextId) return { ...s, isMuted: false };
        return s;
      })
    );

    setQueueIds(remainingIds);

    if (nextStudent) {
      const clampedAyah = Math.min(
        nextStudent.targetAyahStart,
        selectedSurah.ayahs[selectedSurah.ayahs.length - 1]?.number ?? 1
      );
      setActiveAyah(clampedAyah);
    }
  };

  const handleMoveQueueItem = (studentId: string, direction: 'up' | 'down') => {
    setQueueIds((prev) => {
      const idx = prev.indexOf(studentId);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);

      const newFirstId = next[0];
      setStudents((curr) =>
        curr.map((s) => {
          if (s.id === newFirstId) return { ...s, isMuted: false };
          if (s.id === prev[0] && prev[0] !== newFirstId) return { ...s, isMuted: true };
          return s;
        })
      );
      return next;
    });
  };

  const handlePromoteStudentToFirst = (studentId: string) => {
    setQueueIds((prev) => {
      const filtered = prev.filter((id) => id !== studentId);
      const next = [studentId, ...filtered];
      setStudents((curr) =>
        curr.map((s) => {
          if (s.id === studentId) return { ...s, isMuted: false, hasHandRaised: true };
          if (prev[0] && s.id === prev[0] && prev[0] !== studentId) {
            return { ...s, isMuted: true };
          }
          return s;
        })
      );
      return next;
    });
  };

  const handleSkipQueueItem = (studentId: string) => {
    const isSkippingActive = queueIds[0] === studentId;
    setQueueIds((prev) => {
      const remaining = prev.filter((id) => id !== studentId);
      const newFirst = remaining[0];
      setStudents((curr) =>
        curr.map((s) => {
          if (s.id === studentId) return { ...s, isMuted: true, hasHandRaised: false };
          if (isSkippingActive && newFirst && s.id === newFirst) {
            return { ...s, isMuted: false };
          }
          return s;
        })
      );
      return remaining;
    });
  };

  const handleJoinOrLeaveQueue = (studentId: string) => {
    setQueueIds((prev) => {
      const exists = prev.includes(studentId);
      if (exists) {
        const remaining = prev.filter((id) => id !== studentId);
        const newFirst = remaining[0];
        setStudents((curr) =>
          curr.map((s) => {
            if (s.id === studentId) return { ...s, isMuted: true, hasHandRaised: false };
            if (prev[0] === studentId && newFirst && s.id === newFirst) {
              return { ...s, isMuted: false };
            }
            return s;
          })
        );
        return remaining;
      } else {
        if (classroomSettings.queueLocked) return prev;
        const next = [...prev, studentId];
        setStudents((curr) =>
          curr.map((s) =>
            s.id === studentId
              ? { ...s, hasHandRaised: true, isMuted: next[0] !== studentId }
              : s
          )
        );
        return next;
      }
    });
  };

  const handleUpdateStudentAyahRange = (
    studentId: string,
    start: number,
    end: number
  ) => {
    const safeStart = Math.min(Math.max(1, start), selectedSurahMaxAyah);
    const safeEnd = Math.min(Math.max(safeStart, end), selectedSurahMaxAyah);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              targetAyahStart: safeStart,
              targetAyahEnd: safeEnd,
            }
          : s
      )
    );
  };

  const handleMatchAllStudentsAyahs = () => {
    const maxAyah = selectedSurahMaxAyah;
    setStudents((prev) => {
      const count = Math.max(1, prev.length);
      const span = Math.max(1, Math.floor(maxAyah / count));
      return prev.map((s, idx) => {
        const start = Math.min(maxAyah, (idx * span) % maxAyah + 1);
        const end = Math.min(maxAyah, start + span - 1);
        return {
          ...s,
          targetAyahStart: start,
          targetAyahEnd: Math.max(start, end),
        };
      });
    });
  };

  const handleUpdateStudentPaymentDate = (studentId: string, isoDate: string) => {
    const targetMonth = getMonthKey(isoDate);
    const todayMonth = getMonthKey(getTodayIso());
    const isTodayOrRecent = targetMonth === todayMonth;

    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const existingMonths = new Set(s.paidMonths ?? []);
        if (isTodayOrRecent) {
          existingMonths.add(targetMonth);
        } else {
          existingMonths.delete(todayMonth);
        }
        return {
          ...s,
          lastPaymentDate: isoDate,
          paymentPlan: courseConfig.billingCycle,
          paidMonths: Array.from(existingMonths),
          accessTier: 'paid',
        };
      })
    );
  };

  const handleToggleStudentPaidMonth = (studentId: string, monthKey: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const set = new Set(s.paidMonths ?? []);
        if (set.has(monthKey)) {
          set.delete(monthKey);
        } else {
          set.add(monthKey);
        }
        const nextPaidMonths = Array.from(set);
        const currentMonth = getMonthKey(getTodayIso());
        const updatedLastDate =
          monthKey === currentMonth && set.has(currentMonth)
            ? getTodayIso()
            : s.lastPaymentDate;

        return {
          ...s,
          paidMonths: nextPaidMonths,
          lastPaymentDate: updatedLastDate,
          accessTier: nextPaidMonths.length > 0 ? 'paid' : s.accessTier,
        };
      })
    );
  };

  const handlePublishVideo = (
    payload: Omit<PublishedVideo, 'id' | 'publishedAt'>
  ) => {
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const newVideo: PublishedVideo = {
      ...payload,
      id: `vid-${Date.now()}`,
      publishedAt: `Today · ${nowLabel}`,
    };
    setVideos((prev) => [newVideo, ...prev]);
  };

  const handleToggleVideoStatus = (videoId: string) => {
    setVideos((prev) =>
      prev.map((v) =>
        v.id === videoId
          ? { ...v, status: v.status === 'published' ? 'draft' : 'published' }
          : v
      )
    );
  };

  const handleDeleteVideo = (videoId: string) => {
    setVideos((prev) => prev.filter((v) => v.id !== videoId));
  };

  const handleSendStamp = (stamp: TajweedStamp) => {
    const recipient = activeReciter ?? students[0];
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    setLatestFeedback({
      id: `${stamp.id}-${Date.now()}`,
      stamp,
      recipientName: recipient.fullName,
      ayahNumber: activeAyah,
      timestamp: nowLabel,
    });

    setLiveStampCounts((prev) => ({
      mashallah: prev.mashallah + (stamp.id === 'mashallah' ? 1 : 0),
      madd:
        prev.madd +
        (stamp.id === 'lengthen-madd' || stamp.id === 'madd' ? 1 : 0),
      ghunnah:
        prev.ghunnah +
        (stamp.id === 'apply-ghunnah' || stamp.id === 'ghunnah' ? 1 : 0),
      repeat:
        prev.repeat +
        (stamp.id === 'repeat-ayah' || stamp.id === 'repeat' ? 1 : 0),
    }));

    if (activeReciter) {
      setTurnStampsMap((prev) => {
        const current = prev[activeReciter.id] ?? [];
        const alreadyHas = current.some((item) => item.id === stamp.id);
        return {
          ...prev,
          [activeReciter.id]: alreadyHas ? current : [...current, stamp],
        };
      });
    }
  };

  // Daily Tilawat Goals Handlers
  const handleAdjustGoalCount = (
    studentId: string,
    field: 'memorizedCount' | 'reviewedCount',
    delta: number
  ) => {
    setTilawatGoals((prev) => {
      const existing = prev[studentId] ?? {
        studentId,
        dailyTarget: 10,
        memorizedCount: 0,
        reviewedCount: 0,
        loggedAyahNumbers: [],
      };
      return {
        ...prev,
        [studentId]: {
          ...existing,
          [field]: Math.max(0, existing[field] + delta),
        },
      };
    });
  };

  const handleLogActiveAyah = (
    studentId: string,
    mode: 'memorized' | 'reviewed',
    ayahNum: number
  ) => {
    setTilawatGoals((prev) => {
      const existing = prev[studentId] ?? {
        studentId,
        dailyTarget: 10,
        memorizedCount: 0,
        reviewedCount: 0,
        loggedAyahNumbers: [],
      };
      const updatedAyahs = existing.loggedAyahNumbers.includes(ayahNum)
        ? existing.loggedAyahNumbers
        : [...existing.loggedAyahNumbers, ayahNum];
      return {
        ...prev,
        [studentId]: {
          ...existing,
          memorizedCount:
            mode === 'memorized'
              ? existing.memorizedCount + 1
              : existing.memorizedCount,
          reviewedCount:
            mode === 'reviewed'
              ? existing.reviewedCount + 1
              : existing.reviewedCount,
          loggedAyahNumbers: updatedAyahs,
        },
      };
    });
  };

  const handleChangeDailyTarget = (studentId: string, target: number) => {
    setTilawatGoals((prev) => {
      const existing = prev[studentId] ?? {
        studentId,
        dailyTarget: 10,
        memorizedCount: 0,
        reviewedCount: 0,
        loggedAyahNumbers: [],
      };
      return {
        ...prev,
        [studentId]: {
          ...existing,
          dailyTarget: target,
        },
      };
    });
  };

  // Auth Login & Sign Up with Google Maps Region Handlers
  const handleLoginSuccess = (account: AuthUserAccount) => {
    setCurrentUser(account);
    setRole(account.role);
    if (account.role === 'student') {
      const existingStudent = students.find(
        (s) => s.id === account.id || s.fullName === account.fullName
      );
      if (existingStudent) {
        setPreviewStudentId(existingStudent.id);
      } else {
        const startAyah = Math.min(activeAyah, selectedSurahMaxAyah);
        const newStudent: StudentParticipant = {
          id: account.id,
          name: account.fullName.split(' ')[0],
          fullName: account.fullName,
          avatarVariant: 'bilal',
          isMuted: true,
          isCameraOn: true,
          signalStrength: 4,
          targetAyahStart: startAyah,
          targetAyahEnd: Math.min(selectedSurahMaxAyah, startAyah + 2),
          location: account.region.label,
          hasHandRaised: false,
          lastPaymentDate: account.lastPaymentDate ?? getTodayIso(),
          paymentPlan: courseConfig.billingCycle,
        };
        setStudents((prev) => [...prev, newStudent]);
        setPreviewStudentId(newStudent.id);
      }
    }
  };

  const enrollPaidStudentFromPayment = (
    payment: PaymentEnrollmentRequest,
    setAsCurrentUser: boolean
  ) => {
    if (payment.paymentType === 'renewal' && payment.studentId) {
      handleUpdateStudentPaymentDate(payment.studentId, getTodayIso());
      return;
    }

    const accountId = `student-${payment.id}`;
    const todayIso = getTodayIso();
    const account: AuthUserAccount = {
      id: accountId,
      fullName: payment.fullName,
      email: payment.email,
      role: 'student',
      region: payment.region,
      paymentVerified: true,
      lastPaymentDate: todayIso,
    };

    setRegisteredAccounts((prev) => {
      const exists = prev.some(
        (a) => a.email.toLowerCase() === payment.email.toLowerCase()
      );
      return exists ? prev : [account, ...prev];
    });

    const clampedStart = Math.min(
      Math.max(1, payment.targetAyahStart),
      selectedSurahMaxAyah
    );
    const clampedEnd = Math.min(
      Math.max(clampedStart, payment.targetAyahEnd),
      selectedSurahMaxAyah
    );

    setStudents((prev) => {
      const exists = prev.some(
        (s) => s.fullName.toLowerCase() === payment.fullName.toLowerCase()
      );
      if (exists) {
        return prev.map((s) =>
          s.fullName.toLowerCase() === payment.fullName.toLowerCase()
            ? {
                ...s,
                lastPaymentDate: todayIso,
                paymentPlan: courseConfig.billingCycle,
              }
            : s
        );
      }
      const newStudent: StudentParticipant = {
        id: accountId,
        name: payment.fullName.split(' ')[0],
        fullName: payment.fullName,
        avatarVariant: 'zainab',
        isMuted: true,
        isCameraOn: true,
        signalStrength: 4,
        targetAyahStart: clampedStart,
        targetAyahEnd: clampedEnd,
        location: payment.region.label,
        hasHandRaised:
          payment.joinQueueImmediately && !classroomSettings.queueLocked,
        lastPaymentDate: todayIso,
        paymentPlan: courseConfig.billingCycle,
      };
      return [...prev, newStudent];
    });

    setTilawatGoals((prev) => {
      if (prev[accountId]) return prev;
      return {
        ...prev,
        [accountId]: {
          studentId: accountId,
          dailyTarget: 10,
          memorizedCount: 0,
          reviewedCount: 0,
          loggedAyahNumbers: [],
        },
      };
    });

    if (payment.joinQueueImmediately && !classroomSettings.queueLocked) {
      setQueueIds((prev) =>
        prev.includes(accountId) ? prev : [...prev, accountId]
      );
    }

    if (setAsCurrentUser) {
      setCurrentUser(account);
      setRole('student');
      setPreviewStudentId(accountId);
    }
  };

  const handleFreePreviewSignup = (account: AuthUserAccount) => {
    const accountWithStatus: AuthUserAccount = {
      ...account,
      accessTier: 'free-preview',
      approvalStatus: 'pending',
      registeredAt: 'Today · New Signup',
    };
    setRegisteredAccounts((prev) => {
      const exists = prev.some(
        (a) => a.email.toLowerCase() === accountWithStatus.email.toLowerCase()
      );
      return exists ? prev : [accountWithStatus, ...prev];
    });

    const startAyah = Math.min(activeAyah, selectedSurahMaxAyah);
    const endAyah = Math.min(selectedSurahMaxAyah, startAyah + 2);

    setStudents((prev) => {
      const existing = prev.find(
        (s) =>
          s.id === accountWithStatus.id ||
          s.fullName.toLowerCase() === accountWithStatus.fullName.toLowerCase()
      );
      if (existing) return prev;

      const previewStudent: StudentParticipant = {
        id: accountWithStatus.id,
        name: accountWithStatus.fullName.split(' ')[0],
        fullName: accountWithStatus.fullName,
        avatarVariant: 'zainab',
        isMuted: true,
        isCameraOn: true,
        signalStrength: 4,
        targetAyahStart: startAyah,
        targetAyahEnd: endAyah,
        location: accountWithStatus.region.label,
        hasHandRaised: false,
        paymentPlan: courseConfig.billingCycle,
        paidMonths: [],
        accessTier: 'free-preview',
        approvalStatus: 'pending',
      };
      return [...prev, previewStudent];
    });

    setTilawatGoals((prev) => {
      if (prev[accountWithStatus.id]) return prev;
      return {
        ...prev,
        [accountWithStatus.id]: {
          studentId: accountWithStatus.id,
          dailyTarget: 10,
          memorizedCount: 0,
          reviewedCount: 0,
          loggedAyahNumbers: [],
        },
      };
    });

    setCurrentUser(accountWithStatus);
    setRole('student');
    setPreviewStudentId(accountWithStatus.id);
    setWorkspaceView('student-dashboard');
  };

  const handleSignupSubmitted = (
    enrollment: PaymentEnrollmentRequest,
    enrolledImmediately: boolean
  ) => {
    if (enrolledImmediately) {
      enrollPaidStudentFromPayment(enrollment, true);
    } else {
      setPendingPaymentCount((c) => c + 1);
    }
    if (adminToken) {
      setPaymentRequests((prev) => [enrollment, ...prev]);
    }
  };

  const handleStudentRenewalSubmitted = (
    studentId: string,
    enrollment: PaymentEnrollmentRequest,
    enrolledImmediately: boolean
  ) => {
    if (enrolledImmediately) {
      handleUpdateStudentPaymentDate(studentId, getTodayIso());
    } else {
      setPendingPaymentCount((c) => c + 1);
    }
    if (adminToken) {
      setPaymentRequests((prev) => [enrollment, ...prev]);
    }
  };

  const handleSaveCourseConfig = async (
    nextConfig: CourseConfig
  ): Promise<boolean> => {
    if (!adminToken) return false;
    try {
      const res = await fetch('/api/course/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(nextConfig),
      });
      if (res.status === 401) {
        setAdminToken(null);
        setAdminStatus((prev) => ({ ...prev, isAuthenticated: false }));
        return false;
      }
      if (!res.ok) return false;
      const data = (await res.json()) as { config?: CourseConfig };
      if (data.config) setCourseConfig(data.config);
      return true;
    } catch {
      return false;
    }
  };

  const handleApprovePayment = async (paymentId: string): Promise<void> => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/payments/${paymentId}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        setAdminStatus((prev) => ({ ...prev, isAuthenticated: false }));
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as { payment?: PaymentEnrollmentRequest };
      if (data.payment) {
        setPaymentRequests((prev) => {
          const next = prev.map((p) =>
            p.id === paymentId ? data.payment! : p
          );
          setPendingPaymentCount(
            next.filter((p) => p.status === 'pending').length
          );
          return next;
        });
        enrollPaidStudentFromPayment(data.payment, false);
      }
    } catch {
      // Ignore transient errors
    }
  };

  const handleRejectPayment = async (paymentId: string): Promise<void> => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/payments/${paymentId}/reject`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        setAdminStatus((prev) => ({ ...prev, isAuthenticated: false }));
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as { payment?: PaymentEnrollmentRequest };
      if (data.payment) {
        setPaymentRequests((prev) => {
          const next = prev.map((p) =>
            p.id === paymentId ? data.payment! : p
          );
          setPendingPaymentCount(
            next.filter((p) => p.status === 'pending').length
          );
          return next;
        });
      }
    } catch {
      // Ignore transient errors
    }
  };

  const handleApproveStudentRegistration = (
    id: string,
    source: 'account' | 'payment' | 'student'
  ) => {
    if (source === 'payment') {
      void handleApprovePayment(id);
      return;
    }

    const todayIso = getTodayIso();
    const currentMonth = getMonthKey(todayIso);

    if (source === 'account') {
      const targetAcc = registeredAccounts.find((a) => a.id === id);
      setRegisteredAccounts((prev) =>
        prev.map((acc) =>
          acc.id === id
            ? {
                ...acc,
                approvalStatus: 'approved',
                paymentVerified: true,
                accessTier: 'paid',
                lastPaymentDate: todayIso,
              }
            : acc
        )
      );

      if (targetAcc) {
        setStudents((prev) => {
          const exists = prev.some(
            (s) =>
              s.id === id ||
              s.fullName.trim().toLowerCase() ===
                targetAcc.fullName.trim().toLowerCase()
          );
          if (exists) {
            return prev.map((s) =>
              s.id === id ||
              s.fullName.trim().toLowerCase() ===
                targetAcc.fullName.trim().toLowerCase()
                ? {
                    ...s,
                    approvalStatus: 'approved',
                    accessTier: 'paid',
                    lastPaymentDate: todayIso,
                    paidMonths: Array.from(
                      new Set([...(s.paidMonths ?? []), currentMonth])
                    ),
                  }
                : s
            );
          }
          const startAyah = Math.min(activeAyah, selectedSurahMaxAyah);
          const approvedStudent: StudentParticipant = {
            id: targetAcc.id,
            name: targetAcc.fullName.split(' ')[0],
            fullName: targetAcc.fullName,
            avatarVariant: 'bilal',
            isMuted: true,
            isCameraOn: true,
            signalStrength: 4,
            targetAyahStart: startAyah,
            targetAyahEnd: Math.min(selectedSurahMaxAyah, startAyah + 2),
            location: targetAcc.region.label,
            hasHandRaised: false,
            lastPaymentDate: todayIso,
            paymentPlan: courseConfig.billingCycle,
            paidMonths: [currentMonth],
            accessTier: 'paid',
            approvalStatus: 'approved',
          };
          return [...prev, approvedStudent];
        });

        setTilawatGoals((prev) => {
          if (prev[targetAcc.id]) return prev;
          return {
            ...prev,
            [targetAcc.id]: {
              studentId: targetAcc.id,
              dailyTarget: 10,
              memorizedCount: 0,
              reviewedCount: 0,
              loggedAyahNumbers: [],
            },
          };
        });
      }
      return;
    }

    // source === 'student'
    const targetSt = students.find((s) => s.id === id);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              approvalStatus: 'approved',
              accessTier: 'paid',
              lastPaymentDate: todayIso,
              paidMonths: Array.from(
                new Set([...(s.paidMonths ?? []), currentMonth])
              ),
            }
          : s
      )
    );
    if (targetSt) {
      setRegisteredAccounts((prev) =>
        prev.map((acc) =>
          acc.id === id ||
          acc.fullName.trim().toLowerCase() ===
            targetSt.fullName.trim().toLowerCase()
            ? {
                ...acc,
                approvalStatus: 'approved',
                paymentVerified: true,
                accessTier: 'paid',
                lastPaymentDate: todayIso,
              }
            : acc
        )
      );
    }
  };

  const handleRejectStudentRegistration = (
    id: string,
    source: 'account' | 'payment' | 'student'
  ) => {
    if (source === 'payment') {
      void handleRejectPayment(id);
      return;
    }

    const targetAcc = registeredAccounts.find((a) => a.id === id);
    const targetSt = students.find((s) => s.id === id);
    const matchName = (targetAcc?.fullName ?? targetSt?.fullName ?? '')
      .trim()
      .toLowerCase();

    setRegisteredAccounts((prev) =>
      prev.map((acc) =>
        acc.id === id ||
        (matchName && acc.fullName.trim().toLowerCase() === matchName)
          ? { ...acc, approvalStatus: 'rejected' }
          : acc
      )
    );
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id ||
        (matchName && s.fullName.trim().toLowerCase() === matchName)
          ? { ...s, approvalStatus: 'rejected' }
          : s
      )
    );
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // Ignore network failure on logout
      }
    }
    setAdminToken(null);
    setAdminStatus((prev) => ({ ...prev, isAuthenticated: false }));
    setPaymentRequests([]);
    setAdminPanelOpen(false);
    setWorkspaceView('classroom');
  };

  const handleAddStudent = (payload: {
    fullName: string;
    location: string;
    targetAyahStart: number;
    targetAyahEnd: number;
    joinQueue: boolean;
    accessTier?: 'paid' | 'free-preview';
  }) => {
    const id = `student-${Date.now()}`;
    const safeStart = Math.min(
      Math.max(1, payload.targetAyahStart),
      selectedSurahMaxAyah
    );
    const safeEnd = Math.min(
      Math.max(safeStart, payload.targetAyahEnd),
      selectedSurahMaxAyah
    );
    const tier = payload.accessTier ?? 'paid';
    const todayIso = getTodayIso();

    const newStudent: StudentParticipant = {
      id,
      name: payload.fullName.split(' ')[0],
      fullName: payload.fullName,
      avatarVariant: 'bilal',
      isMuted: true,
      isCameraOn: true,
      signalStrength: 4,
      targetAyahStart: safeStart,
      targetAyahEnd: safeEnd,
      location: payload.location,
      hasHandRaised: payload.joinQueue && !classroomSettings.queueLocked,
      lastPaymentDate: tier === 'paid' ? todayIso : undefined,
      paymentPlan: courseConfig.billingCycle,
      paidMonths: tier === 'paid' ? [getMonthKey(todayIso)] : [],
      accessTier: tier,
    };
    setStudents((prev) => [...prev, newStudent]);
    setTilawatGoals((prev) => ({
      ...prev,
      [id]: {
        studentId: id,
        dailyTarget: 10,
        memorizedCount: 0,
        reviewedCount: 0,
        loggedAyahNumbers: [],
      },
    }));
    if (payload.joinQueue && !classroomSettings.queueLocked) {
      setQueueIds((prev) => [...prev, id]);
    }
  };

  const handleAddMultipleStudents = (
    items: Array<{
      id?: string;
      fullName: string;
      location: string;
      targetAyahStart: number;
      targetAyahEnd: number;
      joinQueue: boolean;
      accessTier: 'paid' | 'free-preview';
    }>
  ) => {
    const todayIso = getTodayIso();
    const currentMonth = getMonthKey(todayIso);
    const addedIds: string[] = [];
    const newStudents: StudentParticipant[] = [];
    const existingNames = new Set(
      students.map((s) => s.fullName.trim().toLowerCase())
    );

    items.forEach((item, index) => {
      if (existingNames.has(item.fullName.trim().toLowerCase())) return;
      existingNames.add(item.fullName.trim().toLowerCase());

      const id = item.id || `student-${Date.now()}-${index}`;
      const safeStart = Math.min(
        Math.max(1, item.targetAyahStart),
        selectedSurahMaxAyah
      );
      const safeEnd = Math.min(
        Math.max(safeStart, item.targetAyahEnd),
        selectedSurahMaxAyah
      );

      newStudents.push({
        id,
        name: item.fullName.split(' ')[0],
        fullName: item.fullName,
        avatarVariant: index % 2 === 0 ? 'bilal' : 'zainab',
        isMuted: true,
        isCameraOn: true,
        signalStrength: 4,
        targetAyahStart: safeStart,
        targetAyahEnd: safeEnd,
        location: item.location,
        hasHandRaised: item.joinQueue && !classroomSettings.queueLocked,
        lastPaymentDate: item.accessTier === 'paid' ? todayIso : undefined,
        paymentPlan: courseConfig.billingCycle,
        paidMonths: item.accessTier === 'paid' ? [currentMonth] : [],
        accessTier: item.accessTier,
      });

      if (item.joinQueue && !classroomSettings.queueLocked) {
        addedIds.push(id);
      }
    });

    if (newStudents.length === 0) return;

    setStudents((prev) => [...prev, ...newStudents]);
    setTilawatGoals((prev) => {
      const next = { ...prev };
      for (const st of newStudents) {
        if (!next[st.id]) {
          next[st.id] = {
            studentId: st.id,
            dailyTarget: 10,
            memorizedCount: 0,
            reviewedCount: 0,
            loggedAyahNumbers: [],
          };
        }
      }
      return next;
    });
    if (addedIds.length > 0) {
      setQueueIds((prev) => [
        ...prev,
        ...addedIds.filter((id) => !prev.includes(id)),
      ]);
    }
  };

  const handleUpdateStudentProfile = (
    studentId: string,
    updates: { fullName?: string; location?: string; avatarUrl?: string }
  ) => {
    const targetStudent = students.find((s) => s.id === studentId);
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const nextFullName = updates.fullName ?? s.fullName;
        return {
          ...s,
          fullName: nextFullName,
          name: nextFullName.split(' ')[0] || s.name,
          location: updates.location ?? s.location,
          avatarUrl:
            updates.avatarUrl !== undefined ? updates.avatarUrl : s.avatarUrl,
        };
      })
    );

    if (
      currentUser &&
      (currentUser.id === studentId ||
        (targetStudent && currentUser.fullName === targetStudent.fullName))
    ) {
      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              fullName: updates.fullName ?? prev.fullName,
              region: updates.location
                ? { ...prev.region, label: updates.location }
                : prev.region,
              avatarUrl:
                updates.avatarUrl !== undefined
                  ? updates.avatarUrl
                  : prev.avatarUrl,
            }
          : prev
      );
    }

    setRegisteredAccounts((prev) =>
      prev.map((acc) => {
        if (
          acc.id === studentId ||
          (targetStudent && acc.fullName === targetStudent.fullName)
        ) {
          return {
            ...acc,
            fullName: updates.fullName ?? acc.fullName,
            region: updates.location
              ? { ...acc.region, label: updates.location }
              : acc.region,
            avatarUrl:
              updates.avatarUrl !== undefined
                ? updates.avatarUrl
                : acc.avatarUrl,
          };
        }
        return acc;
      })
    );
  };

  const handleUpdateCurrentUserProfile = (updates: {
    fullName: string;
    region: StudentRegion;
    avatarUrl?: string;
  }) => {
    if (!currentUser) return;
    const prevName = currentUser.fullName;
    setCurrentUser((prev) =>
      prev
        ? {
            ...prev,
            fullName: updates.fullName,
            region: updates.region,
            avatarUrl: updates.avatarUrl,
          }
        : prev
    );
    setRegisteredAccounts((prev) =>
      prev.map((acc) =>
        acc.id === currentUser.id
          ? {
              ...acc,
              fullName: updates.fullName,
              region: updates.region,
              avatarUrl: updates.avatarUrl,
            }
          : acc
      )
    );
    setStudents((prev) =>
      prev.map((s) =>
        s.id === currentUser.id || s.fullName === prevName
          ? {
              ...s,
              fullName: updates.fullName,
              name: updates.fullName.split(' ')[0] || s.name,
              location: updates.region.label,
              avatarUrl: updates.avatarUrl,
            }
          : s
      )
    );
  };

  const handleSelectActiveCourse = (course: CourseCatalogItem) => {
    setCourseConfig((prev) => ({
      ...prev,
      courseTitle: course.title,
      priceBdt: course.priceBdt,
      priceUsd: course.priceUsd,
      billingCycle: course.billingCycle,
    }));
    handleSelectSurah(course.featuredSurahId);
  };

  const handleToggleCourseActive = (courseId: string) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const handleAddCourse = (
    payload: Omit<CourseCatalogItem, 'id' | 'enrolledCount'>
  ) => {
    setCourses((prev) => [
      {
        ...payload,
        id: `course-${Date.now()}`,
        enrolledCount: 1,
      },
      ...prev,
    ]);
  };

  const handleRemoveStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    setQueueIds((prev) => prev.filter((id) => id !== studentId));
    if (previewStudentId === studentId) {
      const remaining = students.find((s) => s.id !== studentId);
      if (remaining) setPreviewStudentId(remaining.id);
    }
  };

  const currentActor =
    role === 'ustad'
      ? { isMicOn: !ustad.isMuted, isCameraOn: ustad.isCameraOn }
      : (() => {
          const st = students.find((s) => s.id === previewStudentId) ?? students[1];
          return { isMicOn: !st.isMuted, isCameraOn: st.isCameraOn };
        })();

  const handleToggleCurrentMic = () => {
    if (role === 'ustad') {
      setUstad((prev) => ({ ...prev, isMuted: !prev.isMuted }));
    } else {
      handleToggleStudentMute(previewStudentId);
    }
  };

  const handleToggleCurrentCamera = () => {
    if (role === 'ustad') {
      setUstad((prev) => ({ ...prev, isCameraOn: !prev.isCameraOn }));
    } else {
      handleToggleStudentCam(previewStudentId);
    }
  };

  if (hasLeftClass) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#EEF3F0] dark:bg-[#050E0B] transition-colors">
        <div className="surface-3d max-w-md w-full rounded-3xl p-8 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl overflow-hidden shadow-lg ring-2 ring-amber-500/40 mb-4">
            <img
              src="/src/assets/images/emblem_lantern_3d_1796056003817.jpg"
              alt="MoktabAcademy emblem"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-xl font-bold text-emerald-950 dark:text-emerald-100">You Left the Live Session</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
            JazakAllahu Khayran for attending {ustad.name}&rsquo;s Tilawat circle on{' '}
            <span className="font-semibold text-emerald-900 dark:text-emerald-300">{selectedSurah.name}</span>.
          </p>
          <button
            type="button"
            onClick={() => setHasLeftClass(false)}
            className="btn-3d-emerald mt-6 px-6 py-2.5 rounded-xl text-sm font-semibold text-white"
          >
            Rejoin Classroom
          </button>
        </div>
      </div>
    );
  }

  const previewSerialNum = queueIds.indexOf(previewStudentId) + 1;

  return (
    <div className="min-h-screen flex flex-col bg-[#EEF3F0] dark:bg-[#050E0B] pb-24 overflow-x-hidden transition-colors duration-200">
      {/* Google Maps Platform Case A Quota Exceeded Banner */}
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 dark:bg-amber-950/80 border-b border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-100 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 dark:text-amber-200 hover:text-amber-800 dark:hover:text-amber-100"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <TopBar
        role={role}
        onRoleChange={setRole}
        workspaceView={workspaceView}
        onChangeWorkspaceView={(view) => {
          setWorkspaceView(view);
          if (view === 'student-dashboard') setRole('student');
          if (view === 'admin-dashboard' && adminToken) setRole('ustad');
        }}
        lessonTitle={`${selectedSurah.name} — ${selectedSurah.lessonRangeLabel}`}
        sessionSeconds={sessionSeconds}
        onlineCount={students.length + 1}
        isRecording={isRecording}
        recordingSeconds={recordingSeconds}
        publishedVideoCount={publishedVideos.length}
        coursesCount={courses.filter((c) => c.isActive).length}
        currentUser={currentUser}
        isAdminAuthenticated={Boolean(adminToken)}
        courseConfig={courseConfig}
        pendingPaymentCount={pendingPaymentCount}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
        onOpenCoursesModal={() => setAllCoursesOpen(true)}
        onOpenAdminPanel={() => {
          if (adminToken) {
            setAdminPanelOpen(true);
          } else {
            setWorkspaceView('admin-dashboard');
          }
        }}
        onOpenVideosModal={() => {
          setPreviewVideoItem(null);
          setVideosModalOpen(true);
        }}
        onOpenAuthModal={() => {
          setAuthModalMode('login');
          setAuthModalOpen(true);
        }}
        onOpenEnrollModal={() => {
          setAuthModalMode('signup');
          setAuthModalOpen(true);
        }}
      />

      {/* All Courses Button & Active Enrollment Bar (Visible to All Visitors) */}
      {workspaceView !== 'admin-dashboard' && (
        <div className="w-full max-w-[1520px] mx-auto px-4 lg:px-6 pt-3">
          <div className="surface-3d rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setAllCoursesOpen(true)}
                className="btn-3d-emerald px-3.5 py-1.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shrink-0"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>All Courses ({courses.filter((c) => c.isActive).length})</span>
              </button>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-950 dark:text-emerald-100">
                <CreditCard className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Active: {courseConfig.courseTitle}</span>
              </span>
              <span className="font-mono-tabular font-bold text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/70 px-2 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-400/25">
                ৳{courseConfig.priceBdt} BDT / ${courseConfig.priceUsd} USD ·{' '}
                {courseConfig.billingCycle}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('signup');
                setAuthModalOpen(true);
              }}
              className="btn-3d-tactile px-3.5 py-1.5 rounded-xl text-xs font-semibold text-emerald-950 dark:text-emerald-100 shrink-0"
            >
              Enroll &amp; Pay to Join
            </button>
          </div>
        </div>
      )}

      {/* Signed-in Student Region Pill / Bar */}
      {currentUser && (
        <div className="w-full max-w-[1520px] mx-auto px-4 lg:px-6 pt-3">
          <div className="rounded-xl px-4 py-2 bg-emerald-50/90 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-400/25 text-emerald-950 dark:text-emerald-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span className="truncate">
                Signed in as <strong>{currentUser.fullName}</strong> · Region:{' '}
                <strong>{currentUser.region.label}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('login');
                setAuthModalOpen(true);
              }}
              className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 hover:underline shrink-0"
            >
              Switch Account / Change Region
            </button>
          </div>
        </div>
      )}

      {/* Pinned Class Announcement from Ustad Admin Panel */}
      {classroomSettings.announcement && (
        <div className="w-full max-w-[1520px] mx-auto px-4 lg:px-6 pt-3">
          <div className="rounded-xl px-4 py-2.5 bg-amber-50 dark:bg-amber-950/50 border border-amber-300/70 dark:border-amber-500/35 text-amber-950 dark:text-amber-100 flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5 text-xs font-medium min-w-0">
              <Megaphone className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              <span className="truncate">
                <strong className="font-bold">Ustad Notice:</strong>{' '}
                {classroomSettings.announcement}
              </span>
            </div>
            {Boolean(adminToken) && (
              <button
                type="button"
                onClick={() =>
                  setClassroomSettings((prev) => ({ ...prev, announcement: '' }))
                }
                className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 hover:underline shrink-0"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {workspaceView === 'student-dashboard' ? (
        <StudentDashboard
          ustad={ustad}
          students={students}
          previewStudentId={previewStudentId}
          currentUser={currentUser}
          queueIds={queueIds}
          queueLocked={classroomSettings.queueLocked}
          completedList={completedList}
          goalsMap={tilawatGoals}
          publishedVideos={publishedVideos}
          courseConfig={courseConfig}
          selectedSurah={selectedSurah}
          surahCatalog={SURAH_CATALOG}
          isLoadingSurah={isLoadingSurah}
          studentQuranLocked={classroomSettings.studentQuranLocked}
          quranViewMode={classroomSettings.quranViewMode}
          hideTranslationForMemorization={
            classroomSettings.hideTranslationForMemorization
          }
          activeAyah={activeAyah}
          translationLang={translationLang}
          tajweedEnabled={tajweedEnabled}
          fontScale={fontScale}
          onChangePreviewStudent={setPreviewStudentId}
          onJoinOrLeaveQueue={handleJoinOrLeaveQueue}
          onAdjustGoalCount={handleAdjustGoalCount}
          onLogActiveAyah={handleLogActiveAyah}
          onChangeDailyTarget={handleChangeDailyTarget}
          onSelectSurah={handleSelectSurah}
          onSelectAyah={setActiveAyah}
          onChangeTranslation={setTranslationLang}
          onToggleTajweed={() => setTajweedEnabled((prev) => !prev)}
          onChangeFontScale={(delta) =>
            setFontScale((prev) =>
              Math.min(1.3, Math.max(0.85, Number((prev + delta).toFixed(2))))
            )
          }
          onRenewalSubmitted={handleStudentRenewalSubmitted}
          onUpdateStudentProfile={handleUpdateStudentProfile}
          onOpenAuthModal={() => {
            setAuthModalMode('login');
            setAuthModalOpen(true);
          }}
          onOpenEnrollUpgrade={() => {
            setAuthModalMode('signup');
            setAuthModalOpen(true);
          }}
          onOpenCoursesModal={() => setAllCoursesOpen(true)}
          onOpenFullscreenUstad={() => setFullscreenUstadOpen(true)}
          onOpenLiveClassroom={() => setWorkspaceView('classroom')}
          onOpenSurahInMushaf={(surahId) => {
            handleSelectSurah(surahId);
            setWorkspaceView('classroom');
          }}
          onPreviewVideo={(vid) => {
            setPreviewVideoItem(vid);
            setVideosModalOpen(true);
          }}
        />
      ) : workspaceView === 'admin-dashboard' ? (
        adminToken ? (
          <AdminDashboard
            ustad={ustad}
            students={students}
            registeredAccounts={registeredAccounts}
            queueIds={queueIds}
            completedList={completedList}
            videos={videos}
            courses={courses}
            settings={classroomSettings}
            goalsMap={tilawatGoals}
            liveStampCounts={liveStampCounts}
            courseConfig={courseConfig}
            paymentRequests={paymentRequests}
            isRecording={isRecording}
            selectedSurah={selectedSurah}
            activeAyah={activeAyah}
            isDarkMode={isDarkMode}
            onUpdateUstadProfile={(partial) =>
              setUstad((prev) => ({ ...prev, ...partial }))
            }
            onToggleRecording={handleToggleRecording}
            onSelectSurah={handleSelectSurah}
            onSelectAyah={setActiveAyah}
            onNextSerial={handleNextSerial}
            onPublishVideo={handlePublishVideo}
            onToggleVideoStatus={handleToggleVideoStatus}
            onDeleteVideo={handleDeleteVideo}
            onPreviewVideo={(vid) => {
              setPreviewVideoItem(vid);
              setVideosModalOpen(true);
            }}
            onUpdateSettings={(partial) =>
              setClassroomSettings((prev) => ({ ...prev, ...partial }))
            }
            onSaveCourseConfig={handleSaveCourseConfig}
            onToggleCourseActive={handleToggleCourseActive}
            onSelectActiveCourse={handleSelectActiveCourse}
            onAddCourse={handleAddCourse}
            onApprovePayment={handleApprovePayment}
            onRejectPayment={handleRejectPayment}
            onApproveStudentRegistration={handleApproveStudentRegistration}
            onRejectStudentRegistration={handleRejectStudentRegistration}
            onToggleStudentMic={handleToggleStudentMute}
            onToggleStudentCam={handleToggleStudentCam}
            onPromoteStudent={handlePromoteStudentToFirst}
            onToggleStudentInQueue={handleJoinOrLeaveQueue}
            onUpdateStudentAyahRange={handleUpdateStudentAyahRange}
            onUpdateStudentPaymentDate={handleUpdateStudentPaymentDate}
            onToggleStudentPaidMonth={handleToggleStudentPaidMonth}
            onUpdateStudentProfile={handleUpdateStudentProfile}
            onMatchAllStudentsAyahs={handleMatchAllStudentsAyahs}
            onMuteAllStudents={handleMuteAll}
            onUnmuteAllStudents={handleUnmuteAll}
            onAddStudent={handleAddStudent}
            onAddMultipleStudents={handleAddMultipleStudents}
            onRemoveStudent={handleRemoveStudent}
            onOpenFullscreenUstad={() => setFullscreenUstadOpen(true)}
            onOpenLiveClassroom={() => setWorkspaceView('classroom')}
            onAdminLogout={() => {
              void handleAdminLogout();
            }}
          />
        ) : (
          <AdminAuthGate
            status={adminStatus}
            onAuthenticated={(token) => {
              setAdminToken(token);
              setAdminStatus((prev) => ({
                ...prev,
                hasConfiguredAdmin: true,
                isAuthenticated: true,
              }));
              setRole('ustad');
            }}
            onBackToClassroom={() => setWorkspaceView('classroom')}
          />
        )
      ) : (
        <>
          {/* Cell Phone / Mobile Quick Workspace Switcher (< lg screens) */}
          <div className="lg:hidden w-full max-w-[1520px] mx-auto px-3 pt-3">
            <nav
              aria-label="Mobile classroom view switcher"
              className="surface-3d grid grid-cols-4 gap-1.5 p-1.5 rounded-2xl"
            >
              {(
                [
                  { id: 'mushaf', label: 'Mushaf', icon: BookOpen },
                  { id: 'video', label: `Video (${students.length + 1})`, icon: Video },
                  {
                    id: 'queue',
                    label:
                      role === 'student' && previewSerialNum > 0
                        ? `Serial #${previewSerialNum}`
                        : `Serial (${queueIds.length})`,
                    icon: ListOrdered,
                  },
                  { id: 'goals', label: 'Goals', icon: Trophy },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = mobileTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMobileTab(tab.id)}
                    className={`min-h-[44px] px-2 py-2 rounded-xl text-[11px] font-semibold flex flex-col sm:flex-row items-center justify-center gap-1 transition-all whitespace-nowrap ${
                      active
                        ? 'bg-emerald-900 dark:bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-950 dark:hover:text-emerald-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate max-w-full">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* 3-Column Responsive Workspace (25% / 50% / 25% on desktop) */}
          <div className="w-full max-w-[1520px] mx-auto px-3 sm:px-4 lg:px-6 pt-4 lg:pt-5 flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column (25% = 3 of 12 cols) */}
              <div className={`lg:col-span-3 ${mobileTab === 'video' ? 'block' : 'hidden lg:block'}`}>
                <VideoStage
                  ustad={ustad}
                  students={students}
                  activeReciterId={activeReciterId}
                  role={role}
                  previewStudentId={previewStudentId}
                  ustadFeedClips={publishedVideos}
                  onSelectUstadVideoUrl={(url) =>
                    setUstad((prev) => ({ ...prev, videoUrl: url }))
                  }
                  onToggleStudentMute={handleToggleStudentMute}
                  onToggleUstadSpeaking={() =>
                    setUstad((prev) => ({ ...prev, isSpeaking: !prev.isSpeaking }))
                  }
                  onOpenFullscreenUstad={() => setFullscreenUstadOpen(true)}
                />
              </div>

              {/* Center Column (50% = 6 of 12 cols) */}
              <div className={`lg:col-span-6 ${mobileTab === 'mushaf' ? 'block' : 'hidden lg:block'}`}>
                <DigitalMushaf
                  role={role}
                  surahCatalog={SURAH_CATALOG}
                  selectedSurah={selectedSurah}
                  isLoadingSurah={isLoadingSurah}
                  activeAyah={activeAyah}
                  translationLang={translationLang}
                  tajweedEnabled={tajweedEnabled}
                  fontScale={fontScale}
                  activeReciterName={activeReciter?.fullName ?? null}
                  hasNextInQueue={queueIds.length > 0}
                  latestFeedback={latestFeedback}
                  isScreenSharing={isScreenSharing}
                  students={students}
                  queueIds={queueIds}
                  quranViewMode={classroomSettings.quranViewMode}
                  hideTranslationForMemorization={
                    classroomSettings.hideTranslationForMemorization
                  }
                  onSelectSurah={handleSelectSurah}
                  onSelectAyah={setActiveAyah}
                  onChangeTranslation={setTranslationLang}
                  onToggleTajweed={() => setTajweedEnabled((prev) => !prev)}
                  onChangeFontScale={(delta) =>
                    setFontScale((prev) =>
                      Math.min(1.3, Math.max(0.85, Number((prev + delta).toFixed(2))))
                    )
                  }
                  onMuteAll={handleMuteAll}
                  onUnmuteAll={handleUnmuteAll}
                  onNextSerial={handleNextSerial}
                  onPromoteStudent={handlePromoteStudentToFirst}
                  onChangeQuranViewMode={(mode) =>
                    setClassroomSettings((prev) => ({ ...prev, quranViewMode: mode }))
                  }
                  onToggleHideTranslation={() =>
                    setClassroomSettings((prev) => ({
                      ...prev,
                      hideTranslationForMemorization:
                        !prev.hideTranslationForMemorization,
                    }))
                  }
                  onSendStamp={handleSendStamp}
                  onDismissFeedback={() => setLatestFeedback(null)}
                />
              </div>

              {/* Right Column (25% = 3 of 12 cols) */}
              <div
                className={`lg:col-span-3 ${
                  mobileTab === 'queue' || mobileTab === 'goals' ? 'block' : 'hidden lg:block'
                }`}
              >
                <div className="hidden lg:block">
                  <RecitationQueue
                    role={role}
                    allStudents={students}
                    queueIds={queueIds}
                    activeAyah={activeAyah}
                    surahName={selectedSurah.name}
                    previewStudentId={previewStudentId}
                    queueLocked={classroomSettings.queueLocked}
                    goalsMap={tilawatGoals}
                    mobileSectionFilter="all"
                    onChangePreviewStudent={setPreviewStudentId}
                    onJoinOrLeaveQueue={handleJoinOrLeaveQueue}
                    onMoveQueueItem={handleMoveQueueItem}
                    onSkipQueueItem={handleSkipQueueItem}
                    onToggleStudentMute={handleToggleStudentMute}
                    onAdjustGoalCount={handleAdjustGoalCount}
                    onLogActiveAyah={handleLogActiveAyah}
                    onChangeDailyTarget={handleChangeDailyTarget}
                  />
                </div>
                <div className="block lg:hidden">
                  <RecitationQueue
                    role={role}
                    allStudents={students}
                    queueIds={queueIds}
                    activeAyah={activeAyah}
                    surahName={selectedSurah.name}
                    previewStudentId={previewStudentId}
                    queueLocked={classroomSettings.queueLocked}
                    goalsMap={tilawatGoals}
                    mobileSectionFilter={mobileTab === 'goals' ? 'goals' : 'queue'}
                    onChangePreviewStudent={setPreviewStudentId}
                    onJoinOrLeaveQueue={handleJoinOrLeaveQueue}
                    onMoveQueueItem={handleMoveQueueItem}
                    onSkipQueueItem={handleSkipQueueItem}
                    onToggleStudentMute={handleToggleStudentMute}
                    onAdjustGoalCount={handleAdjustGoalCount}
                    onLogActiveAyah={handleLogActiveAyah}
                    onChangeDailyTarget={handleChangeDailyTarget}
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Bottom Floating Control Bar */}
      <BottomDock
        isMicOn={currentActor.isMicOn}
        isCameraOn={currentActor.isCameraOn}
        isScreenSharing={isScreenSharing}
        isRecording={isRecording}
        onToggleMic={handleToggleCurrentMic}
        onToggleCamera={handleToggleCurrentCamera}
        onToggleScreenShare={() => setIsScreenSharing((prev) => !prev)}
        onToggleRecording={handleToggleRecording}
        onOpenTajweedGuide={() => setTajweedGuideOpen(true)}
        onOpenAudioTest={() => setAudioTestOpen(true)}
        onOpenLeaveConfirm={() => setLeaveConfirmOpen(true)}
      />

      {/* Interactive Modals */}
      <AllCoursesModal
        open={allCoursesOpen}
        courses={courses}
        activeCourseTitle={courseConfig.courseTitle}
        courseConfig={courseConfig}
        onClose={() => setAllCoursesOpen(false)}
        onSelectCourseForClassroom={(course) => {
          handleSelectActiveCourse(course);
          setWorkspaceView('classroom');
        }}
        onEnrollCourse={(course) => {
          handleSelectActiveCourse(course);
          setAuthModalMode('signup');
          setAuthModalOpen(true);
        }}
      />
      <UstadFullscreenModal
        open={fullscreenUstadOpen}
        ustad={ustad}
        lessonTitle={`${selectedSurah.id}. ${selectedSurah.name}`}
        activeAyah={activeAyah}
        clips={publishedVideos}
        onSelectClipUrl={(url) =>
          setUstad((prev) => ({ ...prev, videoUrl: url }))
        }
        onClose={() => setFullscreenUstadOpen(false)}
      />
      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        currentUser={currentUser}
        registeredAccounts={registeredAccounts}
        courseConfig={courseConfig}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onSignupSubmitted={handleSignupSubmitted}
        onFreePreviewSignup={handleFreePreviewSignup}
        onUpdateCurrentUserProfile={handleUpdateCurrentUserProfile}
        onSignOut={() => setCurrentUser(null)}
      />
      <UstadAdminModal
        open={adminPanelOpen && Boolean(adminToken)}
        onClose={() => setAdminPanelOpen(false)}
        videos={videos}
        students={students}
        queueIds={queueIds}
        settings={classroomSettings}
        isRecording={isRecording}
        maxAyahCount={selectedSurahMaxAyah}
        onPublishVideo={handlePublishVideo}
        onToggleVideoStatus={handleToggleVideoStatus}
        onDeleteVideo={handleDeleteVideo}
        onPreviewVideo={(vid) => {
          setPreviewVideoItem(vid);
          setVideosModalOpen(true);
        }}
        onUpdateSettings={(partial) =>
          setClassroomSettings((prev) => ({ ...prev, ...partial }))
        }
        onToggleStudentMic={handleToggleStudentMute}
        onToggleStudentCam={handleToggleStudentCam}
        onPromoteStudent={handlePromoteStudentToFirst}
        onToggleStudentInQueue={handleJoinOrLeaveQueue}
        onUpdateStudentAyahRange={handleUpdateStudentAyahRange}
        onMuteAllStudents={handleMuteAll}
      />
      <PublishedVideosModal
        open={videosModalOpen}
        onClose={() => setVideosModalOpen(false)}
        videos={
          adminToken
            ? videos
            : publishedVideos.filter((v) =>
                isVideoVisibleToStudent(
                  v,
                  students.find((s) => s.id === previewStudentId)
                )
              )
        }
        initialVideo={previewVideoItem}
      />
      <TajweedGuideModal
        open={tajweedGuideOpen}
        onClose={() => setTajweedGuideOpen(false)}
      />
      <AudioTestModal
        open={audioTestOpen}
        onClose={() => setAudioTestOpen(false)}
      />
      <LeaveClassModal
        open={leaveConfirmOpen}
        onCancel={() => setLeaveConfirmOpen(false)}
        onConfirmLeave={() => {
          setLeaveConfirmOpen(false);
          setHasLeftClass(true);
        }}
      />
    </div>
  );
}
