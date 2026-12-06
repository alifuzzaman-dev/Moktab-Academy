import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';

interface FirebaseAppletConfig {
  projectId?: string;
  appId?: string;
  apiKey?: string;
  authDomain?: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  measurementId?: string;
  oAuthClientId?: string;
  recaptchaSiteKey?: string;
}

// Dynamically load git-ignored firebase-applet-config.json when present (e.g. AI Studio or local dev)
// while allowing clean builds on GitHub clones that configure VITE_FIREBASE_* environment variables instead.
const localConfigModules = import.meta.glob<{ default?: FirebaseAppletConfig }>(
  '/firebase-applet-config.json',
  { eager: true }
);
const localFileConfig: FirebaseAppletConfig =
  Object.values(localConfigModules)[0]?.default ?? {};

const resolvedConfig: FirebaseAppletConfig = {
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID || localFileConfig.projectId || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || localFileConfig.appId || '',
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || localFileConfig.apiKey || '',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || localFileConfig.authDomain || '',
  firestoreDatabaseId:
    import.meta.env.VITE_FIREBASE_DATABASE_ID ||
    localFileConfig.firestoreDatabaseId ||
    '(default)',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    localFileConfig.storageBucket ||
    '',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    localFileConfig.messagingSenderId ||
    '',
};

export const isFirebaseConfigured = Boolean(
  resolvedConfig.apiKey && resolvedConfig.projectId
);

const app = initializeApp(
  isFirebaseConfigured
    ? resolvedConfig
    : {
        apiKey: 'unconfigured',
        authDomain: 'localhost',
        projectId: 'unconfigured',
        appId: '1:000000000000:web:unconfigured',
      }
);

export const db = getFirestore(
  app,
  resolvedConfig.firestoreDatabaseId || '(default)'
);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_BOOTSTRAP_EMAIL = (
  import.meta.env.VITE_ADMIN_EMAIL || 'alifuzzamannishad@gmail.com'
)
  .trim()
  .toLowerCase();

export function isBootstrappedAdminUser(user: User | null | undefined): boolean {
  if (!user || !user.email || !user.emailVerified) return false;
  return user.email.trim().toLowerCase() === ADMIN_BOOTSTRAP_EMAIL;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGooglePopup(): Promise<User> {
  if (!isFirebaseConfigured) {
    throw new Error(
      'Firebase is not configured. Add VITE_FIREBASE_* environment variables or copy firebase-applet-config.example.json to firebase-applet-config.json.'
    );
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFirebaseUser(): Promise<void> {
  if (!isFirebaseConfigured) return;
  await signOut(auth);
}

/**
 * Compresses image data URLs to compact <= 144px JPEG thumbnails (< 40 KB)
 * so profile pictures fit safely within Firestore document constraints.
 */
export async function compressAvatarDataUrl(
  rawUrl: string | undefined,
  maxBytes = 55000
): Promise<string> {
  if (!rawUrl) return '';
  if (!rawUrl.startsWith('data:image/')) {
    return rawUrl.slice(0, 500);
  }
  if (rawUrl.length <= maxBytes) {
    return rawUrl;
  }
  if (typeof document === 'undefined') {
    return '';
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('');
          return;
        }
        const scale = Math.max(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        resolve(compressed.length <= maxBytes ? compressed : '');
      } catch {
        resolve('');
      }
    };
    img.onerror = () => resolve('');
    img.src = rawUrl;
  });
}
