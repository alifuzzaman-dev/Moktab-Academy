import { StudentParticipant, StudentTilawatGoal, TajweedStamp, UstadProfile } from '../types/classroom';
import { addDaysIso, getMonthKey, getTodayIso, shiftMonthKey } from '../utils/paymentStatus';

export const INITIAL_USTAD: UstadProfile = {
  id: 'ustad-main',
  name: 'Ustad (Hifz & Tajweed)',
  title: 'Live Tilawat & Tajweed Mentor',
  avatarUrl: '/assets/aistudio/ustad_portrait.jpg',
  videoUrl: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_2.18.58_PM_1726d0ce.mp4',
  isMuted: false,
  isCameraOn: true,
  isSpeaking: true,
};

const SEED_TODAY = getTodayIso();
const CURRENT_MONTH_KEY = getMonthKey(SEED_TODAY);

export interface StudentDirectoryCandidate {
  id: string;
  fullName: string;
  location: string;
  paymentBadge: 'Paid' | 'Pending Payment' | 'Free Preview';
  accessTier: 'paid' | 'free-preview';
}

export const STUDENT_DIRECTORY_CANDIDATES: StudentDirectoryCandidate[] = [
  {
    id: 'dir-mahmudul',
    fullName: 'Mahmudul Hasan',
    location: 'Chattogram, Bangladesh',
    paymentBadge: 'Pending Payment',
    accessTier: 'paid',
  },
  {
    id: 'dir-nusrat',
    fullName: 'Nusrat Jahan',
    location: 'Sylhet, Bangladesh',
    paymentBadge: 'Pending Payment',
    accessTier: 'paid',
  },
  {
    id: 'dir-omar',
    fullName: 'Omar Farooq',
    location: 'Riyadh, Saudi Arabia',
    paymentBadge: 'Paid',
    accessTier: 'paid',
  },
  {
    id: 'dir-maryam',
    fullName: 'Maryam Al-Mansoor',
    location: 'Dubai, UAE',
    paymentBadge: 'Paid',
    accessTier: 'paid',
  },
  {
    id: 'dir-khadija',
    fullName: 'Khadija Ibrahim',
    location: 'Cairo, Egypt',
    paymentBadge: 'Free Preview',
    accessTier: 'free-preview',
  },
  {
    id: 'dir-hamza',
    fullName: 'Hamza Yilmaz',
    location: 'Istanbul, Turkey',
    paymentBadge: 'Paid',
    accessTier: 'paid',
  },
  {
    id: 'dir-aisyah',
    fullName: 'Aisyah Nurul',
    location: 'Jakarta, Indonesia',
    paymentBadge: 'Free Preview',
    accessTier: 'free-preview',
  },
  {
    id: 'dir-abdullah',
    fullName: 'Abdullah Bello',
    location: 'Lagos, Nigeria',
    paymentBadge: 'Paid',
    accessTier: 'paid',
  },
  {
    id: 'dir-safiyyah',
    fullName: 'Safiyyah Rahman',
    location: 'Sydney, Australia',
    paymentBadge: 'Paid',
    accessTier: 'paid',
  },
];

export const INITIAL_STUDENTS: StudentParticipant[] = [
  {
    id: 'student-tariq',
    name: 'Tariq',
    fullName: 'Tariq Hassan',
    avatarUrl: '/src/assets/images/student_tariq_feed_1796056001774.jpg',
    isMuted: false,
    isCameraOn: true,
    signalStrength: 4,
    targetAyahStart: 1,
    targetAyahEnd: 3,
    location: 'London, UK',
    hasHandRaised: true,
    lastPaymentDate: addDaysIso(SEED_TODAY, -27),
    paymentPlan: 'Monthly',
    paidMonths: [
      shiftMonthKey(CURRENT_MONTH_KEY, -3),
      shiftMonthKey(CURRENT_MONTH_KEY, -2),
      shiftMonthKey(CURRENT_MONTH_KEY, -1),
    ],
    accessTier: 'paid',
  },
  {
    id: 'student-amina',
    name: 'Amina',
    fullName: 'Amina Rahman',
    avatarUrl: '/src/assets/images/student_amina_feed_1796056003294.jpg',
    isMuted: true,
    isCameraOn: true,
    signalStrength: 4,
    targetAyahStart: 4,
    targetAyahEnd: 6,
    location: 'Dhaka, BD',
    hasHandRaised: true,
    lastPaymentDate: addDaysIso(SEED_TODAY, -36),
    paymentPlan: 'Monthly',
    paidMonths: [
      shiftMonthKey(CURRENT_MONTH_KEY, -3),
      shiftMonthKey(CURRENT_MONTH_KEY, -2),
    ],
    accessTier: 'paid',
  },
  {
    id: 'student-yusuf',
    name: 'Yusuf',
    fullName: 'Yusuf Siddiqui',
    avatarUrl: '/src/assets/images/student_yusuf_feed_1796056005611.jpg',
    isMuted: true,
    isCameraOn: true,
    signalStrength: 3,
    targetAyahStart: 7,
    targetAyahEnd: 9,
    location: 'Toronto, CA',
    hasHandRaised: true,
    lastPaymentDate: addDaysIso(SEED_TODAY, -12),
    paymentPlan: 'Monthly',
    paidMonths: [
      shiftMonthKey(CURRENT_MONTH_KEY, -2),
      shiftMonthKey(CURRENT_MONTH_KEY, -1),
      CURRENT_MONTH_KEY,
    ],
    accessTier: 'paid',
  },
  {
    id: 'student-fatima',
    name: 'Fatima',
    fullName: 'Fatima Al-Zahra',
    avatarUrl: '/src/assets/images/student_fatima_feed_1796056003625.jpg',
    isMuted: true,
    isCameraOn: true,
    signalStrength: 4,
    targetAyahStart: 10,
    targetAyahEnd: 11,
    location: 'Kuala Lumpur, MY',
    hasHandRaised: true,
    lastPaymentDate: addDaysIso(SEED_TODAY, -6),
    paymentPlan: 'Monthly',
    paidMonths: [shiftMonthKey(CURRENT_MONTH_KEY, -1), CURRENT_MONTH_KEY],
    accessTier: 'paid',
  },
  {
    id: 'student-bilal',
    name: 'Bilal',
    fullName: 'Bilal Mansour',
    avatarVariant: 'bilal',
    isMuted: true,
    isCameraOn: true,
    signalStrength: 3,
    targetAyahStart: 12,
    targetAyahEnd: 13,
    location: 'Chicago, US',
    hasHandRaised: true,
    lastPaymentDate: addDaysIso(SEED_TODAY, -42),
    paymentPlan: 'Monthly',
    paidMonths: [shiftMonthKey(CURRENT_MONTH_KEY, -4), shiftMonthKey(CURRENT_MONTH_KEY, -3)],
    accessTier: 'paid',
  },
  {
    id: 'student-zainab',
    name: 'Zainab',
    fullName: 'Zainab Kareem',
    avatarVariant: 'zainab',
    isMuted: true,
    isCameraOn: true,
    signalStrength: 4,
    targetAyahStart: 14,
    targetAyahEnd: 15,
    location: 'Birmingham, UK',
    hasHandRaised: true,
    lastPaymentDate: addDaysIso(SEED_TODAY, -25),
    paymentPlan: 'Monthly',
    paidMonths: [shiftMonthKey(CURRENT_MONTH_KEY, -2), shiftMonthKey(CURRENT_MONTH_KEY, -1)],
    accessTier: 'paid',
  },
];

export const TAJWEED_STAMPS: TajweedStamp[] = [
  {
    id: 'mashallah',
    label: 'MashaAllah - Perfect',
    shortLabel: 'MashaAllah',
    tone: 'emerald',
    guidance: 'Balanced articulation and crisp Tajweed poise. Continue with steady breath.',
  },
  {
    id: 'lengthen-madd',
    label: 'Lengthen Madd',
    shortLabel: 'Madd (4-5)',
    tone: 'crimson',
    guidance: 'Sustain the vowel elongation cleanly for 4 to 5 harakat counts before transition.',
  },
  {
    id: 'apply-ghunnah',
    label: 'Apply Ghunnah',
    shortLabel: 'Ghunnah (2)',
    tone: 'amber',
    guidance: 'Hold the nasal resonance smoothly in the khayshum for 2 full counts.',
  },
  {
    id: 'repeat-ayah',
    label: 'Repeat Last Ayah',
    shortLabel: 'Repeat Ayah',
    tone: 'cobalt',
    guidance: 'Pause, take a calm breath, and re-recite the current Ayah with deliberate pacing.',
  },
];

export interface TajweedRuleGuideItem {
  id: string;
  name: string;
  arabicTerm: string;
  colorName: string;
  colorHex: string;
  badgeClasses: string;
  duration: string;
  summary: string;
  exampleArabic: string;
  exampleNote: string;
}

export const TAJWEED_GUIDE_ITEMS: TajweedRuleGuideItem[] = [
  {
    id: 'ghunnah',
    name: 'Ghunnah & Nasalization',
    arabicTerm: 'غُنَّة',
    colorName: 'Emerald Green',
    colorHex: '#059669',
    badgeClasses: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-700/60',
    duration: '2 Harakat',
    summary: 'A clear, resonant nasal sound held in the nasal passage (Khayshum) on Noon/Meem Mushaddadah, Ikhfa, and Idgham with Ghunnah.',
    exampleArabic: 'ثُمَّ · مِن تَفَاوُتٍ · جَهَنَّمَ',
    exampleNote: 'Hold gently without clipping or over-exaggerating.',
  },
  {
    id: 'madd',
    name: 'Madd (Elongation)',
    arabicTerm: 'مَدّ',
    colorName: 'Crimson Red',
    colorHex: '#DC2626',
    badgeClasses: 'text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-700/60',
    duration: '4–6 Harakat',
    summary: 'Sustained stretching of vowel sounds when followed by Hamzah or Sukun (Madd Muttasil, Munfasil, and Arid lis-Sukun at verse endings).',
    exampleArabic: 'السَّمَآءَ · إِذَآ أُلْقُوا · قَدِيرٌ',
    exampleNote: 'Maintain even vocal pitch across the full count.',
  },
  {
    id: 'qalqalah',
    name: 'Qalqalah (Echoing Bounce)',
    arabicTerm: 'قَلْقَلَة',
    colorName: 'Cobalt Blue',
    colorHex: '#2563EB',
    badgeClasses: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-700/60',
    duration: 'Crisp Release',
    summary: 'An echoing acoustic release on the five letters (ق ط ب ج د) when they carry a Sukun or at a stop.',
    exampleArabic: 'لِيَبْلُوَكُمْ · وَلَقَدْ · وَأَجْرٌ',
    exampleNote: 'Release cleanly without adding a fatha/kasra vowel.',
  },
];

export const INITIAL_TILAWAT_GOALS: Record<string, StudentTilawatGoal> = {
  'student-tariq': {
    studentId: 'student-tariq',
    dailyTarget: 10,
    memorizedCount: 3,
    reviewedCount: 6,
    loggedAyahNumbers: [1, 2, 3],
  },
  'student-amina': {
    studentId: 'student-amina',
    dailyTarget: 10,
    memorizedCount: 2,
    reviewedCount: 5,
    loggedAyahNumbers: [4, 5],
  },
  'student-yusuf': {
    studentId: 'student-yusuf',
    dailyTarget: 10,
    memorizedCount: 1,
    reviewedCount: 5,
    loggedAyahNumbers: [7],
  },
  'student-fatima': {
    studentId: 'student-fatima',
    dailyTarget: 10,
    memorizedCount: 3,
    reviewedCount: 5,
    loggedAyahNumbers: [10, 11],
  },
  'student-bilal': {
    studentId: 'student-bilal',
    dailyTarget: 10,
    memorizedCount: 2,
    reviewedCount: 3,
    loggedAyahNumbers: [12],
  },
  'student-zainab': {
    studentId: 'student-zainab',
    dailyTarget: 10,
    memorizedCount: 1,
    reviewedCount: 4,
    loggedAyahNumbers: [14],
  },
};
