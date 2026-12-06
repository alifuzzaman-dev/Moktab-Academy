import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  type FieldValue,
} from 'firebase/firestore';
import {
  AuthUserAccount,
  ClassroomSettings,
  CompletedRecitation,
  CourseCatalogItem,
  CourseConfig,
  FeedbackNotification,
  PaymentEnrollmentRequest,
  PublishedVideo,
  StudentParticipant,
  StudentTilawatGoal,
  UstadProfile,
} from '../types/classroom';
import {
  compressAvatarDataUrl,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';

export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export function sanitizeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned && ID_REGEX.test(cleaned)
    ? cleaned
    : `${fallbackPrefix}-${Date.now()}`;
}

function clampInt(val: number, min: number, max: number): number {
  const n = Math.round(Number(val) || 0);
  return Math.max(min, Math.min(max, n));
}

function trimStr(val: string | undefined | null, maxLen: number, fallback = ''): string {
  return (typeof val === 'string' ? val.trim() : fallback).slice(0, maxLen);
}

export interface ClassroomLiveDocShape {
  selectedSurahId: number;
  activeAyah: number;
  queueIds: string[];
  announcement: string;
  queueLocked: boolean;
  autoMuteStudents: boolean;
  allowStudentCameras: boolean;
  studentQuranLocked: boolean;
  quranViewMode: 'whole-surah' | 'single-ayah';
  hideTranslationForMemorization: boolean;
  ustadName: string;
  ustadTitle: string;
  ustadAvatarUrl: string;
  ustadVideoUrl: string;
  ustadIsMuted: boolean;
  ustadIsCameraOn: boolean;
  ustadIsSpeaking: boolean;
  courseTitle: string;
  liveStampCounts: {
    mashallah: number;
    madd: number;
    ghunnah: number;
    repeat: number;
  };
  latestFeedback: {
    id: string;
    recipientName: string;
    ayahNumber: number;
    timestamp: string;
    stampId: string;
    stampLabel: string;
    stampShortLabel: string;
    stampTone: 'emerald' | 'crimson' | 'amber' | 'cobalt';
    stampGuidance: string;
  } | null;
  updatedAt?: FieldValue;
}

export function serializeFeedback(
  fb: FeedbackNotification | null
): ClassroomLiveDocShape['latestFeedback'] {
  if (!fb) return null;
  return {
    id: sanitizeId(fb.id, 'fb'),
    recipientName: trimStr(fb.recipientName, 80, 'Student'),
    ayahNumber: clampInt(fb.ayahNumber, 1, 286),
    timestamp: trimStr(fb.timestamp, 40, 'Now'),
    stampId: trimStr(fb.stamp.id, 40, 'mashallah'),
    stampLabel: trimStr(fb.stamp.label, 80, 'MashaAllah'),
    stampShortLabel: trimStr(fb.stamp.shortLabel, 40, 'MashaAllah'),
    stampTone: fb.stamp.tone,
    stampGuidance: trimStr(fb.stamp.guidance, 300, 'Continue steadily.'),
  };
}

export function deserializeFeedback(
  raw: ClassroomLiveDocShape['latestFeedback'] | undefined | null
): FeedbackNotification | null {
  if (!raw) return null;
  return {
    id: raw.id,
    recipientName: raw.recipientName,
    ayahNumber: raw.ayahNumber,
    timestamp: raw.timestamp,
    stamp: {
      id: raw.stampId,
      label: raw.stampLabel,
      shortLabel: raw.stampShortLabel,
      tone: raw.stampTone,
      guidance: raw.stampGuidance,
    },
  };
}

export function buildClassroomLivePayload(params: {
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
}): ClassroomLiveDocShape {
  return {
    selectedSurahId: clampInt(params.selectedSurahId, 1, 114),
    activeAyah: clampInt(params.activeAyah, 1, 286),
    queueIds: params.queueIds
      .slice(0, 50)
      .map((id) => sanitizeId(id, 'st')),
    announcement: trimStr(params.settings.announcement, 400),
    queueLocked: Boolean(params.settings.queueLocked),
    autoMuteStudents: Boolean(params.settings.autoMuteStudents),
    allowStudentCameras: Boolean(params.settings.allowStudentCameras),
    studentQuranLocked: Boolean(params.settings.studentQuranLocked),
    quranViewMode:
      params.settings.quranViewMode === 'single-ayah'
        ? 'single-ayah'
        : 'whole-surah',
    hideTranslationForMemorization: Boolean(
      params.settings.hideTranslationForMemorization
    ),
    ustadName: trimStr(params.ustad.name, 80, 'Ustad (Hifz & Tajweed)'),
    ustadTitle: trimStr(
      params.ustad.title,
      120,
      'Live Tilawat & Tajweed Mentor'
    ),
    ustadAvatarUrl: trimStr(params.ustad.avatarUrl, 60000),
    ustadVideoUrl:
      params.ustad.videoUrl && !params.ustad.videoUrl.startsWith('blob:')
        ? trimStr(params.ustad.videoUrl, 500)
        : '',
    ustadIsMuted: Boolean(params.ustad.isMuted),
    ustadIsCameraOn: Boolean(params.ustad.isCameraOn),
    ustadIsSpeaking: Boolean(params.ustad.isSpeaking),
    courseTitle: trimStr(
      params.courseTitle,
      120,
      'Live Quran Tilawat & Tajweed Circle'
    ),
    liveStampCounts: {
      mashallah: clampInt(params.liveStampCounts.mashallah, 0, 1000000),
      madd: clampInt(params.liveStampCounts.madd, 0, 1000000),
      ghunnah: clampInt(params.liveStampCounts.ghunnah, 0, 1000000),
      repeat: clampInt(params.liveStampCounts.repeat, 0, 1000000),
    },
    latestFeedback: serializeFeedback(params.latestFeedback),
    updatedAt: serverTimestamp(),
  };
}

export async function saveClassroomLiveState(
  payload: ClassroomLiveDocShape
): Promise<void> {
  const path = 'classroom/live';
  try {
    await setDoc(doc(db, 'classroom', 'live'), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateClassroomQueueOnly(
  queueIds: string[]
): Promise<void> {
  const path = 'classroom/live';
  try {
    await updateDoc(doc(db, 'classroom', 'live'), {
      queueIds: queueIds.slice(0, 50).map((id) => sanitizeId(id, 'st')),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveCourseConfigDoc(
  config: CourseConfig
): Promise<void> {
  const path = 'courseConfig/default';
  try {
    await setDoc(doc(db, 'courseConfig', 'default'), {
      courseTitle: trimStr(
        config.courseTitle,
        120,
        'Live Quran Tilawat & Tajweed Circle'
      ),
      priceBdt: clampInt(config.priceBdt, 0, 1000000),
      priceUsd: clampInt(config.priceUsd, 0, 10000),
      billingCycle:
        config.billingCycle === 'Full Course' ? 'Full Course' : 'Monthly',
      singlePaymentMethodOnly: Boolean(config.singlePaymentMethodOnly),
      primaryPaymentMethod: config.primaryPaymentMethod ?? 'bkash',
      requirePaymentToJoin: Boolean(config.requirePaymentToJoin),
      autoApproveVerifiedTrx: Boolean(config.autoApproveVerifiedTrx),
      paymentMethods: {
        bkashEnabled: Boolean(config.paymentMethods.bkashEnabled),
        bkashNumber: trimStr(config.paymentMethods.bkashNumber, 80),
        nagadEnabled: Boolean(config.paymentMethods.nagadEnabled),
        nagadNumber: trimStr(config.paymentMethods.nagadNumber, 80),
        rocketEnabled: Boolean(config.paymentMethods.rocketEnabled),
        rocketNumber: trimStr(config.paymentMethods.rocketNumber, 80),
        cardEnabled: Boolean(config.paymentMethods.cardEnabled),
        bankDetails: trimStr(config.paymentMethods.bankDetails, 140),
      },
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCourseDoc(
  course: CourseCatalogItem,
  isNew: boolean
): Promise<void> {
  const id = sanitizeId(course.id, 'course');
  const path = `courses/${id}`;
  try {
    const base = {
      id,
      title: trimStr(course.title, 120, 'MoktabAcademy Course'),
      subtitle: trimStr(course.subtitle, 240, 'Guided Quran learning circle.'),
      category: course.category,
      level: trimStr(course.level, 40, 'All Levels'),
      schedule: trimStr(course.schedule, 80, 'Weekly'),
      priceBdt: clampInt(course.priceBdt, 0, 1000000),
      priceUsd: clampInt(course.priceUsd, 0, 10000),
      billingCycle:
        course.billingCycle === 'Full Course' ? 'Full Course' : 'Monthly',
      featuredSurahId: clampInt(course.featuredSurahId, 1, 114),
      enrolledCount: clampInt(course.enrolledCount, 0, 100000),
      instructorName: trimStr(course.instructorName, 80, 'Ustad'),
      isActive: Boolean(course.isActive),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'courses', id), {
        ...base,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'courses', id), base);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function saveVideoDoc(
  video: PublishedVideo,
  isNew: boolean
): Promise<void> {
  const id = sanitizeId(video.id, 'vid');
  const path = `videos/${id}`;
  try {
    const cleanPayload: Record<string, unknown> = {
      id,
      title: trimStr(video.title, 140, 'Lesson Video'),
      surahName: trimStr(video.surahName, 80, 'Surah'),
      ayahRange: trimStr(video.ayahRange, 60, 'Full Lesson'),
      duration: trimStr(video.duration, 30, '00:30'),
      publishedAt: trimStr(video.publishedAt, 60, 'Today'),
      status: video.status === 'draft' ? 'draft' : 'published',
      sourceType: video.sourceType === 'recording' ? 'recording' : 'upload',
      updatedAt: serverTimestamp(),
    };
    if (video.videoUrl && !video.videoUrl.startsWith('blob:')) {
      cleanPayload.videoUrl = trimStr(video.videoUrl, 500);
    }
    if (video.notes) {
      cleanPayload.notes = trimStr(video.notes, 500);
    }
    if (video.audienceType) {
      cleanPayload.audienceType = video.audienceType;
    }
    if (video.targetStudentIds && video.targetStudentIds.length > 0) {
      cleanPayload.targetStudentIds = video.targetStudentIds
        .slice(0, 50)
        .map((sid) => sanitizeId(sid, 'st'));
    }
    if (typeof video.allowFreePreview === 'boolean') {
      cleanPayload.allowFreePreview = video.allowFreePreview;
    }

    if (isNew) {
      await setDoc(doc(db, 'videos', id), {
        ...cleanPayload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'videos', id), cleanPayload);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function deleteVideoDoc(videoId: string): Promise<void> {
  const id = sanitizeId(videoId, 'vid');
  const path = `videos/${id}`;
  try {
    await deleteDoc(doc(db, 'videos', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function serializeStudentForFirestore(
  student: StudentParticipant
): Promise<Record<string, unknown>> {
  const id = sanitizeId(student.id, 'student');
  const safeAvatar = await compressAvatarDataUrl(student.avatarUrl);
  const start = clampInt(student.targetAyahStart, 1, 286);
  const end = Math.max(start, clampInt(student.targetAyahEnd, start, 286));

  const payload: Record<string, unknown> = {
    id,
    name: trimStr(student.name, 40, 'Student'),
    fullName: trimStr(student.fullName, 80, 'Student'),
    isMuted: Boolean(student.isMuted),
    isCameraOn: Boolean(student.isCameraOn),
    signalStrength: clampInt(student.signalStrength, 1, 4),
    targetAyahStart: start,
    targetAyahEnd: end,
    location: trimStr(student.location, 100, 'Global'),
    hasHandRaised: Boolean(student.hasHandRaised),
    isRosterMember: true,
    updatedAt: serverTimestamp(),
  };

  if (student.ownerUid) {
    payload.ownerUid = sanitizeId(student.ownerUid, 'uid');
  }
  if (safeAvatar) {
    payload.avatarUrl = safeAvatar;
  }
  if (student.avatarVariant) {
    payload.avatarVariant = student.avatarVariant;
  }
  if (student.lastPaymentDate) {
    payload.lastPaymentDate = trimStr(student.lastPaymentDate, 20);
  }
  if (student.paymentPlan) {
    payload.paymentPlan = student.paymentPlan;
  }
  if (Array.isArray(student.paidMonths)) {
    payload.paidMonths = student.paidMonths
      .slice(0, 24)
      .map((m) => trimStr(m, 20));
  }
  if (student.accessTier) {
    payload.accessTier = student.accessTier;
  }
  if (student.approvalStatus) {
    payload.approvalStatus = student.approvalStatus;
  }

  return payload;
}

export async function saveStudentDoc(
  student: StudentParticipant,
  isNew: boolean
): Promise<void> {
  const id = sanitizeId(student.id, 'student');
  const path = `students/${id}`;
  try {
    const payload = await serializeStudentForFirestore(student);
    if (isNew) {
      await setDoc(doc(db, 'students', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'students', id), payload);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function patchStudentFields(
  studentId: string,
  fields: Record<string, unknown>
): Promise<void> {
  const id = sanitizeId(studentId, 'student');
  const path = `students/${id}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    for (const [k, v] of Object.entries(fields)) {
      if (v !== undefined) {
        if (k === 'avatarUrl' && typeof v === 'string') {
          clean[k] = await compressAvatarDataUrl(v);
        } else {
          clean[k] = v;
        }
      }
    }
    await updateDoc(doc(db, 'students', id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudentDoc(studentId: string): Promise<void> {
  const id = sanitizeId(studentId, 'student');
  const path = `students/${id}`;
  try {
    await deleteDoc(doc(db, 'students', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveGoalDoc(
  goal: StudentTilawatGoal,
  isNew: boolean
): Promise<void> {
  const studentId = sanitizeId(goal.studentId, 'student');
  const path = `goals/${studentId}`;
  try {
    const dailyTarget = clampInt(goal.dailyTarget, 1, 200);
    const memorizedCount = clampInt(goal.memorizedCount, 0, 10000);
    const reviewedCount = clampInt(goal.reviewedCount, 0, 10000);
    const loggedAyahNumbers = goal.loggedAyahNumbers
      .slice(0, 300)
      .map((n) => clampInt(n, 1, 286));

    let shouldCreate = isNew;
    if (!shouldCreate) {
      const snap = await getDoc(doc(db, 'goals', studentId));
      shouldCreate = !snap.exists();
    }

    if (shouldCreate) {
      const payload: Record<string, unknown> = {
        studentId,
        dailyTarget,
        memorizedCount,
        reviewedCount,
        loggedAyahNumbers,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (goal.ownerUid) {
        payload.ownerUid = sanitizeId(goal.ownerUid, 'uid');
      }
      await setDoc(doc(db, 'goals', studentId), payload);
    } else {
      await updateDoc(doc(db, 'goals', studentId), {
        dailyTarget,
        memorizedCount,
        reviewedCount,
        loggedAyahNumbers,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function upsertUserProfileDoc(
  account: AuthUserAccount,
  isNew: boolean
): Promise<void> {
  const uid = sanitizeId(account.id, 'user');
  const path = `users/${uid}`;
  try {
    const safeAvatar = await compressAvatarDataUrl(account.avatarUrl);
    const payload: Record<string, unknown> = {
      uid,
      fullName: trimStr(account.fullName, 80, 'Student'),
      email: trimStr(account.email, 120, 'student@moktabacademy.org'),
      role: account.role === 'ustad' ? 'ustad' : 'student',
      region: {
        label: trimStr(account.region.label, 100, 'Dhaka, Bangladesh'),
        lat: Number(account.region.lat) || 23.8103,
        lng: Number(account.region.lng) || 90.4125,
      },
      updatedAt: serverTimestamp(),
    };
    if (safeAvatar) payload.avatarUrl = safeAvatar;
    if (typeof account.paymentVerified === 'boolean') {
      payload.paymentVerified = account.paymentVerified;
    }
    if (account.lastPaymentDate) {
      payload.lastPaymentDate = trimStr(account.lastPaymentDate, 20);
    }
    if (account.accessTier) {
      payload.accessTier = account.accessTier;
    }
    if (account.approvalStatus) {
      payload.approvalStatus = account.approvalStatus;
    }
    if (account.registeredAt) {
      payload.registeredAt = trimStr(account.registeredAt, 60);
    }

    if (isNew) {
      await setDoc(doc(db, 'users', uid), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid), payload);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function patchUserProfileFields(
  uidRaw: string,
  updates: {
    fullName?: string;
    region?: { label: string; lat: number; lng: number };
    avatarUrl?: string;
  }
): Promise<void> {
  const uid = sanitizeId(uidRaw, 'user');
  const path = `users/${uid}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.fullName !== undefined) {
      clean.fullName = trimStr(updates.fullName, 80, 'Student');
    }
    if (updates.region !== undefined) {
      clean.region = {
        label: trimStr(updates.region.label, 100, 'Dhaka, Bangladesh'),
        lat: Number(updates.region.lat) || 23.8103,
        lng: Number(updates.region.lng) || 90.4125,
      };
    }
    if (updates.avatarUrl !== undefined) {
      const safeAvatar = await compressAvatarDataUrl(updates.avatarUrl);
      if (safeAvatar) clean.avatarUrl = safeAvatar;
    }
    await updateDoc(doc(db, 'users', uid), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createPaymentRequestDoc(
  payment: PaymentEnrollmentRequest,
  ownerUid: string
): Promise<void> {
  const id = sanitizeId(payment.id, 'pay');
  const safeOwnerUid = sanitizeId(ownerUid, 'uid');
  const path = `payments/${id}`;
  try {
    const start = clampInt(payment.targetAyahStart, 1, 286);
    const end = Math.max(start, clampInt(payment.targetAyahEnd, start, 286));
    const payload: Record<string, unknown> = {
      id,
      ownerUid: safeOwnerUid,
      fullName: trimStr(payment.fullName, 80, 'Student'),
      email: trimStr(payment.email, 120, 'student@moktabacademy.org'),
      region: {
        label: trimStr(payment.region.label, 100, 'Dhaka, Bangladesh'),
        lat: Number(payment.region.lat) || 23.8103,
        lng: Number(payment.region.lng) || 90.4125,
      },
      paymentMethod: payment.paymentMethod,
      senderAccount: trimStr(payment.senderAccount, 60, 'Sender'),
      transactionId: trimStr(payment.transactionId, 50, 'TRX'),
      amount: Math.max(0, Math.min(1000000, Number(payment.amount) || 0)),
      currency: payment.currency === 'USD' ? 'USD' : 'BDT',
      targetAyahStart: start,
      targetAyahEnd: end,
      joinQueueImmediately: Boolean(payment.joinQueueImmediately),
      status: payment.status,
      submittedAt: trimStr(payment.submittedAt, 60, 'Now'),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payment.paymentType) {
      payload.paymentType = payment.paymentType;
    }
    if (payment.studentId) {
      payload.studentId = sanitizeId(payment.studentId, 'student');
    }

    await setDoc(doc(db, 'payments', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePaymentStatusDoc(
  paymentId: string,
  status: 'approved' | 'rejected'
): Promise<void> {
  const id = sanitizeId(paymentId, 'pay');
  const path = `payments/${id}`;
  try {
    await updateDoc(doc(db, 'payments', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordCompletedTurnDoc(
  turn: CompletedRecitation
): Promise<void> {
  const id = sanitizeId(turn.id, 'turn');
  const path = `completedTurns/${id}`;
  try {
    await setDoc(doc(db, 'completedTurns', id), {
      id,
      studentId: sanitizeId(turn.studentId, 'student'),
      studentName: trimStr(turn.studentName, 80, 'Student'),
      surahName: trimStr(turn.surahName, 80, 'Surah'),
      ayahRange: trimStr(turn.ayahRange, 40, 'Ayah 1'),
      completedAt: trimStr(turn.completedAt, 40, 'Now'),
      stampsCount: clampInt(turn.stamps.length, 0, 20),
      stamps: turn.stamps.slice(0, 10).map((s) => ({
        id: trimStr(s.id, 40),
        label: trimStr(s.label, 80),
        shortLabel: trimStr(s.shortLabel, 40),
        tone: s.tone,
        guidance: trimStr(s.guidance, 300),
      })),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Guarded one-time initial seed executed ONLY by an authenticated Admin when meta/seed does not exist yet.
 * Seeds <= 25 initial starter documents cleanly in a single WriteBatch.
 */
export async function seedDatabaseOnceIfNeeded(params: {
  adminUid: string;
  adminEmail: string;
  classroomPayload: ClassroomLiveDocShape;
  courseConfig: CourseConfig;
  courses: CourseCatalogItem[];
  videos: PublishedVideo[];
  students: StudentParticipant[];
  goals: Record<string, StudentTilawatGoal>;
}): Promise<boolean> {
  const metaRef = doc(db, 'meta', 'seed');
  try {
    const existingSeed = await getDoc(metaRef);
    if (existingSeed.exists() && existingSeed.data()?.seeded === true) {
      return false;
    }

    const batch = writeBatch(db);
    const uid = sanitizeId(params.adminUid, 'admin');

    // Register admin allowlist entry
    batch.set(doc(db, 'admins', uid), {
      uid,
      email: trimStr(params.adminEmail, 120),
      createdAt: serverTimestamp(),
    });

    // Live classroom singleton
    batch.set(doc(db, 'classroom', 'live'), params.classroomPayload);

    // Course config singleton
    batch.set(doc(db, 'courseConfig', 'default'), {
      courseTitle: trimStr(params.courseConfig.courseTitle, 120),
      priceBdt: clampInt(params.courseConfig.priceBdt, 0, 1000000),
      priceUsd: clampInt(params.courseConfig.priceUsd, 0, 10000),
      billingCycle:
        params.courseConfig.billingCycle === 'Full Course'
          ? 'Full Course'
          : 'Monthly',
      singlePaymentMethodOnly: Boolean(
        params.courseConfig.singlePaymentMethodOnly
      ),
      primaryPaymentMethod: params.courseConfig.primaryPaymentMethod ?? 'bkash',
      requirePaymentToJoin: Boolean(params.courseConfig.requirePaymentToJoin),
      autoApproveVerifiedTrx: Boolean(
        params.courseConfig.autoApproveVerifiedTrx
      ),
      paymentMethods: params.courseConfig.paymentMethods,
      updatedAt: serverTimestamp(),
    });

    for (const c of params.courses.slice(0, 10)) {
      const cid = sanitizeId(c.id, 'course');
      batch.set(doc(db, 'courses', cid), {
        ...c,
        id: cid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const v of params.videos.slice(0, 10)) {
      const vid = sanitizeId(v.id, 'vid');
      const vPayload: Record<string, unknown> = {
        id: vid,
        title: trimStr(v.title, 140),
        surahName: trimStr(v.surahName, 80),
        ayahRange: trimStr(v.ayahRange, 60),
        duration: trimStr(v.duration, 30),
        publishedAt: trimStr(v.publishedAt, 60),
        status: v.status,
        sourceType: v.sourceType,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (v.videoUrl && !v.videoUrl.startsWith('blob:')) {
        vPayload.videoUrl = trimStr(v.videoUrl, 500);
      }
      if (v.notes) vPayload.notes = trimStr(v.notes, 500);
      if (v.audienceType) vPayload.audienceType = v.audienceType;
      if (typeof v.allowFreePreview === 'boolean') {
        vPayload.allowFreePreview = v.allowFreePreview;
      }
      batch.set(doc(db, 'videos', vid), vPayload);
    }

    for (const s of params.students.slice(0, 10)) {
      const sid = sanitizeId(s.id, 'student');
      const sPayload = await serializeStudentForFirestore(s);
      batch.set(doc(db, 'students', sid), {
        ...sPayload,
        createdAt: serverTimestamp(),
      });

      const g = params.goals[s.id];
      if (g) {
        batch.set(doc(db, 'goals', sid), {
          studentId: sid,
          dailyTarget: clampInt(g.dailyTarget, 1, 200),
          memorizedCount: clampInt(g.memorizedCount, 0, 10000),
          reviewedCount: clampInt(g.reviewedCount, 0, 10000),
          loggedAyahNumbers: g.loggedAyahNumbers.slice(0, 300),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    batch.set(metaRef, {
      seeded: true,
      seededBy: uid,
      seededAt: serverTimestamp(),
    });

    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'meta/seed');
  }
}
