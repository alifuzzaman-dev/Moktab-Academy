export type SubscriptionAlertState =
  | 'lifetime'
  | 'active'
  | 'expiring-soon'
  | 'expired'
  | 'preview';

export interface StudentPaymentSummary {
  state: SubscriptionAlertState;
  paidOnIso: string;
  expiresOnIso: string | null;
  daysElapsed: number;
  daysRemaining: number;
  label: string;
}

export interface MonthTrackEntry {
  monthKey: string;
  shortLabel: string;
  fullLabel: string;
  status: 'paid' | 'due' | 'upcoming' | 'included';
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const CYCLE_DAYS = 30;
const EARLY_REMINDER_DAYS = 5;

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthKey(isoDate: string = getTodayIso()): string {
  return isoDate.slice(0, 7);
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr) || new Date().getFullYear();
  const monthIdx = (Number(mStr) || 1) - 1;
  const date = new Date(year, monthIdx + deltaMonths, 1);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatShortMonth(monthKey: string): string {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr) || new Date().getFullYear();
  const monthIdx = (Number(mStr) || 1) - 1;
  const date = new Date(year, monthIdx, 1);
  return date.toLocaleDateString('en-US', { month: 'short' });
}

export function formatFullMonth(monthKey: string): string {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr) || new Date().getFullYear();
  const monthIdx = (Number(mStr) || 1) - 1;
  const date = new Date(year, monthIdx, 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function addDaysIso(isoDate: string, days: number): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return getTodayIso();
  const next = new Date(parsed.getTime() + days * MS_PER_DAY);
  const y = next.getFullYear();
  const m = String(next.getMonth() + 1).padStart(2, '0');
  const d = String(next.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(isoDate: string | null | undefined): string {
  if (!isoDate) return 'N/A';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function evaluateStudentPaymentStatus(
  lastPaymentDate: string | undefined,
  billingCycle: 'Monthly' | 'Full Course',
  requirePaymentToJoin: boolean,
  accessTier: 'paid' | 'free-preview' = 'paid'
): StudentPaymentSummary {
  const paidOnIso = lastPaymentDate || getTodayIso();

  if (accessTier === 'free-preview') {
    return {
      state: 'preview',
      paidOnIso,
      expiresOnIso: null,
      daysElapsed: 0,
      daysRemaining: 0,
      label: 'Free Preview (Unpaid · Selected Videos)',
    };
  }

  if (!requirePaymentToJoin || billingCycle === 'Full Course') {
    return {
      state: 'lifetime',
      paidOnIso,
      expiresOnIso: null,
      daysElapsed: 0,
      daysRemaining: 999,
      label: !requirePaymentToJoin ? 'Open Access' : 'Full Course Paid (One-Time)',
    };
  }

  const paidMs = new Date(`${paidOnIso}T00:00:00`).getTime();
  const todayMs = new Date(`${getTodayIso()}T00:00:00`).getTime();
  const daysElapsed = Math.max(0, Math.round((todayMs - paidMs) / MS_PER_DAY));
  const daysRemaining = CYCLE_DAYS - daysElapsed;
  const expiresOnIso = addDaysIso(paidOnIso, CYCLE_DAYS);

  if (daysRemaining <= 0) {
    const overdue = Math.abs(daysRemaining);
    return {
      state: 'expired',
      paidOnIso,
      expiresOnIso,
      daysElapsed,
      daysRemaining,
      label:
        overdue === 0
          ? '1 Month Ended Today'
          : `Expired ${overdue}d ago (Passed 1 Month)`,
    };
  }

  if (daysRemaining <= EARLY_REMINDER_DAYS) {
    return {
      state: 'expiring-soon',
      paidOnIso,
      expiresOnIso,
      daysElapsed,
      daysRemaining,
      label: `Renews in ${daysRemaining}d`,
    };
  }

  return {
    state: 'active',
    paidOnIso,
    expiresOnIso,
    daysElapsed,
    daysRemaining,
    label: `Active · ${daysRemaining}d left`,
  };
}

export function buildStudentMonthTrack(
  lastPaymentDate: string | undefined,
  paidMonths: string[] | undefined,
  billingCycle: 'Monthly' | 'Full Course',
  accessTier: 'paid' | 'free-preview' = 'paid'
): MonthTrackEntry[] {
  const currentKey = getMonthKey();
  const derivedPaidSet = new Set<string>(paidMonths ?? []);
  if (lastPaymentDate && accessTier !== 'free-preview') {
    derivedPaidSet.add(getMonthKey(lastPaymentDate));
  }

  // Rolling 6-month track: 4 prior months + current month + next month
  const offsets = [-4, -3, -2, -1, 0, 1];

  return offsets.map((offset) => {
    const key = shiftMonthKey(currentKey, offset);
    let status: MonthTrackEntry['status'];

    if (billingCycle === 'Full Course' && accessTier === 'paid') {
      status = 'included';
    } else if (derivedPaidSet.has(key)) {
      status = 'paid';
    } else if (offset <= 0) {
      status = 'due';
    } else {
      status = 'upcoming';
    }

    return {
      monthKey: key,
      shortLabel: formatShortMonth(key),
      fullLabel: formatFullMonth(key),
      status,
    };
  });
}
