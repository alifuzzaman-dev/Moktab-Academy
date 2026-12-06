import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { createPaymentRequestDoc } from '../lib/classroomSync';
import { auth, signInWithGooglePopup } from '../lib/firebase';
import {
  CourseConfig,
  PaymentEnrollmentRequest,
  PaymentMethod,
  StudentParticipant,
} from '../types/classroom';
import { formatReadableDate, StudentPaymentSummary } from '../utils/paymentStatus';

interface StudentPaymentPopupProps {
  open: boolean;
  student: StudentParticipant;
  studentEmail?: string;
  regionLabel: string;
  paymentSummary: StudentPaymentSummary;
  courseConfig: CourseConfig;
  onClose: () => void;
  onRenewalSubmitted: (
    studentId: string,
    enrollment: PaymentEnrollmentRequest,
    enrolledImmediately: boolean
  ) => void;
}

export const StudentPaymentPopup: React.FC<StudentPaymentPopupProps> = ({
  open,
  student,
  studentEmail,
  regionLabel,
  paymentSummary,
  courseConfig,
  onClose,
  onRenewalSubmitted,
}) => {
  const availableMethods = useMemo<
    Array<{
      id: PaymentMethod;
      label: string;
      wallet: string;
      currency: 'BDT' | 'USD';
      badgeClass: string;
    }>
  >(() => {
    const all: Array<{
      id: PaymentMethod;
      label: string;
      wallet: string;
      currency: 'BDT' | 'USD';
      badgeClass: string;
    }> = [];

    if (courseConfig.paymentMethods.bkashEnabled) {
      all.push({
        id: 'bkash',
        label: 'bKash',
        wallet: courseConfig.paymentMethods.bkashNumber,
        currency: 'BDT',
        badgeClass: 'bg-[#E2136E] text-white border-[#E2136E]',
      });
    }
    if (courseConfig.paymentMethods.nagadEnabled) {
      all.push({
        id: 'nagad',
        label: 'Nagad',
        wallet: courseConfig.paymentMethods.nagadNumber,
        currency: 'BDT',
        badgeClass: 'bg-[#ED1C24] text-white border-[#ED1C24]',
      });
    }
    if (courseConfig.paymentMethods.rocketEnabled) {
      all.push({
        id: 'rocket',
        label: 'Rocket',
        wallet: courseConfig.paymentMethods.rocketNumber,
        currency: 'BDT',
        badgeClass: 'bg-[#8C3494] text-white border-[#8C3494]',
      });
    }
    if (courseConfig.paymentMethods.cardEnabled) {
      all.push({
        id: 'card',
        label: 'Bank / Card',
        wallet: courseConfig.paymentMethods.bankDetails,
        currency: 'USD',
        badgeClass: 'bg-emerald-900 text-white border-emerald-900',
      });
    }

    if (courseConfig.singlePaymentMethodOnly && courseConfig.primaryPaymentMethod) {
      const locked = all.filter((m) => m.id === courseConfig.primaryPaymentMethod);
      if (locked.length > 0) return locked;
    }

    return all;
  }, [courseConfig]);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    availableMethods[0]?.id ?? 'bkash'
  );
  const [senderAccount, setSenderAccount] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedReceipt, setSubmittedReceipt] =
    useState<PaymentEnrollmentRequest | null>(null);

  useEffect(() => {
    if (
      availableMethods.length > 0 &&
      !availableMethods.some((m) => m.id === paymentMethod)
    ) {
      setPaymentMethod(availableMethods[0].id);
    }
  }, [availableMethods, paymentMethod]);

  useEffect(() => {
    if (open) {
      setErrorMsg(null);
      setSubmittedReceipt(null);
    }
  }, [open, student.id]);

  if (!open) return null;

  const isExpired = paymentSummary.state === 'expired';
  const activeMethod =
    availableMethods.find((m) => m.id === paymentMethod) ?? availableMethods[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (courseConfig.requirePaymentToJoin && activeMethod) {
      if (senderAccount.trim().length < 4) {
        setErrorMsg(
          `Please enter your ${activeMethod.label} sender number or account reference.`
        );
        return;
      }
      if (transactionId.trim().length < 4) {
        setErrorMsg('Please enter your Transaction ID (TrxID) after payment.');
        return;
      }
    }

    setSubmitting(true);
    try {
      let currentFirebaseUser = auth.currentUser;
      if (!currentFirebaseUser) {
        currentFirebaseUser = await signInWithGooglePopup();
      }
      if (!currentFirebaseUser) {
        setErrorMsg('Please sign in with Google to submit your renewal payment.');
        setSubmitting(false);
        return;
      }

      const currency = activeMethod?.currency ?? 'BDT';
      const amount =
        currency === 'USD' ? courseConfig.priceUsd : courseConfig.priceBdt;
      const fallbackEmail =
        currentFirebaseUser.email ||
        studentEmail ||
        `${student.name.toLowerCase().replace(/[^a-z0-9]/g, '')}@moktabacademy.org`;

      const record: PaymentEnrollmentRequest = {
        id: `pay-${Date.now()}`,
        fullName: student.fullName,
        email: fallbackEmail,
        region: {
          label: regionLabel || student.location,
          lat: 23.8103,
          lng: 90.4125,
        },
        paymentMethod: activeMethod?.id ?? 'bkash',
        senderAccount: senderAccount.trim() || 'Renewal',
        transactionId: transactionId.trim().toUpperCase() || 'RENEW',
        amount,
        currency,
        targetAyahStart: student.targetAyahStart,
        targetAyahEnd: student.targetAyahEnd,
        joinQueueImmediately: false,
        status: 'pending',
        submittedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        paymentType: 'renewal',
        studentId: student.id,
      };

      await createPaymentRequestDoc(record, currentFirebaseUser.uid);

      onRenewalSubmitted(student.id, record, false);
      setSenderAccount('');
      setTransactionId('');
      setSubmittedReceipt(record);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to submit monthly renewal payment.';
      setErrorMsg(
        msg.includes('{')
          ? 'Permission check failed. Make sure you are signed in with a verified Google account.'
          : msg
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-emerald-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-payment-popup-title"
    >
      <div className="surface-3d w-full max-w-lg rounded-2xl overflow-hidden dark:border-amber-400/30 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div
          className={`px-5 py-4 text-white flex items-start justify-between gap-3 ${
            isExpired
              ? 'bg-gradient-to-r from-red-950 via-rose-900 to-red-950'
              : 'bg-gradient-to-r from-amber-900 via-amber-800 to-emerald-950'
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 mt-0.5">
              {isExpired ? (
                <AlertTriangle className="w-5 h-5 text-amber-300" />
              ) : (
                <CalendarClock className="w-5 h-5 text-amber-200" />
              )}
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                {isExpired
                  ? '1-Month Tuition Cycle Ended'
                  : 'Early Tuition Renewal Reminder'}
              </span>
              <h2
                id="student-payment-popup-title"
                className="text-base font-bold leading-snug mt-0.5"
              >
                {isExpired
                  ? `Monthly Payment Expired for ${student.fullName}`
                  : `Renew Early — ${paymentSummary.daysRemaining} Day${
                      paymentSummary.daysRemaining === 1 ? '' : 's'
                    } Remaining`}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white shrink-0"
            aria-label="Close payment reminder popup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto thin-scrollbar flex flex-col gap-4">
          {/* Date Summary Banner */}
          <div
            className={`rounded-xl p-3.5 border text-xs flex flex-col gap-1.5 ${
              isExpired
                ? 'bg-red-50/90 dark:bg-rose-950/40 border-red-200 dark:border-rose-500/35 text-red-950 dark:text-rose-100'
                : 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300/80 dark:border-amber-500/35 text-amber-950 dark:text-amber-100'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                Last Payment:{' '}
                <strong className="font-mono-tabular">
                  {formatReadableDate(paymentSummary.paidOnIso)}
                </strong>
              </span>
              <span>
                Cycle Due Date:{' '}
                <strong className="font-mono-tabular">
                  {formatReadableDate(paymentSummary.expiresOnIso)}
                </strong>
              </span>
            </div>
            <p className="text-[11px] opacity-90 leading-relaxed">
              {isExpired
                ? `Your 30-day cycle ended ${Math.abs(
                    paymentSummary.daysRemaining
                  )} day(s) ago. Please complete your ${
                    courseConfig.billingCycle
                  } course payment below to keep uninterrupted live classroom access.`
                : `Pay early before ${formatReadableDate(
                    paymentSummary.expiresOnIso
                  )} so your Tilawat circle seat and queue priority continue smoothly without interruption.`}
            </p>
          </div>

          {errorMsg && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-rose-950/50 border border-red-200 dark:border-rose-500/35 text-xs font-medium text-red-800 dark:text-rose-200">
              {errorMsg}
            </div>
          )}

          {submittedReceipt ? (
            <div className="rounded-xl p-5 bg-emerald-50/80 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-500/40 text-center flex flex-col items-center gap-2.5">
              <CheckCircle2 className="w-8 h-8 text-emerald-700 dark:text-emerald-400" />
              <h3 className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                Renewal Payment Saved for Admin Verification
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                TrxID{' '}
                <strong className="font-mono-tabular">
                  {submittedReceipt.transactionId}
                </strong>{' '}
                via{' '}
                <strong className="uppercase">
                  {submittedReceipt.paymentMethod}
                </strong>{' '}
                has been saved to the cloud database. Once Ustad/Admin approves it, your next 30-day cycle updates live across devices.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="btn-3d-emerald mt-1 px-5 py-2 rounded-xl text-xs font-semibold text-white"
              >
                Return to Student Dashboard
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              {/* Fee Strip */}
              <div className="rounded-xl p-3 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>{courseConfig.courseTitle}</span>
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Plan: {courseConfig.billingCycle} ·{' '}
                    {courseConfig.singlePaymentMethodOnly
                      ? `Single Active Method (${activeMethod?.label ?? 'Configured'})`
                      : 'Select preferred payment method'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-sm font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100">
                    ৳{courseConfig.priceBdt} BDT
                  </span>
                  <span className="block text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                    or ${courseConfig.priceUsd} USD
                  </span>
                </div>
              </div>

              {/* Payment Method Picker */}
              {availableMethods.length > 0 && (
                <div
                  className={`grid gap-2 ${
                    availableMethods.length === 1
                      ? 'grid-cols-1'
                      : 'grid-cols-2 sm:grid-cols-4'
                  }`}
                >
                  {availableMethods.map((m) => {
                    const active = activeMethod?.id === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                          active
                            ? `${m.badgeClass} shadow-sm`
                            : 'bg-white dark:bg-[#0D211B] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-emerald-400/20'
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeMethod && (
                <div className="rounded-xl p-3 bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 dark:text-slate-300">
                      Send{' '}
                      <strong className="font-mono-tabular text-emerald-950 dark:text-emerald-100">
                        {activeMethod.currency === 'BDT'
                          ? `৳${courseConfig.priceBdt} BDT`
                          : `$${courseConfig.priceUsd} USD`}
                      </strong>{' '}
                      to {activeMethod.label}:
                    </span>
                    <span className="font-mono-tabular font-bold text-emerald-900 dark:text-emerald-300 select-all">
                      {activeMethod.wallet}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="renewal-sender"
                        className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                      >
                        {activeMethod.id === 'card'
                          ? 'Account / Card Last 4'
                          : `Your ${activeMethod.label} Number`}
                      </label>
                      <input
                        id="renewal-sender"
                        type="text"
                        required
                        value={senderAccount}
                        onChange={(e) => setSenderAccount(e.target.value)}
                        placeholder={
                          activeMethod.id === 'card'
                            ? 'e.g., Card **** 4242'
                            : '017XXXXXXXX'
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs font-mono-tabular text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="renewal-trxid"
                        className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                      >
                        Transaction ID (TrxID)
                      </label>
                      <input
                        id="renewal-trxid"
                        type="text"
                        required
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="e.g., BKH9R512QX"
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs font-mono-tabular uppercase text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-3d-tactile px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  {isExpired ? 'Remind Me Later' : 'Continue to Dashboard'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-3d-emerald px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 disabled:opacity-50"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {submitting
                      ? 'Submitting...'
                      : isExpired
                      ? 'Pay & Renew Now'
                      : 'Pay Early & Extend 30 Days'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
