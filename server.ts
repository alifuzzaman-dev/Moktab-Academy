import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import type {
  CourseConfig,
  PaymentEnrollmentRequest,
  PaymentMethod,
} from './src/types/classroom.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

// In-memory HMAC signing secret for Bearer tokens (never exposed or persisted)
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
const revokedTokens = new Set<string>();

// Salted scrypt hash for first-run claimed admin password (used only when ADMIN_PASSCODE env is unset)
let claimedAdminHash: string | null = null;

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvPasscode(candidate: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(candidate, 'utf8').digest();
  const b = crypto.createHash('sha256').update(envPasscode, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      jti: crypto.randomBytes(12).toString('hex'),
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  if (!token || revokedTokens.has(token)) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    if (parsed.role !== 'admin') return false;
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return '';
  return authHeader.slice('Bearer '.length).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

// Course Pricing, Payment Methods & Pending Enrollment Queue State
let courseConfig: CourseConfig = {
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

const paymentRequests: PaymentEnrollmentRequest[] = [
  {
    id: 'pay-sample-1',
    fullName: 'Mahmudul Hasan',
    email: 'mahmud@example.com',
    region: { label: 'Chattogram, Bangladesh', lat: 22.3569, lng: 91.7832 },
    paymentMethod: 'bkash',
    senderAccount: '01715-882410',
    transactionId: 'BKH9A472QX',
    amount: 1500,
    currency: 'BDT',
    targetAyahStart: 1,
    targetAyahEnd: 3,
    joinQueueImmediately: true,
    status: 'pending',
    submittedAt: '10 mins ago',
  },
  {
    id: 'pay-sample-2',
    fullName: 'Nusrat Jahan',
    email: 'nusrat@example.com',
    region: { label: 'Sylhet, Bangladesh', lat: 24.8949, lng: 91.8687 },
    paymentMethod: 'nagad',
    senderAccount: '01842-331904',
    transactionId: 'NGD73K19PM',
    amount: 1500,
    currency: 'BDT',
    targetAyahStart: 1,
    targetAyahEnd: 3,
    joinQueueImmediately: true,
    status: 'pending',
    submittedAt: '4 mins ago',
  },
];

const VALID_METHODS = new Set<PaymentMethod>(['bkash', 'nagad', 'rocket', 'card']);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // 1. Admin Auth Status & Setup / Login / Logout
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const envPass = getEnvAdminPasscode();
    const token = extractBearerToken(req);
    res.json({
      hasConfiguredAdmin: Boolean(envPass || claimedAdminHash),
      isAuthenticated: verifyAdminToken(token),
      envOverrideActive: Boolean(envPass),
    });
  });

  app.post('/api/admin/claim', (req: Request, res: Response) => {
    const envPass = getEnvAdminPasscode();
    if (envPass) {
      res.status(403).json({
        error: 'Admin passcode is managed by environment secrets.',
      });
      return;
    }
    if (claimedAdminHash) {
      res.status(409).json({
        error: 'Admin password has already been claimed. Please sign in.',
      });
      return;
    }

    const password =
      typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({
        error: 'Admin password must be between 6 and 128 characters.',
      });
      return;
    }

    claimedAdminHash = hashPasswordScrypt(password);
    const token = signAdminToken();
    res.json({
      token,
      hasConfiguredAdmin: true,
      isAuthenticated: true,
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const password =
      typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    const envPass = getEnvAdminPasscode();
    let valid = false;

    if (envPass) {
      valid = verifyEnvPasscode(password, envPass);
    } else if (claimedAdminHash) {
      valid = verifyPasswordScrypt(password, claimedAdminHash);
    } else {
      res.status(400).json({
        error: 'No admin password configured yet. Please complete first-time setup.',
      });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }

    const token = signAdminToken();
    res.json({
      token,
      hasConfiguredAdmin: true,
      isAuthenticated: true,
    });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      revokedTokens.add(token);
    }
    res.json({ ok: true });
  });

  // 2. Public Course Pricing & Payment Methods (Visible to All Visitors)
  app.get('/api/course/public', (_req: Request, res: Response) => {
    res.json({
      config: courseConfig,
      pendingCount: paymentRequests.filter((p) => p.status === 'pending').length,
    });
  });

  // 3. Admin-Protected Course Pricing & Payment Settings Update
  app.put('/api/course/config', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Partial<CourseConfig>;
    const nextBdt = Number(body.priceBdt);
    const nextUsd = Number(body.priceUsd);

    if (!Number.isFinite(nextBdt) || nextBdt < 0 || nextBdt > 1000000) {
      res.status(400).json({ error: 'Invalid BDT course price.' });
      return;
    }
    if (!Number.isFinite(nextUsd) || nextUsd < 0 || nextUsd > 10000) {
      res.status(400).json({ error: 'Invalid USD course price.' });
      return;
    }

    const pm = body.paymentMethods;
    const singleOnly =
      typeof body.singlePaymentMethodOnly === 'boolean'
        ? body.singlePaymentMethodOnly
        : Boolean(courseConfig.singlePaymentMethodOnly);
    const primaryMethod: PaymentMethod = VALID_METHODS.has(
      body.primaryPaymentMethod as PaymentMethod
    )
      ? (body.primaryPaymentMethod as PaymentMethod)
      : courseConfig.primaryPaymentMethod ?? 'bkash';

    courseConfig = {
      courseTitle:
        typeof body.courseTitle === 'string' && body.courseTitle.trim()
          ? body.courseTitle.trim().slice(0, 120)
          : courseConfig.courseTitle,
      priceBdt: Math.round(nextBdt),
      priceUsd: Math.round(nextUsd),
      billingCycle:
        body.billingCycle === 'Full Course' ? 'Full Course' : 'Monthly',
      requirePaymentToJoin:
        typeof body.requirePaymentToJoin === 'boolean'
          ? body.requirePaymentToJoin
          : courseConfig.requirePaymentToJoin,
      autoApproveVerifiedTrx:
        typeof body.autoApproveVerifiedTrx === 'boolean'
          ? body.autoApproveVerifiedTrx
          : courseConfig.autoApproveVerifiedTrx,
      singlePaymentMethodOnly: singleOnly,
      primaryPaymentMethod: primaryMethod,
      paymentMethods: {
        bkashEnabled: singleOnly
          ? primaryMethod === 'bkash'
          : Boolean(pm?.bkashEnabled),
        bkashNumber:
          typeof pm?.bkashNumber === 'string'
            ? pm.bkashNumber.trim().slice(0, 80)
            : courseConfig.paymentMethods.bkashNumber,
        nagadEnabled: singleOnly
          ? primaryMethod === 'nagad'
          : Boolean(pm?.nagadEnabled),
        nagadNumber:
          typeof pm?.nagadNumber === 'string'
            ? pm.nagadNumber.trim().slice(0, 80)
            : courseConfig.paymentMethods.nagadNumber,
        rocketEnabled: singleOnly
          ? primaryMethod === 'rocket'
          : Boolean(pm?.rocketEnabled),
        rocketNumber:
          typeof pm?.rocketNumber === 'string'
            ? pm.rocketNumber.trim().slice(0, 80)
            : courseConfig.paymentMethods.rocketNumber,
        cardEnabled: singleOnly
          ? primaryMethod === 'card'
          : Boolean(pm?.cardEnabled),
        bankDetails:
          typeof pm?.bankDetails === 'string'
            ? pm.bankDetails.trim().slice(0, 120)
            : courseConfig.paymentMethods.bankDetails,
      },
    };

    res.json({ config: courseConfig });
  });

  // 4. Student Payment & Enrollment Submission (Public Checkout)
  app.post('/api/payments/submit', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const fullName =
      typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 80) : '';
    const email =
      typeof body.email === 'string'
        ? body.email.trim().toLowerCase().slice(0, 120)
        : '';
    const paymentMethod = body.paymentMethod as PaymentMethod;
    const senderAccount =
      typeof body.senderAccount === 'string'
        ? body.senderAccount.trim().slice(0, 60)
        : '';
    const transactionId =
      typeof body.transactionId === 'string'
        ? body.transactionId.trim().toUpperCase().slice(0, 50)
        : '';
    const currency = body.currency === 'USD' ? 'USD' : 'BDT';
    const joinQueueImmediately = Boolean(body.joinQueueImmediately);
    const paymentType =
      body.paymentType === 'renewal' ? 'renewal' : 'enrollment';
    const studentId =
      typeof body.studentId === 'string'
        ? body.studentId.trim().slice(0, 80)
        : undefined;
    const targetAyahStart = Math.max(
      1,
      Math.min(286, Number(body.targetAyahStart) || 1)
    );
    const targetAyahEnd = Math.max(
      targetAyahStart,
      Math.min(286, Number(body.targetAyahEnd) || 3)
    );

    const rawRegion = body.region as {
      label?: unknown;
      lat?: unknown;
      lng?: unknown;
    } | null;
    const regionLabel =
      rawRegion && typeof rawRegion.label === 'string'
        ? rawRegion.label.trim().slice(0, 100)
        : '';
    const lat = Number(rawRegion?.lat);
    const lng = Number(rawRegion?.lng);

    if (!fullName || !email || !email.includes('@')) {
      res.status(400).json({ error: 'Valid student name and email are required.' });
      return;
    }
    if (!regionLabel || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      res.status(400).json({ error: 'Valid Google Maps region is required.' });
      return;
    }

    if (courseConfig.requirePaymentToJoin) {
      if (!VALID_METHODS.has(paymentMethod)) {
        res.status(400).json({ error: 'Please select a valid payment method.' });
        return;
      }
      if (
        courseConfig.singlePaymentMethodOnly &&
        courseConfig.primaryPaymentMethod &&
        paymentMethod !== courseConfig.primaryPaymentMethod
      ) {
        res.status(400).json({
          error: `Only ${courseConfig.primaryPaymentMethod.toUpperCase()} is active for this course right now.`,
        });
        return;
      }
      if (
        (paymentMethod === 'bkash' && !courseConfig.paymentMethods.bkashEnabled) ||
        (paymentMethod === 'nagad' && !courseConfig.paymentMethods.nagadEnabled) ||
        (paymentMethod === 'rocket' && !courseConfig.paymentMethods.rocketEnabled) ||
        (paymentMethod === 'card' && !courseConfig.paymentMethods.cardEnabled)
      ) {
        res.status(400).json({ error: 'Selected payment method is currently disabled.' });
        return;
      }
      if (!senderAccount || senderAccount.length < 4) {
        res.status(400).json({
          error: 'Please enter your sender wallet number or card last 4 digits.',
        });
        return;
      }
      if (!transactionId || transactionId.length < 4) {
        res.status(400).json({
          error: 'Please enter a valid Transaction ID (TrxID) or payment reference.',
        });
        return;
      }
    }

    const expectedAmount =
      currency === 'USD' ? courseConfig.priceUsd : courseConfig.priceBdt;

    const autoApprove =
      !courseConfig.requirePaymentToJoin || courseConfig.autoApproveVerifiedTrx;

    const record: PaymentEnrollmentRequest = {
      id: `pay-${Date.now()}`,
      fullName,
      email,
      region: { label: regionLabel, lat, lng },
      paymentMethod: VALID_METHODS.has(paymentMethod) ? paymentMethod : 'bkash',
      senderAccount: senderAccount || 'Free Enrollment',
      transactionId: transactionId || 'FREE-PASS',
      amount: expectedAmount,
      currency,
      targetAyahStart,
      targetAyahEnd,
      joinQueueImmediately,
      status: autoApprove ? 'approved' : 'pending',
      submittedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      paymentType,
      studentId,
    };

    paymentRequests.unshift(record);
    res.status(201).json({
      enrollment: record,
      enrolledImmediately: autoApprove,
    });
  });

  // 4B. Unpaid First-Time Student Free Preview Registration
  app.post('/api/students/preview-signup', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const fullName =
      typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 80) : '';
    const email =
      typeof body.email === 'string'
        ? body.email.trim().toLowerCase().slice(0, 120)
        : '';

    const rawRegion = body.region as {
      label?: unknown;
      lat?: unknown;
      lng?: unknown;
    } | null;
    const regionLabel =
      rawRegion && typeof rawRegion.label === 'string'
        ? rawRegion.label.trim().slice(0, 100)
        : '';
    const lat = Number(rawRegion?.lat);
    const lng = Number(rawRegion?.lng);

    if (!fullName || !email || !email.includes('@')) {
      res.status(400).json({ error: 'Valid student name and email are required.' });
      return;
    }
    if (!regionLabel || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      res.status(400).json({ error: 'Valid Google Maps region is required.' });
      return;
    }

    res.status(201).json({
      account: {
        id: `student-preview-${Date.now()}`,
        fullName,
        email,
        role: 'student',
        region: { label: regionLabel, lat, lng },
        paymentVerified: false,
        accessTier: 'free-preview',
      },
    });
  });

  // 5. Admin-Only Payment Verification & Student Enrollment Control
  app.get('/api/admin/payments', requireAdmin, (_req: Request, res: Response) => {
    res.json({ payments: paymentRequests });
  });

  app.post(
    '/api/admin/payments/:id/approve',
    requireAdmin,
    (req: Request, res: Response) => {
      const item = paymentRequests.find((p) => p.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: 'Payment request not found.' });
        return;
      }
      item.status = 'approved';
      res.json({ payment: item });
    }
  );

  app.post(
    '/api/admin/payments/:id/reject',
    requireAdmin,
    (req: Request, res: Response) => {
      const item = paymentRequests.find((p) => p.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: 'Payment request not found.' });
        return;
      }
      item.status = 'rejected';
      res.json({ payment: item });
    }
  );

  // Vite dev middleware or static dist serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NurAlQuran Live server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
