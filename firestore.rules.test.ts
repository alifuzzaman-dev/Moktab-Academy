/**
 * Phase 0 Payload-First Security Test Suite for MoktabAcademy Firestore Rules
 * Verifies all 12 "Dirty Dozen" adversarial payloads are rejected with PERMISSION_DENIED.
 * Intended to run against the Firebase Firestore Emulator (`@firebase/rules-unit-testing`).
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  docId: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: {
    uid: string;
    email?: string;
    email_verified?: boolean;
  } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Payment Create (ownerUid mismatch)',
    collectionPath: 'payments',
    docId: 'pay_spoof_1',
    operation: 'create',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: {
      id: 'pay_spoof_1',
      ownerUid: 'studentB',
      fullName: 'Student A',
      email: 'a@example.com',
      region: { label: 'Dhaka, BD', lat: 23.81, lng: 90.41 },
      paymentMethod: 'bkash',
      senderAccount: '01700000000',
      transactionId: 'TRX12345',
      amount: 1500,
      currency: 'BDT',
      targetAyahStart: 1,
      targetAyahEnd: 3,
      joinQueueImmediately: true,
      status: 'pending',
      submittedAt: '12:00 PM',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'State Shortcutting on Payment Create (status approved by non-admin)',
    collectionPath: 'payments',
    docId: 'pay_shortcut_2',
    operation: 'create',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: {
      id: 'pay_shortcut_2',
      ownerUid: 'studentA',
      fullName: 'Student A',
      email: 'a@example.com',
      region: { label: 'Dhaka, BD', lat: 23.81, lng: 90.41 },
      paymentMethod: 'bkash',
      senderAccount: '01700000000',
      transactionId: 'FREE-PASS',
      amount: 1500,
      currency: 'BDT',
      targetAyahStart: 1,
      targetAyahEnd: 3,
      joinQueueImmediately: true,
      status: 'approved',
      submittedAt: '12:00 PM',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Self-Privilege Escalation on User Profile Create (role ustad)',
    collectionPath: 'users',
    docId: 'studentA',
    operation: 'create',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: {
      uid: 'studentA',
      fullName: 'Student A',
      email: 'a@example.com',
      role: 'ustad',
      region: { label: 'Dhaka, BD', lat: 23.81, lng: 90.41 },
      paymentVerified: true,
      accessTier: 'paid',
      approvalStatus: 'approved',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Update / Ghost Field Injection on User Profile',
    collectionPath: 'users',
    docId: 'studentA',
    operation: 'update',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: {
      fullName: 'Student A Updated',
      paymentVerified: true,
      ghostField: 'exploit',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unverified Email Admin Spoof Attack',
    collectionPath: 'courseConfig',
    docId: 'default',
    operation: 'update',
    auth: {
      uid: 'attacker1',
      email: 'alifuzzamannishad@gmail.com',
      email_verified: false,
    },
    payload: {
      priceBdt: 0,
      priceUsd: 0,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Cross-User PII Get on /users/{otherUid}',
    collectionPath: 'users',
    docId: 'studentB',
    operation: 'get',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'ID Poisoning with Oversized / Invalid Characters',
    collectionPath: 'payments',
    docId: `${'x'.repeat(200)}`,
    operation: 'create',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: {
      id: `${'x'.repeat(200)}`,
      ownerUid: 'studentA',
      status: 'pending',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Value Poisoning on Classroom Live State (invalid Surah ID 999)',
    collectionPath: 'classroom',
    docId: 'live',
    operation: 'update',
    auth: {
      uid: 'adminUid',
      email: 'alifuzzamannishad@gmail.com',
      email_verified: true,
    },
    payload: {
      selectedSurahId: 999,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Queue Hijack by Student When Queue Is Locked',
    collectionPath: 'classroom',
    docId: 'live',
    operation: 'update',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: {
      queueIds: ['studentA'],
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Terminal State Replay on Approved Payment',
    collectionPath: 'payments',
    docId: 'pay_already_approved',
    operation: 'update',
    auth: {
      uid: 'adminUid',
      email: 'alifuzzamannishad@gmail.com',
      email_verified: true,
    },
    payload: {
      status: 'pending',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Admin Allowlist Self-Insert by Non-Admin',
    collectionPath: 'admins',
    docId: 'studentA',
    operation: 'create',
    auth: { uid: 'studentA', email: 'a@example.com', email_verified: true },
    payload: {
      uid: 'studentA',
      email: 'a@example.com',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unauthenticated Read on Payments Collection',
    collectionPath: 'payments',
    docId: 'pay_sample_1',
    operation: 'get',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
];
