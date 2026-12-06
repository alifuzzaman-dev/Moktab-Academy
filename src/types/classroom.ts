export type RoleMode = 'ustad' | 'student';

export type TranslationLang = 'en' | 'bn' | 'none';

export type TajweedRuleType = 'normal' | 'ghunnah' | 'madd' | 'qalqalah';

export interface TajweedSegment {
  text: string;
  rule: TajweedRuleType;
  hint?: string;
}

export interface Ayah {
  number: number;
  arabicNumber: string;
  segments: TajweedSegment[];
  translationEn: string;
  translationBn: string;
  transliteration: string;
}

export interface SurahData {
  id: number;
  name: string;
  arabicName: string;
  meaning: string;
  revelationPlace: 'Makki' | 'Madani';
  lessonRangeLabel: string;
  ayahs: Ayah[];
}

export interface StudentParticipant {
  id: string;
  ownerUid?: string;
  name: string;
  fullName: string;
  avatarUrl?: string;
  avatarVariant?: 'bilal' | 'zainab';
  isMuted: boolean;
  isCameraOn: boolean;
  signalStrength: 1 | 2 | 3 | 4;
  targetAyahStart: number;
  targetAyahEnd: number;
  location: string;
  hasHandRaised: boolean;
  lastPaymentDate?: string; // ISO YYYY-MM-DD
  paymentPlan?: 'Monthly' | 'Full Course';
  paidMonths?: string[]; // YYYY-MM month keys
  accessTier?: 'paid' | 'free-preview';
  approvalStatus?: 'approved' | 'pending' | 'rejected';
}

export interface UstadProfile {
  id: string;
  name: string;
  title: string;
  avatarUrl: string;
  videoUrl?: string;
  isMuted: boolean;
  isCameraOn: boolean;
  isSpeaking: boolean;
}

export type WorkspaceView = 'classroom' | 'student-dashboard' | 'admin-dashboard';

export interface TajweedStamp {
  id: string;
  label: string;
  shortLabel: string;
  tone: 'emerald' | 'crimson' | 'amber' | 'cobalt';
  guidance: string;
}

export interface FeedbackNotification {
  id: string;
  stamp: TajweedStamp;
  recipientName: string;
  ayahNumber: number;
  timestamp: string;
}

export interface CompletedRecitation {
  id: string;
  studentId: string;
  studentName: string;
  surahName: string;
  ayahRange: string;
  completedAt: string;
  stamps: TajweedStamp[];
}

export interface PublishedVideo {
  id: string;
  title: string;
  surahName: string;
  ayahRange: string;
  duration: string;
  publishedAt: string;
  status: 'published' | 'draft';
  sourceType: 'recording' | 'upload';
  videoUrl?: string;
  notes?: string;
  audienceType?: 'all' | 'paid-only' | 'selected-students' | 'free-preview';
  targetStudentIds?: string[];
  allowFreePreview?: boolean;
}

export interface ClassroomSettings {
  queueLocked: boolean;
  autoMuteStudents: boolean;
  allowStudentCameras: boolean;
  announcement: string;
  studentQuranLocked: boolean;
  quranViewMode: 'whole-surah' | 'single-ayah';
  hideTranslationForMemorization: boolean;
}

export interface StudentTilawatGoal {
  studentId: string;
  ownerUid?: string;
  dailyTarget: number;
  memorizedCount: number;
  reviewedCount: number;
  loggedAyahNumbers: number[];
}

export type MobilePanelTab = 'mushaf' | 'video' | 'queue' | 'goals';

export interface StudentRegion {
  label: string;
  lat: number;
  lng: number;
}

export interface AuthUserAccount {
  id: string;
  fullName: string;
  email: string;
  role: RoleMode;
  region: StudentRegion;
  avatarUrl?: string;
  paymentVerified?: boolean;
  lastPaymentDate?: string;
  accessTier?: 'paid' | 'free-preview';
  approvalStatus?: 'approved' | 'pending' | 'rejected';
  registeredAt?: string;
}

export type PaymentMethod = 'bkash' | 'nagad' | 'rocket' | 'card';

export interface CourseCatalogItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Tilawat' | 'Hifz' | 'Tajweed' | 'Qaida' | 'Maqam';
  level: string;
  schedule: string;
  priceBdt: number;
  priceUsd: number;
  billingCycle: 'Monthly' | 'Full Course';
  featuredSurahId: number;
  enrolledCount: number;
  instructorName: string;
  isActive: boolean;
}

export interface CourseConfig {
  courseTitle: string;
  priceBdt: number;
  priceUsd: number;
  billingCycle: 'Monthly' | 'Full Course';
  singlePaymentMethodOnly?: boolean;
  primaryPaymentMethod?: PaymentMethod;
  requirePaymentToJoin: boolean;
  autoApproveVerifiedTrx: boolean;
  paymentMethods: {
    bkashEnabled: boolean;
    bkashNumber: string;
    nagadEnabled: boolean;
    nagadNumber: string;
    rocketEnabled: boolean;
    rocketNumber: string;
    cardEnabled: boolean;
    bankDetails: string;
  };
}

export interface PaymentEnrollmentRequest {
  id: string;
  fullName: string;
  email: string;
  region: StudentRegion;
  paymentMethod: PaymentMethod;
  senderAccount: string;
  transactionId: string;
  amount: number;
  currency: 'BDT' | 'USD';
  targetAyahStart: number;
  targetAyahEnd: number;
  joinQueueImmediately: boolean;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  paymentType?: 'enrollment' | 'renewal';
  studentId?: string;
}

export interface AdminAuthStatus {
  hasConfiguredAdmin: boolean;
  isAuthenticated: boolean;
  envOverrideActive: boolean;
}

export interface StudentProgressPoint {
  label: string;
  recitations: number;
  accuracy: number;
  stampsTotal: number;
  mashallahStamps: number;
  maddStamps: number;
  ghunnahStamps: number;
  repeatStamps: number;
}
