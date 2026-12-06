/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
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
  buildClassroomLivePayload,
  deleteStudentDoc,
  deleteVideoDoc,
  deserializeFeedback,
  patchStudentFields,
  patchUserProfileFields,
  recordCompletedTurnDoc,
  saveClassroomLiveState,
  saveCourseConfigDoc,
  saveCourseDoc,
  saveGoalDoc,
  saveStudentDoc,
  saveVideoDoc,
  seedDatabaseOnceIfNeeded,
  updateClassroomQueueOnly,
  updatePaymentStatusDoc,
  upsertUserProfileDoc,
  type ClassroomLiveDocShape,
} from './lib/classroomSync';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  db,
  handleFirestoreError,
  isBootstrappedAdminUser,
  isFirebaseConfigured,
  OperationType,
  signOutFirebaseUser,
} from './lib/firebase';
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

  // Firebase Auth & Real-Time Cloud Database State
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [hasAdminDoc, setHasAdminDoc] = useState<boolean>(false);
  const [cloudSeeded, setCloudSeeded] = useState<boolean>(true);
  const [isSeedingCloud, setIsSeedingCloud] = useState<boolean>(false);
  const cloudSeededRef = useRef<boolean>(false);

  // Optional Server Passcode Fallback (kept for backwards compatibility)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminAuthStatus>({
    hasConfiguredAdmin: false,
    isAuthenticated: false,
    envOverrideActive: false,
  });

  const isFirebaseAdmin = isBootstrappedAdminUser(firebaseUser) || hasAdminDoc;
  const isAdminAuthenticated = isFirebaseAdmin || Boolean(adminToken);

  // Course Catalog, Pricing, Payment Methods & Pending Enrollment Queue
  const [courses, setCourses] = useState<CourseCatalogItem[]>(INITIAL_COURSES);
  const [courseConfig, setCourseConfig] = useState<CourseConfig>(
    DEFAULT_COURSE_CONFIG
  );
  const [pendingPaymentCount, setPendingPaymentCount] = useState<number>(2);
  const [paymentRequests, setPaymentRequests] = useState<
    PaymentEnrollmentRequest[]
  >([]);

  // Auth & Region Accounts (backed by Firestore /users & /students)
  const [registeredAccounts, setRegisteredAccounts] =
    useState<AuthUserAccount[]>(SEED_ACCOUNTS);
  const [currentUser, setCurrentUser] = useState<AuthUserAccount | null>(null);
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

  // Daily Tilawat Goals state per student
  const [tilawatGoals, setTilawatGoals] =
    useState<Record<string, StudentTilawatGoal>>(INITIAL_TILAWAT_GOALS);

  // Default previewed student when viewing Student Dashboard
  const [previewStudentId, setPreviewStudentId] = useState<string>('student-amina');
  const autoAlignedUidRef = useRef<string | null>(null);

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

  // Latest classroom-live ref to prevent stale closures on Admin Firestore writes
  const liveStateRef = useRef({
    selectedSurahId,
    activeAyah,
    queueIds,
    settings: classroomSettings,
    ustad,
    courseTitle: courseConfig.courseTitle,
    liveStampCounts,
    latestFeedback,
  });
  liveStateRef.current = {
    selectedSurahId,
    activeAyah,
    queueIds,
    settings: classroomSettings,
    ustad,
    courseTitle: courseConfig.courseTitle,
    liveStampCounts,
    latestFeedback,
  };

  const syncClassroomLive = (
    overrides?: Partial<{
      selectedSurahId: number;
      activeAyah: number;
      queueIds: string[];
      settings: ClassroomSettings;
      ustad: UstadProfile;
      courseTitle: string;
      liveStampCounts: {
        mashallah: number;
        madd: number;
        ghunnah: number;
        repeat: number;
      };
      latestFeedback: FeedbackNotification | null;
    }>
  ) => {
    if (!isFirebaseAdmin) return;
    const payload = buildClassroomLivePayload({
      ...liveStateRef.current,
      ...overrides,
    });
    void saveClassroomLiveState(payload);
  };

  // Monitor Firebase Auth session state
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthReady(true);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setHasAdminDoc(false);
        setCurrentUser(null);
        setPaymentRequests([]);
        setRegisteredAccounts(SEED_ACCOUNTS);
        setCloudSeeded(true);
        cloudSeededRef.current = false;
        autoAlignedUidRef.current = null;
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', user.uid));
        setHasAdminDoc(adminSnap.exists());
      } catch {
        setHasAdminDoc(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Optional local server admin status check (kept for fallback passcode gate)
  useEffect(() => {
    let active = true;
    const checkLocalStatus = async () => {
      try {
        const statusRes = await fetch('/api/admin/status');
        if (!active || !statusRes.ok) return;
        const sData = (await statusRes.json()) as AdminAuthStatus;
        setAdminStatus(sData);
      } catch {
        // Offline or static mode
      }
    };
    void checkLocalStatus();
    return () => {
      active = false;
    };
  }, []);

  // Real-time bounded Firestore listeners gated strictly on authReady + authenticated user
  useEffect(() => {
    if (!isFirebaseConfigured || !authReady || !firebaseUser) return;

    const unsubs: Array<() => void> = [];

    // 1. Seed sentinel (/meta/seed)
    unsubs.push(
      onSnapshot(
        doc(db, 'meta', 'seed'),
        (snap) => {
          const seeded = snap.exists() && snap.data()?.seeded === true;
          cloudSeededRef.current = seeded;
          setCloudSeeded(isFirebaseAdmin ? seeded : true);
        },
        (error) => handleFirestoreError(error, OperationType.GET, 'meta/seed')
      )
    );

    // 2. Live Classroom singleton (/classroom/live)
    unsubs.push(
      onSnapshot(
        doc(db, 'classroom', 'live'),
        (snap) => {
          if (!snap.exists()) return;
          const d = snap.data() as Partial<ClassroomLiveDocShape>;
          if (typeof d.selectedSurahId === 'number') {
            setSelectedSurahId(d.selectedSurahId);
          }
          if (typeof d.activeAyah === 'number') {
            setActiveAyah(d.activeAyah);
          }
          if (Array.isArray(d.queueIds)) {
            setQueueIds(d.queueIds);
          }
          setUstad((prev) => ({
            ...prev,
            name: typeof d.ustadName === 'string' ? d.ustadName : prev.name,
            title: typeof d.ustadTitle === 'string' ? d.ustadTitle : prev.title,
            avatarUrl:
              typeof d.ustadAvatarUrl === 'string' && d.ustadAvatarUrl
                ? d.ustadAvatarUrl
                : prev.avatarUrl,
            videoUrl:
              typeof d.ustadVideoUrl === 'string' && d.ustadVideoUrl
                ? d.ustadVideoUrl
                : prev.videoUrl,
            isMuted:
              typeof d.ustadIsMuted === 'boolean' ? d.ustadIsMuted : prev.isMuted,
            isCameraOn:
              typeof d.ustadIsCameraOn === 'boolean'
                ? d.ustadIsCameraOn
                : prev.isCameraOn,
            isSpeaking:
              typeof d.ustadIsSpeaking === 'boolean'
                ? d.ustadIsSpeaking
                : prev.isSpeaking,
          }));
          setClassroomSettings((prev) => ({
            queueLocked:
              typeof d.queueLocked === 'boolean' ? d.queueLocked : prev.queueLocked,
            autoMuteStudents:
              typeof d.autoMuteStudents === 'boolean'
                ? d.autoMuteStudents
                : prev.autoMuteStudents,
            allowStudentCameras:
              typeof d.allowStudentCameras === 'boolean'
                ? d.allowStudentCameras
                : prev.allowStudentCameras,
            studentQuranLocked:
              typeof d.studentQuranLocked === 'boolean'
                ? d.studentQuranLocked
                : prev.studentQuranLocked,
            quranViewMode:
              d.quranViewMode === 'single-ayah' ? 'single-ayah' : 'whole-surah',
            hideTranslationForMemorization:
              typeof d.hideTranslationForMemorization === 'boolean'
                ? d.hideTranslationForMemorization
                : prev.hideTranslationForMemorization,
            announcement:
              typeof d.announcement === 'string' ? d.announcement : prev.announcement,
          }));
          if (d.liveStampCounts) {
            setLiveStampCounts({
              mashallah: Number(d.liveStampCounts.mashallah) || 0,
              madd: Number(d.liveStampCounts.madd) || 0,
              ghunnah: Number(d.liveStampCounts.ghunnah) || 0,
              repeat: Number(d.liveStampCounts.repeat) || 0,
            });
          }
          if (d.latestFeedback !== undefined) {
            setLatestFeedback(deserializeFeedback(d.latestFeedback));
          }
        },
        (error) =>
          handleFirestoreError(error, OperationType.GET, 'classroom/live')
      )
    );

    // 3. Course Config singleton (/courseConfig/default)
    unsubs.push(
      onSnapshot(
        doc(db, 'courseConfig', 'default'),
        (snap) => {
          if (!snap.exists()) return;
          const d = snap.data() as Partial<CourseConfig>;
          setCourseConfig((prev) => ({
            ...prev,
            courseTitle:
              typeof d.courseTitle === 'string' ? d.courseTitle : prev.courseTitle,
            priceBdt: typeof d.priceBdt === 'number' ? d.priceBdt : prev.priceBdt,
            priceUsd: typeof d.priceUsd === 'number' ? d.priceUsd : prev.priceUsd,
            billingCycle:
              d.billingCycle === 'Full Course' ? 'Full Course' : 'Monthly',
            singlePaymentMethodOnly:
              typeof d.singlePaymentMethodOnly === 'boolean'
                ? d.singlePaymentMethodOnly
                : prev.singlePaymentMethodOnly,
            primaryPaymentMethod:
              d.primaryPaymentMethod ?? prev.primaryPaymentMethod,
            requirePaymentToJoin:
              typeof d.requirePaymentToJoin === 'boolean'
                ? d.requirePaymentToJoin
                : prev.requirePaymentToJoin,
            autoApproveVerifiedTrx:
              typeof d.autoApproveVerifiedTrx === 'boolean'
                ? d.autoApproveVerifiedTrx
                : prev.autoApproveVerifiedTrx,
            paymentMethods: d.paymentMethods
              ? { ...prev.paymentMethods, ...d.paymentMethods }
              : prev.paymentMethods,
          }));
        },
        (error) =>
          handleFirestoreError(error, OperationType.GET, 'courseConfig/default')
      )
    );

    // 4. Courses Catalog
    const coursesQuery = isFirebaseAdmin
      ? query(collection(db, 'courses'), limit(50))
      : query(
          collection(db, 'courses'),
          where('isActive', '==', true),
          limit(50)
        );
    unsubs.push(
      onSnapshot(
        coursesQuery,
        (snap) => {
          if (snap.empty && !cloudSeededRef.current) return;
          const list = snap.docs.map((docSnap) => {
            const d = docSnap.data() as CourseCatalogItem;
            return { ...d, id: d.id || docSnap.id };
          });
          setCourses(list);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'courses')
      )
    );

    // 5. Published & Draft Videos
    const videosQuery = isFirebaseAdmin
      ? query(collection(db, 'videos'), limit(50))
      : query(
          collection(db, 'videos'),
          where('status', '==', 'published'),
          limit(50)
        );
    unsubs.push(
      onSnapshot(
        videosQuery,
        (snap) => {
          if (snap.empty && !cloudSeededRef.current) return;
          const list = snap.docs.map((docSnap) => {
            const d = docSnap.data() as PublishedVideo;
            return { ...d, id: d.id || docSnap.id };
          });
          setVideos(list);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'videos')
      )
    );

    // 6. Classroom Student Roster (Non-PII)
    const studentsQuery = query(
      collection(db, 'students'),
      where('isRosterMember', '==', true),
      limit(100)
    );
    unsubs.push(
      onSnapshot(
        studentsQuery,
        (snap) => {
          if (snap.empty && !cloudSeededRef.current) return;
          const list = snap.docs.map((docSnap) => {
            const d = docSnap.data() as StudentParticipant;
            return { ...d, id: d.id || docSnap.id };
          });
          setStudents(list);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'students')
      )
    );

    // 7. Completed Classroom Turns
    const turnsQuery = isFirebaseAdmin
      ? query(collection(db, 'completedTurns'), limit(100))
      : query(
          collection(db, 'completedTurns'),
          where('stampsCount', '>=', 0),
          limit(100)
        );
    unsubs.push(
      onSnapshot(
        turnsQuery,
        (snap) => {
          if (snap.empty && !cloudSeededRef.current) return;
          const list: CompletedRecitation[] = snap.docs.map((docSnap) => {
            const d = docSnap.data() as Partial<CompletedRecitation>;
            return {
              id: d.id || docSnap.id,
              studentId: d.studentId || '',
              studentName: d.studentName || 'Student',
              surahName: d.surahName || 'Surah',
              ayahRange: d.ayahRange || 'Ayah 1',
              completedAt: d.completedAt || 'Now',
              stamps: Array.isArray(d.stamps) ? d.stamps : [],
            };
          });
          setCompletedList(list);
        },
        (error) =>
          handleFirestoreError(error, OperationType.LIST, 'completedTurns')
      )
    );

    // 8. Daily Tilawat Goals (Admin reads all; student reads own)
    const goalsQuery = isFirebaseAdmin
      ? query(collection(db, 'goals'), limit(100))
      : query(
          collection(db, 'goals'),
          where('ownerUid', '==', firebaseUser.uid),
          limit(10)
        );
    unsubs.push(
      onSnapshot(
        goalsQuery,
        (snap) => {
          if (snap.empty && !cloudSeededRef.current) return;
          const nextMap: Record<string, StudentTilawatGoal> = {};
          for (const docSnap of snap.docs) {
            const d = docSnap.data() as StudentTilawatGoal;
            const sid = d.studentId || docSnap.id;
            nextMap[sid] = {
              studentId: sid,
              ownerUid: d.ownerUid,
              dailyTarget: Number(d.dailyTarget) || 10,
              memorizedCount: Number(d.memorizedCount) || 0,
              reviewedCount: Number(d.reviewedCount) || 0,
              loggedAyahNumbers: Array.isArray(d.loggedAyahNumbers)
                ? d.loggedAyahNumbers
                : [],
            };
          }
          if (isFirebaseAdmin) {
            setTilawatGoals(nextMap);
          } else if (Object.keys(nextMap).length > 0) {
            setTilawatGoals((prev) => ({ ...prev, ...nextMap }));
          }
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'goals')
      )
    );

    // 9. Private User Profiles (Admin lists all; student reads own /users/{uid})
    if (isFirebaseAdmin) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'users'), limit(100)),
          (snap) => {
            if (snap.empty && !cloudSeededRef.current) return;
            const accounts: AuthUserAccount[] = snap.docs.map((docSnap) => {
              const d = docSnap.data() as Partial<AuthUserAccount> & {
                uid?: string;
              };
              return {
                id: d.uid || docSnap.id,
                fullName: d.fullName || 'Student',
                email: d.email || '',
                role: d.role === 'ustad' ? 'ustad' : 'student',
                region: d.region ?? {
                  label: 'Dhaka, Bangladesh',
                  lat: 23.8103,
                  lng: 90.4125,
                },
                avatarUrl: d.avatarUrl,
                paymentVerified: d.paymentVerified,
                lastPaymentDate: d.lastPaymentDate,
                accessTier: d.accessTier,
                approvalStatus: d.approvalStatus,
                registeredAt: d.registeredAt,
              };
            });
            setRegisteredAccounts(accounts);
            const self = accounts.find((a) => a.id === firebaseUser.uid);
            if (self) setCurrentUser(self);
          },
          (error) => handleFirestoreError(error, OperationType.LIST, 'users')
        )
      );
    } else {
      unsubs.push(
        onSnapshot(
          doc(db, 'users', firebaseUser.uid),
          (snap) => {
            if (!snap.exists()) return;
            const d = snap.data() as Partial<AuthUserAccount> & {
              uid?: string;
            };
            const selfAccount: AuthUserAccount = {
              id: d.uid || snap.id,
              fullName:
                d.fullName || firebaseUser.displayName || 'MoktabAcademy Student',
              email: d.email || firebaseUser.email || '',
              role: d.role === 'ustad' ? 'ustad' : 'student',
              region: d.region ?? {
                label: 'Dhaka, Bangladesh',
                lat: 23.8103,
                lng: 90.4125,
              },
              avatarUrl: d.avatarUrl ?? firebaseUser.photoURL ?? undefined,
              paymentVerified: d.paymentVerified,
              lastPaymentDate: d.lastPaymentDate,
              accessTier: d.accessTier,
              approvalStatus: d.approvalStatus,
              registeredAt: d.registeredAt,
            };
            setCurrentUser(selfAccount);
            setRegisteredAccounts((prev) => {
              const idx = prev.findIndex((a) => a.id === selfAccount.id);
              if (idx === -1) return [selfAccount, ...prev];
              return prev.map((a) => (a.id === selfAccount.id ? selfAccount : a));
            });
          },
          (error) =>
            handleFirestoreError(
              error,
              OperationType.GET,
              `users/${firebaseUser.uid}`
            )
        )
      );
    }

    // 10. Private Payment Verification Requests (Admin lists all; student lists own)
    const paymentsQuery = isFirebaseAdmin
      ? query(collection(db, 'payments'), limit(100))
      : query(
          collection(db, 'payments'),
          where('ownerUid', '==', firebaseUser.uid),
          limit(25)
        );
    unsubs.push(
      onSnapshot(
        paymentsQuery,
        (snap) => {
          const list = snap.docs.map((docSnap) => {
            const d = docSnap.data() as PaymentEnrollmentRequest;
            return { ...d, id: d.id || docSnap.id };
          });
          setPaymentRequests(list);
          setPendingPaymentCount(
            list.filter((p) => p.status === 'pending').length
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'payments')
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, firebaseUser, isFirebaseAdmin]);

  // Auto-select signed-in student's own tile on first load after auth
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'student') return;
    if (autoAlignedUidRef.current === currentUser.id) return;
    if (students.some((s) => s.id === currentUser.id)) {
      autoAlignedUidRef.current = currentUser.id;
      setPreviewStudentId(currentUser.id);
    }
  }, [currentUser, students]);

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

  const handleSeedDatabase = async () => {
    if (!firebaseUser || !isFirebaseAdmin) return;
    setIsSeedingCloud(true);
    try {
      const classroomPayload = buildClassroomLivePayload(liveStateRef.current);
      await seedDatabaseOnceIfNeeded({
        adminUid: firebaseUser.uid,
        adminEmail: firebaseUser.email || ADMIN_BOOTSTRAP_EMAIL,
        classroomPayload,
        courseConfig,
        courses,
        videos,
        students,
        goals: tilawatGoals,
      });
      cloudSeededRef.current = true;
      setCloudSeeded(true);
      setHasAdminDoc(true);
    } finally {
      setIsSeedingCloud(false);
    }
  };

  const handleSelectSurah = (surahId: number) => {
    setSelectedSurahId(surahId);
    const cached = loadedSurahs[surahId];
    const catalogMeta = SURAH_CATALOG.find((s) => s.id === surahId);
    const nextMaxAyah =
      cached?.ayahs.length || catalogMeta?.ayahCount || 30;
    const nextAyah = cached?.ayahs[0]?.number ?? 1;

    setActiveAyah(nextAyah);
    const updatedStudents = students.map((s) => {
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
    });
    setStudents(updatedStudents);

    if (isFirebaseAdmin) {
      syncClassroomLive({ selectedSurahId: surahId, activeAyah: nextAyah });
      for (const s of updatedStudents) {
        const orig = students.find((o) => o.id === s.id);
        if (
          orig &&
          (orig.targetAyahStart !== s.targetAyahStart ||
            orig.targetAyahEnd !== s.targetAyahEnd)
        ) {
          void patchStudentFields(s.id, {
            targetAyahStart: s.targetAyahStart,
            targetAyahEnd: s.targetAyahEnd,
          });
        }
      }
    }
  };

  const handleSelectAyah = (ayahNum: number) => {
    setActiveAyah(ayahNum);
    if (isFirebaseAdmin) {
      syncClassroomLive({ activeAyah: ayahNum });
    }
  };

  const handleUpdateUstadProfile = (partial: Partial<UstadProfile>) => {
    const nextUstad = { ...ustad, ...partial };
    setUstad(nextUstad);
    if (isFirebaseAdmin) {
      syncClassroomLive({ ustad: nextUstad });
    }
  };

  const handleUpdateClassroomSettings = (partial: Partial<ClassroomSettings>) => {
    const nextSettings = { ...classroomSettings, ...partial };
    setClassroomSettings(nextSettings);
    if (isFirebaseAdmin) {
      syncClassroomLive({ settings: nextSettings });
    }
  };

  const handleToggleStudentMute = (studentId: string) => {
    const target = students.find((s) => s.id === studentId);
    if (!target) return;
    const nextMuted = !target.isMuted;
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, isMuted: nextMuted } : s))
    );
    if (
      firebaseUser &&
      (isFirebaseAdmin || target.ownerUid === firebaseUser.uid)
    ) {
      void patchStudentFields(studentId, { isMuted: nextMuted });
    }
  };

  const handleToggleStudentCam = (studentId: string) => {
    const target = students.find((s) => s.id === studentId);
    if (!target) return;
    const nextCam = !target.isCameraOn;
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, isCameraOn: nextCam } : s))
    );
    if (
      firebaseUser &&
      (isFirebaseAdmin || target.ownerUid === firebaseUser.uid)
    ) {
      void patchStudentFields(studentId, { isCameraOn: nextCam });
    }
  };

  const handleMuteAll = () => {
    setStudents((prev) => prev.map((s) => ({ ...s, isMuted: true })));
    if (isFirebaseAdmin) {
      for (const s of students) {
        if (!s.isMuted) void patchStudentFields(s.id, { isMuted: true });
      }
    }
  };

  const handleUnmuteAll = () => {
    setStudents((prev) => prev.map((s) => ({ ...s, isMuted: false })));
    if (isFirebaseAdmin) {
      for (const s of students) {
        if (s.isMuted) void patchStudentFields(s.id, { isMuted: false });
      }
    }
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
      if (isFirebaseAdmin) {
        void saveVideoDoc(recClip, true);
      }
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

    let recordedTurn: CompletedRecitation | null = null;
    if (finishingStudent) {
      const receivedStamps = turnStampsMap[finishingStudent.id] ?? [];
      recordedTurn = {
        id: `${finishingStudent.id}-${Date.now()}`,
        studentId: finishingStudent.id,
        studentName: finishingStudent.fullName,
        surahName: selectedSurah.name,
        ayahRange: `Ayah ${finishingStudent.targetAyahStart}–${finishingStudent.targetAyahEnd}`,
        completedAt: nowLabel,
        stamps: receivedStamps,
      };
      setCompletedList((prev) => [recordedTurn!, ...prev]);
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

    let nextAyahValue = activeAyah;
    if (nextStudent) {
      nextAyahValue = Math.min(
        nextStudent.targetAyahStart,
        selectedSurah.ayahs[selectedSurah.ayahs.length - 1]?.number ?? 1
      );
      setActiveAyah(nextAyahValue);
    }

    if (isFirebaseAdmin) {
      syncClassroomLive({
        queueIds: remainingIds,
        activeAyah: nextAyahValue,
      });
      if (finishingStudent) {
        void patchStudentFields(finishingId, {
          isMuted: true,
          hasHandRaised: false,
        });
      }
      if (nextId) {
        void patchStudentFields(nextId, { isMuted: false });
      }
      if (recordedTurn) {
        void recordCompletedTurnDoc(recordedTurn);
      }
    }
  };

  const handleMoveQueueItem = (studentId: string, direction: 'up' | 'down') => {
    const idx = queueIds.indexOf(studentId);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= queueIds.length) return;

    const prevFirst = queueIds[0];
    const next = [...queueIds];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    const newFirstId = next[0];

    setQueueIds(next);
    setStudents((curr) =>
      curr.map((s) => {
        if (s.id === newFirstId) return { ...s, isMuted: false };
        if (s.id === prevFirst && prevFirst !== newFirstId) {
          return { ...s, isMuted: true };
        }
        return s;
      })
    );

    if (isFirebaseAdmin) {
      syncClassroomLive({ queueIds: next });
      if (newFirstId) void patchStudentFields(newFirstId, { isMuted: false });
      if (prevFirst && prevFirst !== newFirstId) {
        void patchStudentFields(prevFirst, { isMuted: true });
      }
    }
  };

  const handlePromoteStudentToFirst = (studentId: string) => {
    const prevFirst = queueIds[0];
    const filtered = queueIds.filter((id) => id !== studentId);
    const next = [studentId, ...filtered];

    setQueueIds(next);
    setStudents((curr) =>
      curr.map((s) => {
        if (s.id === studentId) return { ...s, isMuted: false, hasHandRaised: true };
        if (prevFirst && s.id === prevFirst && prevFirst !== studentId) {
          return { ...s, isMuted: true };
        }
        return s;
      })
    );

    if (isFirebaseAdmin) {
      syncClassroomLive({ queueIds: next });
      void patchStudentFields(studentId, { isMuted: false, hasHandRaised: true });
      if (prevFirst && prevFirst !== studentId) {
        void patchStudentFields(prevFirst, { isMuted: true });
      }
    }
  };

  const handleSkipQueueItem = (studentId: string) => {
    const isSkippingActive = queueIds[0] === studentId;
    const remaining = queueIds.filter((id) => id !== studentId);
    const newFirst = remaining[0];

    setQueueIds(remaining);
    setStudents((curr) =>
      curr.map((s) => {
        if (s.id === studentId) return { ...s, isMuted: true, hasHandRaised: false };
        if (isSkippingActive && newFirst && s.id === newFirst) {
          return { ...s, isMuted: false };
        }
        return s;
      })
    );

    if (isFirebaseAdmin) {
      syncClassroomLive({ queueIds: remaining });
      void patchStudentFields(studentId, { isMuted: true, hasHandRaised: false });
      if (isSkippingActive && newFirst) {
        void patchStudentFields(newFirst, { isMuted: false });
      }
    }
  };

  const handleJoinOrLeaveQueue = (studentId: string) => {
    const target = students.find((s) => s.id === studentId);
    const exists = queueIds.includes(studentId);
    const prevFirst = queueIds[0];

    if (exists) {
      const remaining = queueIds.filter((id) => id !== studentId);
      const newFirst = remaining[0];

      setQueueIds(remaining);
      setStudents((curr) =>
        curr.map((s) => {
          if (s.id === studentId) return { ...s, isMuted: true, hasHandRaised: false };
          if (prevFirst === studentId && newFirst && s.id === newFirst) {
            return { ...s, isMuted: false };
          }
          return s;
        })
      );

      if (isFirebaseAdmin) {
        syncClassroomLive({ queueIds: remaining });
        void patchStudentFields(studentId, { isMuted: true, hasHandRaised: false });
        if (prevFirst === studentId && newFirst) {
          void patchStudentFields(newFirst, { isMuted: false });
        }
      } else if (
        firebaseUser &&
        !classroomSettings.queueLocked &&
        (target?.ownerUid === firebaseUser.uid || studentId === firebaseUser.uid)
      ) {
        void updateClassroomQueueOnly(remaining);
        void patchStudentFields(studentId, { isMuted: true, hasHandRaised: false });
      }
    } else {
      if (classroomSettings.queueLocked) return;
      const next = [...queueIds, studentId];
      const nextMuted = next[0] !== studentId;

      setQueueIds(next);
      setStudents((curr) =>
        curr.map((s) =>
          s.id === studentId
            ? { ...s, hasHandRaised: true, isMuted: nextMuted }
            : s
        )
      );

      if (isFirebaseAdmin) {
        syncClassroomLive({ queueIds: next });
        void patchStudentFields(studentId, {
          hasHandRaised: true,
          isMuted: nextMuted,
        });
      } else if (
        firebaseUser &&
        (target?.ownerUid === firebaseUser.uid || studentId === firebaseUser.uid)
      ) {
        void updateClassroomQueueOnly(next);
        void patchStudentFields(studentId, {
          hasHandRaised: true,
          isMuted: nextMuted,
        });
      }
    }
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
    if (isFirebaseAdmin) {
      void patchStudentFields(studentId, {
        targetAyahStart: safeStart,
        targetAyahEnd: safeEnd,
      });
    }
  };

  const handleMatchAllStudentsAyahs = () => {
    const maxAyah = selectedSurahMaxAyah;
    const count = Math.max(1, students.length);
    const span = Math.max(1, Math.floor(maxAyah / count));
    const updated = students.map((s, idx) => {
      const start = Math.min(maxAyah, ((idx * span) % maxAyah) + 1);
      const end = Math.min(maxAyah, start + span - 1);
      return {
        ...s,
        targetAyahStart: start,
        targetAyahEnd: Math.max(start, end),
      };
    });
    setStudents(updated);

    if (isFirebaseAdmin) {
      for (const s of updated) {
        void patchStudentFields(s.id, {
          targetAyahStart: s.targetAyahStart,
          targetAyahEnd: s.targetAyahEnd,
        });
      }
    }
  };

  const handleUpdateStudentPaymentDate = (studentId: string, isoDate: string) => {
    const targetMonth = getMonthKey(isoDate);
    const todayMonth = getMonthKey(getTodayIso());
    const isTodayOrRecent = targetMonth === todayMonth;

    const target = students.find((s) => s.id === studentId);
    const existingMonths = new Set(target?.paidMonths ?? []);
    if (isTodayOrRecent) {
      existingMonths.add(targetMonth);
    } else {
      existingMonths.delete(todayMonth);
    }
    const nextPaidMonths = Array.from(existingMonths);

    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              lastPaymentDate: isoDate,
              paymentPlan: courseConfig.billingCycle,
              paidMonths: nextPaidMonths,
              accessTier: 'paid',
            }
          : s
      )
    );

    if (isFirebaseAdmin && target) {
      void patchStudentFields(studentId, {
        lastPaymentDate: isoDate,
        paymentPlan: courseConfig.billingCycle,
        paidMonths: nextPaidMonths,
        accessTier: 'paid',
      });
    }
  };

  const handleToggleStudentPaidMonth = (studentId: string, monthKey: string) => {
    const target = students.find((s) => s.id === studentId);
    if (!target) return;

    const set = new Set(target.paidMonths ?? []);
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
        : target.lastPaymentDate;
    const nextTier = nextPaidMonths.length > 0 ? 'paid' : target.accessTier;

    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              paidMonths: nextPaidMonths,
              lastPaymentDate: updatedLastDate,
              accessTier: nextTier,
            }
          : s
      )
    );

    if (isFirebaseAdmin) {
      void patchStudentFields(studentId, {
        paidMonths: nextPaidMonths,
        lastPaymentDate: updatedLastDate,
        accessTier: nextTier,
      });
    }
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
    if (isFirebaseAdmin) {
      void saveVideoDoc(newVideo, true);
    }
  };

  const handleToggleVideoStatus = (videoId: string) => {
    const target = videos.find((v) => v.id === videoId);
    if (!target) return;
    const updated: PublishedVideo = {
      ...target,
      status: target.status === 'published' ? 'draft' : 'published',
    };
    setVideos((prev) => prev.map((v) => (v.id === videoId ? updated : v)));
    if (isFirebaseAdmin) {
      void saveVideoDoc(updated, false);
    }
  };

  const handleDeleteVideo = (videoId: string) => {
    setVideos((prev) => prev.filter((v) => v.id !== videoId));
    if (isFirebaseAdmin) {
      void deleteVideoDoc(videoId);
    }
  };

  const handleSendStamp = (stamp: TajweedStamp) => {
    const recipient = activeReciter ?? students[0];
    if (!recipient) return;
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const nextFeedback: FeedbackNotification = {
      id: `${stamp.id}-${Date.now()}`,
      stamp,
      recipientName: recipient.fullName,
      ayahNumber: activeAyah,
      timestamp: nowLabel,
    };
    const nextCounts = {
      mashallah: liveStampCounts.mashallah + (stamp.id === 'mashallah' ? 1 : 0),
      madd:
        liveStampCounts.madd +
        (stamp.id === 'lengthen-madd' || stamp.id === 'madd' ? 1 : 0),
      ghunnah:
        liveStampCounts.ghunnah +
        (stamp.id === 'apply-ghunnah' || stamp.id === 'ghunnah' ? 1 : 0),
      repeat:
        liveStampCounts.repeat +
        (stamp.id === 'repeat-ayah' || stamp.id === 'repeat' ? 1 : 0),
    };

    setLatestFeedback(nextFeedback);
    setLiveStampCounts(nextCounts);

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

    if (isFirebaseAdmin) {
      syncClassroomLive({
        latestFeedback: nextFeedback,
        liveStampCounts: nextCounts,
      });
    }
  };

  // Daily Tilawat Goals Handlers
  const handleAdjustGoalCount = (
    studentId: string,
    field: 'memorizedCount' | 'reviewedCount',
    delta: number
  ) => {
    const target = students.find((s) => s.id === studentId);
    const existing = tilawatGoals[studentId];
    const nextGoal: StudentTilawatGoal = {
      studentId,
      ownerUid: existing?.ownerUid ?? target?.ownerUid ?? firebaseUser?.uid,
      dailyTarget: existing?.dailyTarget ?? 10,
      memorizedCount: Math.max(
        0,
        (existing?.memorizedCount ?? 0) + (field === 'memorizedCount' ? delta : 0)
      ),
      reviewedCount: Math.max(
        0,
        (existing?.reviewedCount ?? 0) + (field === 'reviewedCount' ? delta : 0)
      ),
      loggedAyahNumbers: existing?.loggedAyahNumbers ?? [],
    };
    setTilawatGoals((prev) => ({ ...prev, [studentId]: nextGoal }));

    if (
      firebaseUser &&
      (isFirebaseAdmin ||
        target?.ownerUid === firebaseUser.uid ||
        studentId === firebaseUser.uid)
    ) {
      void saveGoalDoc(nextGoal, !existing);
    }
  };

  const handleLogActiveAyah = (
    studentId: string,
    mode: 'memorized' | 'reviewed',
    ayahNum: number
  ) => {
    const target = students.find((s) => s.id === studentId);
    const existing = tilawatGoals[studentId];
    const existingList = existing?.loggedAyahNumbers ?? [];
    const updatedAyahs = existingList.includes(ayahNum)
      ? existingList
      : [...existingList, ayahNum];
    const nextGoal: StudentTilawatGoal = {
      studentId,
      ownerUid: existing?.ownerUid ?? target?.ownerUid ?? firebaseUser?.uid,
      dailyTarget: existing?.dailyTarget ?? 10,
      memorizedCount:
        (existing?.memorizedCount ?? 0) + (mode === 'memorized' ? 1 : 0),
      reviewedCount:
        (existing?.reviewedCount ?? 0) + (mode === 'reviewed' ? 1 : 0),
      loggedAyahNumbers: updatedAyahs,
    };
    setTilawatGoals((prev) => ({ ...prev, [studentId]: nextGoal }));

    if (
      firebaseUser &&
      (isFirebaseAdmin ||
        target?.ownerUid === firebaseUser.uid ||
        studentId === firebaseUser.uid)
    ) {
      void saveGoalDoc(nextGoal, !existing);
    }
  };

  const handleChangeDailyTarget = (studentId: string, targetValue: number) => {
    const target = students.find((s) => s.id === studentId);
    const existing = tilawatGoals[studentId];
    const nextGoal: StudentTilawatGoal = {
      studentId,
      ownerUid: existing?.ownerUid ?? target?.ownerUid ?? firebaseUser?.uid,
      dailyTarget: targetValue,
      memorizedCount: existing?.memorizedCount ?? 0,
      reviewedCount: existing?.reviewedCount ?? 0,
      loggedAyahNumbers: existing?.loggedAyahNumbers ?? [],
    };
    setTilawatGoals((prev) => ({ ...prev, [studentId]: nextGoal }));

    if (
      firebaseUser &&
      (isFirebaseAdmin ||
        target?.ownerUid === firebaseUser.uid ||
        studentId === firebaseUser.uid)
    ) {
      void saveGoalDoc(nextGoal, !existing);
    }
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
          ownerUid: firebaseUser?.uid ?? account.id,
          name: account.fullName.split(' ')[0],
          fullName: account.fullName,
          avatarUrl: account.avatarUrl,
          avatarVariant: 'bilal',
          isMuted: true,
          isCameraOn: true,
          signalStrength: 4,
          targetAyahStart: startAyah,
          targetAyahEnd: Math.min(selectedSurahMaxAyah, startAyah + 2),
          location: account.region.label,
          hasHandRaised: false,
          paymentPlan: courseConfig.billingCycle,
          paidMonths: [],
          accessTier: account.accessTier ?? 'free-preview',
          approvalStatus: account.approvalStatus ?? 'pending',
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

    const accountId = payment.studentId || `student-${payment.id}`;
    const todayIso = getTodayIso();
    const currentMonth = getMonthKey(todayIso);
    const account: AuthUserAccount = {
      id: accountId,
      fullName: payment.fullName,
      email: payment.email,
      role: 'student',
      region: payment.region,
      paymentVerified: true,
      accessTier: 'paid',
      approvalStatus: 'approved',
      lastPaymentDate: todayIso,
    };

    const existingAccount = registeredAccounts.find(
      (a) =>
        a.id === accountId ||
        a.email.toLowerCase() === payment.email.toLowerCase()
    );
    setRegisteredAccounts((prev) => {
      if (existingAccount) {
        return prev.map((a) =>
          a.id === existingAccount.id ? { ...a, ...account, id: existingAccount.id } : a
        );
      }
      return [account, ...prev];
    });
    if (isFirebaseAdmin) {
      void upsertUserProfileDoc(
        existingAccount ? { ...account, id: existingAccount.id } : account,
        !existingAccount
      );
    }

    const clampedStart = Math.min(
      Math.max(1, payment.targetAyahStart),
      selectedSurahMaxAyah
    );
    const clampedEnd = Math.min(
      Math.max(clampedStart, payment.targetAyahEnd),
      selectedSurahMaxAyah
    );

    const existingStudent = students.find(
      (s) =>
        s.id === accountId ||
        s.fullName.toLowerCase() === payment.fullName.toLowerCase()
    );

    if (existingStudent) {
      const nextPaidMonths = Array.from(
        new Set([...(existingStudent.paidMonths ?? []), currentMonth])
      );
      setStudents((prev) =>
        prev.map((s) =>
          s.id === existingStudent.id
            ? {
                ...s,
                lastPaymentDate: todayIso,
                paymentPlan: courseConfig.billingCycle,
                paidMonths: nextPaidMonths,
                accessTier: 'paid',
                approvalStatus: 'approved',
              }
            : s
        )
      );
      if (isFirebaseAdmin) {
        void patchStudentFields(existingStudent.id, {
          lastPaymentDate: todayIso,
          paymentPlan: courseConfig.billingCycle,
          paidMonths: nextPaidMonths,
          accessTier: 'paid',
          approvalStatus: 'approved',
        });
      }
    } else {
      const newStudent: StudentParticipant = {
        id: accountId,
        ownerUid: accountId.startsWith('student-') ? undefined : accountId,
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
        paidMonths: [currentMonth],
        accessTier: 'paid',
        approvalStatus: 'approved',
      };
      setStudents((prev) => [...prev, newStudent]);
      if (isFirebaseAdmin) {
        void saveStudentDoc(newStudent, true);
      }
    }

    if (!tilawatGoals[accountId]) {
      const newGoal: StudentTilawatGoal = {
        studentId: accountId,
        dailyTarget: 10,
        memorizedCount: 0,
        reviewedCount: 0,
        loggedAyahNumbers: [],
      };
      setTilawatGoals((prev) => ({ ...prev, [accountId]: newGoal }));
      if (isFirebaseAdmin) {
        void saveGoalDoc(newGoal, true);
      }
    }

    if (payment.joinQueueImmediately && !classroomSettings.queueLocked) {
      const nextQueue = queueIds.includes(accountId)
        ? queueIds
        : [...queueIds, accountId];
      setQueueIds(nextQueue);
      if (isFirebaseAdmin) {
        syncClassroomLive({ queueIds: nextQueue });
      }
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
        (a) =>
          a.id === accountWithStatus.id ||
          a.email.toLowerCase() === accountWithStatus.email.toLowerCase()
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
        ownerUid: accountWithStatus.id,
        name: accountWithStatus.fullName.split(' ')[0],
        fullName: accountWithStatus.fullName,
        avatarUrl: accountWithStatus.avatarUrl,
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
          ownerUid: accountWithStatus.id,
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
    setPaymentRequests((prev) =>
      prev.some((p) => p.id === enrollment.id) ? prev : [enrollment, ...prev]
    );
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
    setPaymentRequests((prev) =>
      prev.some((p) => p.id === enrollment.id) ? prev : [enrollment, ...prev]
    );
  };

  const handleSaveCourseConfig = async (
    nextConfig: CourseConfig
  ): Promise<boolean> => {
    if (isFirebaseAdmin) {
      await saveCourseConfigDoc(nextConfig);
      setCourseConfig(nextConfig);
      syncClassroomLive({ courseTitle: nextConfig.courseTitle });
      return true;
    }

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
    const targetPayment = paymentRequests.find((p) => p.id === paymentId);
    if (isFirebaseAdmin) {
      await updatePaymentStatusDoc(paymentId, 'approved');
      setPaymentRequests((prev) => {
        const next = prev.map((p) =>
          p.id === paymentId ? { ...p, status: 'approved' as const } : p
        );
        setPendingPaymentCount(next.filter((p) => p.status === 'pending').length);
        return next;
      });
      if (targetPayment) {
        enrollPaidStudentFromPayment(
          { ...targetPayment, status: 'approved' },
          false
        );
      }
      return;
    }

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
          const next = prev.map((p) => (p.id === paymentId ? data.payment! : p));
          setPendingPaymentCount(next.filter((p) => p.status === 'pending').length);
          return next;
        });
        enrollPaidStudentFromPayment(data.payment, false);
      }
    } catch {
      // Ignore transient errors
    }
  };

  const handleRejectPayment = async (paymentId: string): Promise<void> => {
    if (isFirebaseAdmin) {
      await updatePaymentStatusDoc(paymentId, 'rejected');
      setPaymentRequests((prev) => {
        const next = prev.map((p) =>
          p.id === paymentId ? { ...p, status: 'rejected' as const } : p
        );
        setPendingPaymentCount(next.filter((p) => p.status === 'pending').length);
        return next;
      });
      return;
    }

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
          const next = prev.map((p) => (p.id === paymentId ? data.payment! : p));
          setPendingPaymentCount(next.filter((p) => p.status === 'pending').length);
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
      const updatedAccount: AuthUserAccount | null = targetAcc
        ? {
            ...targetAcc,
            approvalStatus: 'approved',
            paymentVerified: true,
            accessTier: 'paid',
            lastPaymentDate: todayIso,
          }
        : null;

      setRegisteredAccounts((prev) =>
        prev.map((acc) => (acc.id === id && updatedAccount ? updatedAccount : acc))
      );

      if (updatedAccount && isFirebaseAdmin) {
        void upsertUserProfileDoc(updatedAccount, false);
      }

      if (targetAcc) {
        const existingStudent = students.find(
          (s) =>
            s.id === id ||
            s.fullName.trim().toLowerCase() ===
              targetAcc.fullName.trim().toLowerCase()
        );
        if (existingStudent) {
          const nextPaidMonths = Array.from(
            new Set([...(existingStudent.paidMonths ?? []), currentMonth])
          );
          setStudents((prev) =>
            prev.map((s) =>
              s.id === existingStudent.id
                ? {
                    ...s,
                    approvalStatus: 'approved',
                    accessTier: 'paid',
                    lastPaymentDate: todayIso,
                    paidMonths: nextPaidMonths,
                  }
                : s
            )
          );
          if (isFirebaseAdmin) {
            void patchStudentFields(existingStudent.id, {
              approvalStatus: 'approved',
              accessTier: 'paid',
              lastPaymentDate: todayIso,
              paidMonths: nextPaidMonths,
            });
          }
        } else {
          const startAyah = Math.min(activeAyah, selectedSurahMaxAyah);
          const approvedStudent: StudentParticipant = {
            id: targetAcc.id,
            ownerUid: targetAcc.id.startsWith('student-') ? undefined : targetAcc.id,
            name: targetAcc.fullName.split(' ')[0],
            fullName: targetAcc.fullName,
            avatarUrl: targetAcc.avatarUrl,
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
          setStudents((prev) => [...prev, approvedStudent]);
          if (isFirebaseAdmin) {
            void saveStudentDoc(approvedStudent, true);
          }
        }

        if (!tilawatGoals[targetAcc.id]) {
          const newGoal: StudentTilawatGoal = {
            studentId: targetAcc.id,
            dailyTarget: 10,
            memorizedCount: 0,
            reviewedCount: 0,
            loggedAyahNumbers: [],
          };
          setTilawatGoals((prev) => ({ ...prev, [targetAcc.id]: newGoal }));
          if (isFirebaseAdmin) {
            void saveGoalDoc(newGoal, true);
          }
        }
      }
      return;
    }

    // source === 'student'
    const targetSt = students.find((s) => s.id === id);
    const nextPaidMonths = Array.from(
      new Set([...(targetSt?.paidMonths ?? []), currentMonth])
    );
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              approvalStatus: 'approved',
              accessTier: 'paid',
              lastPaymentDate: todayIso,
              paidMonths: nextPaidMonths,
            }
          : s
      )
    );
    if (isFirebaseAdmin && targetSt) {
      void patchStudentFields(id, {
        approvalStatus: 'approved',
        accessTier: 'paid',
        lastPaymentDate: todayIso,
        paidMonths: nextPaidMonths,
      });
    }
    if (targetSt) {
      const matchingAcc = registeredAccounts.find(
        (acc) =>
          acc.id === id ||
          acc.fullName.trim().toLowerCase() ===
            targetSt.fullName.trim().toLowerCase()
      );
      if (matchingAcc) {
        const updatedAcc: AuthUserAccount = {
          ...matchingAcc,
          approvalStatus: 'approved',
          paymentVerified: true,
          accessTier: 'paid',
          lastPaymentDate: todayIso,
        };
        setRegisteredAccounts((prev) =>
          prev.map((acc) => (acc.id === matchingAcc.id ? updatedAcc : acc))
        );
        if (isFirebaseAdmin) {
          void upsertUserProfileDoc(updatedAcc, false);
        }
      }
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
      prev.map((acc) => {
        if (
          acc.id === id ||
          (matchName && acc.fullName.trim().toLowerCase() === matchName)
        ) {
          const updated = { ...acc, approvalStatus: 'rejected' as const };
          if (isFirebaseAdmin) void upsertUserProfileDoc(updated, false);
          return updated;
        }
        return acc;
      })
    );
    setStudents((prev) =>
      prev.map((s) => {
        if (
          s.id === id ||
          (matchName && s.fullName.trim().toLowerCase() === matchName)
        ) {
          if (isFirebaseAdmin) {
            void patchStudentFields(s.id, { approvalStatus: 'rejected' });
          }
          return { ...s, approvalStatus: 'rejected' };
        }
        return s;
      })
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
    if (isFirebaseAdmin) {
      await signOutFirebaseUser();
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
      approvalStatus: tier === 'paid' ? 'approved' : 'pending',
    };
    const newGoal: StudentTilawatGoal = {
      studentId: id,
      dailyTarget: 10,
      memorizedCount: 0,
      reviewedCount: 0,
      loggedAyahNumbers: [],
    };
    const nextQueue =
      payload.joinQueue && !classroomSettings.queueLocked
        ? [...queueIds, id]
        : queueIds;

    setStudents((prev) => [...prev, newStudent]);
    setTilawatGoals((prev) => ({ ...prev, [id]: newGoal }));
    if (nextQueue !== queueIds) {
      setQueueIds(nextQueue);
    }

    if (isFirebaseAdmin) {
      void saveStudentDoc(newStudent, true);
      void saveGoalDoc(newGoal, true);
      if (nextQueue !== queueIds) {
        syncClassroomLive({ queueIds: nextQueue });
      }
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
        approvalStatus: item.accessTier === 'paid' ? 'approved' : 'pending',
      });

      if (item.joinQueue && !classroomSettings.queueLocked) {
        addedIds.push(id);
      }
    });

    if (newStudents.length === 0) return;

    setStudents((prev) => [...prev, ...newStudents]);
    const newGoals: StudentTilawatGoal[] = [];
    setTilawatGoals((prev) => {
      const next = { ...prev };
      for (const st of newStudents) {
        if (!next[st.id]) {
          const g: StudentTilawatGoal = {
            studentId: st.id,
            dailyTarget: 10,
            memorizedCount: 0,
            reviewedCount: 0,
            loggedAyahNumbers: [],
          };
          next[st.id] = g;
          newGoals.push(g);
        }
      }
      return next;
    });

    const nextQueue =
      addedIds.length > 0
        ? [...queueIds, ...addedIds.filter((id) => !queueIds.includes(id))]
        : queueIds;
    if (addedIds.length > 0) {
      setQueueIds(nextQueue);
    }

    if (isFirebaseAdmin) {
      for (const st of newStudents) {
        void saveStudentDoc(st, true);
      }
      for (const g of newGoals) {
        void saveGoalDoc(g, true);
      }
      if (addedIds.length > 0) {
        syncClassroomLive({ queueIds: nextQueue });
      }
    }
  };

  const handleUpdateStudentProfile = (
    studentId: string,
    updates: { fullName?: string; location?: string; avatarUrl?: string }
  ) => {
    const targetStudent = students.find((s) => s.id === studentId);
    const nextFullName = updates.fullName ?? targetStudent?.fullName ?? 'Student';
    const nextFirstName = nextFullName.split(' ')[0] || targetStudent?.name || 'Student';

    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              fullName: nextFullName,
              name: nextFirstName,
              location: updates.location ?? s.location,
              avatarUrl:
                updates.avatarUrl !== undefined ? updates.avatarUrl : s.avatarUrl,
            }
          : s
      )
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

    if (
      firebaseUser &&
      (isFirebaseAdmin ||
        targetStudent?.ownerUid === firebaseUser.uid ||
        studentId === firebaseUser.uid)
    ) {
      void patchStudentFields(studentId, {
        fullName: nextFullName,
        name: nextFirstName,
        location: updates.location,
        avatarUrl: updates.avatarUrl,
      });

      const matchingUid =
        currentUser?.id === studentId || studentId === firebaseUser.uid
          ? firebaseUser.uid
          : registeredAccounts.find((a) => a.id === studentId)?.id;
      if (matchingUid) {
        const baseRegion =
          currentUser?.region ??
          registeredAccounts.find((a) => a.id === matchingUid)?.region ?? {
            label: updates.location || 'Dhaka, Bangladesh',
            lat: 23.8103,
            lng: 90.4125,
          };
        void patchUserProfileFields(matchingUid, {
          fullName: updates.fullName,
          region: updates.location
            ? { ...baseRegion, label: updates.location }
            : undefined,
          avatarUrl: updates.avatarUrl,
        });
      }
    }
  };

  const handleUpdateCurrentUserProfile = (updates: {
    fullName: string;
    region: StudentRegion;
    avatarUrl?: string;
  }) => {
    if (!currentUser) return;
    const prevName = currentUser.fullName;
    const targetId = currentUser.id;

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
        acc.id === targetId
          ? {
              ...acc,
              fullName: updates.fullName,
              region: updates.region,
              avatarUrl: updates.avatarUrl,
            }
          : acc
      )
    );
    const matchedStudent = students.find(
      (s) => s.id === targetId || s.fullName === prevName
    );
    setStudents((prev) =>
      prev.map((s) =>
        s.id === targetId || s.fullName === prevName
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

    if (
      firebaseUser &&
      (isFirebaseAdmin || targetId === firebaseUser.uid)
    ) {
      void patchUserProfileFields(targetId, {
        fullName: updates.fullName,
        region: updates.region,
        avatarUrl: updates.avatarUrl,
      });
      if (
        matchedStudent &&
        (isFirebaseAdmin || matchedStudent.ownerUid === firebaseUser.uid)
      ) {
        void patchStudentFields(matchedStudent.id, {
          fullName: updates.fullName,
          name: updates.fullName.split(' ')[0] || matchedStudent.name,
          location: updates.region.label,
          avatarUrl: updates.avatarUrl,
        });
      }
    }
  };

  const handleSelectActiveCourse = (course: CourseCatalogItem) => {
    const nextConfig: CourseConfig = {
      ...courseConfig,
      courseTitle: course.title,
      priceBdt: course.priceBdt,
      priceUsd: course.priceUsd,
      billingCycle: course.billingCycle,
    };
    setCourseConfig(nextConfig);
    handleSelectSurah(course.featuredSurahId);
    if (isFirebaseAdmin) {
      void saveCourseConfigDoc(nextConfig);
      syncClassroomLive({
        courseTitle: course.title,
        selectedSurahId: course.featuredSurahId,
      });
    }
  };

  const handleToggleCourseActive = (courseId: string) => {
    const target = courses.find((c) => c.id === courseId);
    if (!target) return;
    const updated: CourseCatalogItem = { ...target, isActive: !target.isActive };
    setCourses((prev) => prev.map((c) => (c.id === courseId ? updated : c)));
    if (isFirebaseAdmin) {
      void saveCourseDoc(updated, false);
    }
  };

  const handleAddCourse = (
    payload: Omit<CourseCatalogItem, 'id' | 'enrolledCount'>
  ) => {
    const newCourse: CourseCatalogItem = {
      ...payload,
      id: `course-${Date.now()}`,
      enrolledCount: 1,
    };
    setCourses((prev) => [newCourse, ...prev]);
    if (isFirebaseAdmin) {
      void saveCourseDoc(newCourse, true);
    }
  };

  const handleRemoveStudent = (studentId: string) => {
    const nextQueue = queueIds.filter((id) => id !== studentId);
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    setQueueIds(nextQueue);
    if (previewStudentId === studentId) {
      const remaining = students.find((s) => s.id !== studentId);
      if (remaining) setPreviewStudentId(remaining.id);
    }
    if (isFirebaseAdmin) {
      void deleteStudentDoc(studentId);
      syncClassroomLive({ queueIds: nextQueue });
    }
  };

  const currentActor =
    role === 'ustad'
      ? { isMicOn: !ustad.isMuted, isCameraOn: ustad.isCameraOn }
      : (() => {
          const st =
            students.find((s) => s.id === previewStudentId) ??
            students[1] ??
            students[0];
          return st
            ? { isMicOn: !st.isMuted, isCameraOn: st.isCameraOn }
            : { isMicOn: false, isCameraOn: false };
        })();

  const handleToggleCurrentMic = () => {
    if (role === 'ustad') {
      handleUpdateUstadProfile({ isMuted: !ustad.isMuted });
    } else {
      handleToggleStudentMute(previewStudentId);
    }
  };

  const handleToggleCurrentCamera = () => {
    if (role === 'ustad') {
      handleUpdateUstadProfile({ isCameraOn: !ustad.isCameraOn });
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
          <h1 className="text-xl font-bold text-emerald-950 dark:text-emerald-100">
            You Left the Live Session
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
            JazakAllahu Khayran for attending {ustad.name}&rsquo;s Tilawat circle on{' '}
            <span className="font-semibold text-emerald-900 dark:text-emerald-300">
              {selectedSurah.name}
            </span>
            .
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
          if (view === 'admin-dashboard' && isAdminAuthenticated) setRole('ustad');
        }}
        lessonTitle={`${selectedSurah.name} — ${selectedSurah.lessonRangeLabel}`}
        sessionSeconds={sessionSeconds}
        onlineCount={students.length + 1}
        isRecording={isRecording}
        recordingSeconds={recordingSeconds}
        publishedVideoCount={publishedVideos.length}
        coursesCount={courses.filter((c) => c.isActive).length}
        currentUser={currentUser}
        isAdminAuthenticated={isAdminAuthenticated}
        courseConfig={courseConfig}
        pendingPaymentCount={pendingPaymentCount}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
        onOpenCoursesModal={() => setAllCoursesOpen(true)}
        onOpenAdminPanel={() => {
          if (isAdminAuthenticated) {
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

      {/* Signed-in Student Region Bar */}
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
            {isAdminAuthenticated && (
              <button
                type="button"
                onClick={() => handleUpdateClassroomSettings({ announcement: '' })}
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
          onSelectAyah={handleSelectAyah}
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
        isAdminAuthenticated ? (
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
            cloudSeeded={cloudSeeded}
            isSeedingCloud={isSeedingCloud}
            onSeedDatabase={isFirebaseAdmin ? handleSeedDatabase : undefined}
            onUpdateUstadProfile={handleUpdateUstadProfile}
            onToggleRecording={handleToggleRecording}
            onSelectSurah={handleSelectSurah}
            onSelectAyah={handleSelectAyah}
            onNextSerial={handleNextSerial}
            onPublishVideo={handlePublishVideo}
            onToggleVideoStatus={handleToggleVideoStatus}
            onDeleteVideo={handleDeleteVideo}
            onPreviewVideo={(vid) => {
              setPreviewVideoItem(vid);
              setVideosModalOpen(true);
            }}
            onUpdateSettings={handleUpdateClassroomSettings}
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
            firebaseUser={firebaseUser}
            isFirebaseAdmin={isFirebaseAdmin}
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
            onGoogleAdminAuthenticated={() => setRole('ustad')}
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
                    handleUpdateUstadProfile({ videoUrl: url })
                  }
                  onToggleStudentMute={handleToggleStudentMute}
                  onToggleUstadSpeaking={() =>
                    handleUpdateUstadProfile({ isSpeaking: !ustad.isSpeaking })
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
                  onSelectAyah={handleSelectAyah}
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
                    handleUpdateClassroomSettings({ quranViewMode: mode })
                  }
                  onToggleHideTranslation={() =>
                    handleUpdateClassroomSettings({
                      hideTranslationForMemorization:
                        !classroomSettings.hideTranslationForMemorization,
                    })
                  }
                  onSendStamp={handleSendStamp}
                  onDismissFeedback={() => {
                    setLatestFeedback(null);
                    if (isFirebaseAdmin) {
                      syncClassroomLive({ latestFeedback: null });
                    }
                  }}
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
          handleUpdateUstadProfile({ videoUrl: url })
        }
        onClose={() => setFullscreenUstadOpen(false)}
      />
      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        firebaseUser={firebaseUser}
        currentUser={currentUser}
        registeredAccounts={registeredAccounts}
        courseConfig={courseConfig}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onSignupSubmitted={handleSignupSubmitted}
        onFreePreviewSignup={handleFreePreviewSignup}
        onUpdateCurrentUserProfile={handleUpdateCurrentUserProfile}
        onSignOut={() => {
          void signOutFirebaseUser();
          setCurrentUser(null);
        }}
      />
      <UstadAdminModal
        open={adminPanelOpen && isAdminAuthenticated}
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
        onUpdateSettings={handleUpdateClassroomSettings}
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
          isAdminAuthenticated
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
