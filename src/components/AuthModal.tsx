import React, { useEffect, useMemo, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  Camera,
  CheckCircle2,
  Clock,
  CreditCard,
  LogIn,
  MapPin,
  ShieldCheck,
  Smartphone,
  UserPlus,
  X,
} from 'lucide-react';
import {
  createPaymentRequestDoc,
  patchStudentFields,
  patchUserProfileFields,
  saveGoalDoc,
  saveStudentDoc,
  upsertUserProfileDoc,
} from '../lib/classroomSync';
import {
  auth,
  compressAvatarDataUrl,
  signInWithGooglePopup,
} from '../lib/firebase';
import {
  AuthUserAccount,
  CourseConfig,
  PaymentEnrollmentRequest,
  PaymentMethod,
  StudentParticipant,
  StudentRegion,
} from '../types/classroom';
import { RegionMapPicker } from './RegionMapPicker';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'signup';
  firebaseUser: User | null;
  currentUser: AuthUserAccount | null;
  registeredAccounts: AuthUserAccount[];
  courseConfig: CourseConfig;
  onClose: () => void;
  onLoginSuccess: (account: AuthUserAccount) => void;
  onSignupSubmitted: (
    enrollment: PaymentEnrollmentRequest,
    enrolledImmediately: boolean
  ) => void;
  onFreePreviewSignup: (account: AuthUserAccount) => void;
  onUpdateCurrentUserProfile?: (updates: {
    fullName: string;
    region: StudentRegion;
    avatarUrl?: string;
  }) => void;
  onSignOut: () => void;
}

const DEFAULT_REGION: StudentRegion = {
  label: 'Dhaka, Bangladesh',
  lat: 23.8103,
  lng: 90.4125,
};

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'signup',
  firebaseUser,
  currentUser,
  registeredAccounts,
  courseConfig,
  onClose,
  onLoginSuccess,
  onSignupSubmitted,
  onFreePreviewSignup,
  onUpdateCurrentUserProfile,
  onSignOut,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [signupPlan, setSignupPlan] = useState<'free-preview' | 'paid'>('free-preview');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [region, setRegion] = useState<StudentRegion>(DEFAULT_REGION);
  const [joinQueueImmediately, setJoinQueueImmediately] = useState(true);
  const [editProfileName, setEditProfileName] = useState(currentUser?.fullName ?? '');
  const [editProfileRegion, setEditProfileRegion] = useState<StudentRegion>(
    currentUser?.region ?? DEFAULT_REGION
  );
  const [editProfileAvatar, setEditProfileAvatar] = useState<string | undefined>(
    currentUser?.avatarUrl
  );
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  const enabledMethods = useMemo<
    Array<{
      id: PaymentMethod;
      label: string;
      wallet: string;
      currency: 'BDT' | 'USD';
      badgeClass: string;
    }>
  >(() => {
    const list: Array<{
      id: PaymentMethod;
      label: string;
      wallet: string;
      currency: 'BDT' | 'USD';
      badgeClass: string;
    }> = [];
    if (courseConfig.paymentMethods.bkashEnabled) {
      list.push({
        id: 'bkash',
        label: 'bKash',
        wallet: courseConfig.paymentMethods.bkashNumber,
        currency: 'BDT',
        badgeClass: 'bg-[#E2136E] text-white border-[#E2136E]',
      });
    }
    if (courseConfig.paymentMethods.nagadEnabled) {
      list.push({
        id: 'nagad',
        label: 'Nagad',
        wallet: courseConfig.paymentMethods.nagadNumber,
        currency: 'BDT',
        badgeClass: 'bg-[#ED1C24] text-white border-[#ED1C24]',
      });
    }
    if (courseConfig.paymentMethods.rocketEnabled) {
      list.push({
        id: 'rocket',
        label: 'Rocket',
        wallet: courseConfig.paymentMethods.rocketNumber,
        currency: 'BDT',
        badgeClass: 'bg-[#8C3494] text-white border-[#8C3494]',
      });
    }
    if (courseConfig.paymentMethods.cardEnabled) {
      list.push({
        id: 'card',
        label: 'Bank / Card',
        wallet: courseConfig.paymentMethods.bankDetails,
        currency: 'USD',
        badgeClass: 'bg-emerald-900 text-white border-emerald-900',
      });
    }
    if (courseConfig.singlePaymentMethodOnly && courseConfig.primaryPaymentMethod) {
      const locked = list.filter((m) => m.id === courseConfig.primaryPaymentMethod);
      if (locked.length > 0) return locked;
    }
    return list;
  }, [courseConfig]);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    enabledMethods[0]?.id ?? 'bkash'
  );
  const [senderAccount, setSenderAccount] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [pendingReceipt, setPendingReceipt] =
    useState<PaymentEnrollmentRequest | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (
      enabledMethods.length > 0 &&
      !enabledMethods.some((m) => m.id === paymentMethod)
    ) {
      setPaymentMethod(enabledMethods[0].id);
    }
  }, [enabledMethods, paymentMethod]);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setErrorMsg(null);
      setPendingReceipt(null);
      setProfileSavedNotice(false);
      if (firebaseUser) {
        if (!fullName && firebaseUser.displayName) {
          setFullName(firebaseUser.displayName);
        }
        if (!email && firebaseUser.email) {
          setEmail(firebaseUser.email);
        }
      }
      if (currentUser) {
        setEditProfileName(currentUser.fullName);
        setEditProfileRegion(currentUser.region);
        setEditProfileAvatar(currentUser.avatarUrl);
      }
    }
  }, [open, initialMode, currentUser, firebaseUser, fullName, email]);

  const handleProfilePhotoChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg('Profile picture must be 4 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const compact = await compressAvatarDataUrl(reader.result);
        setEditProfileAvatar(compact || reader.result);
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  if (!open) return null;

  const activeMethodMeta =
    enabledMethods.find((m) => m.id === paymentMethod) ?? enabledMethods[0];

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setGoogleBusy(true);
    try {
      const user = await signInWithGooglePopup();
      if (user.displayName && !fullName) setFullName(user.displayName);
      if (user.email && !email) setEmail(user.email);

      const matched = registeredAccounts.find(
        (acc) =>
          acc.id === user.uid ||
          (user.email && acc.email.toLowerCase() === user.email.toLowerCase())
      );

      if (matched) {
        onLoginSuccess(matched);
        if (mode === 'login') {
          onClose();
        }
      } else if (mode === 'login') {
        const account: AuthUserAccount = {
          id: user.uid,
          fullName: user.displayName || 'MoktabAcademy Student',
          email: (user.email || '').toLowerCase(),
          role: 'student',
          region: DEFAULT_REGION,
          avatarUrl: user.photoURL || undefined,
          paymentVerified: false,
          accessTier: 'free-preview',
          approvalStatus: 'pending',
          registeredAt: 'Google Sign-In · Free Preview',
        };
        await upsertUserProfileDoc(account, true);
        const studentDoc: StudentParticipant = {
          id: user.uid,
          ownerUid: user.uid,
          name: account.fullName.split(' ')[0] || 'Student',
          fullName: account.fullName,
          avatarUrl: account.avatarUrl,
          avatarVariant: 'bilal',
          isMuted: true,
          isCameraOn: true,
          signalStrength: 4,
          targetAyahStart: 1,
          targetAyahEnd: 3,
          location: account.region.label,
          hasHandRaised: false,
          paymentPlan: courseConfig.billingCycle,
          paidMonths: [],
          accessTier: 'free-preview',
          approvalStatus: 'pending',
        };
        await saveStudentDoc(studentDoc, true);
        await saveGoalDoc(
          {
            studentId: user.uid,
            ownerUid: user.uid,
            dailyTarget: 10,
            memorizedCount: 0,
            reviewedCount: 0,
            loggedAyahNumbers: [],
          },
          true
        );
        onFreePreviewSignup(account);
        onClose();
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google Sign-In cancelled.';
      setErrorMsg(msg);
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const resolvedName = (
      fullName.trim() ||
      firebaseUser?.displayName ||
      ''
    ).trim();
    const resolvedEmail = (
      email.trim() ||
      firebaseUser?.email ||
      ''
    ).trim().toLowerCase();

    if (!resolvedName || !resolvedEmail || !resolvedEmail.includes('@')) {
      setErrorMsg('Please enter your full name and valid email address.');
      return;
    }
    if (!region.label.trim()) {
      setErrorMsg('Please select your region on the map.');
      return;
    }

    if (signupPlan === 'paid' && courseConfig.requirePaymentToJoin) {
      if (!activeMethodMeta) {
        setErrorMsg('No payment method is currently active. Contact Admin.');
        return;
      }
      if (senderAccount.trim().length < 4) {
        setErrorMsg(
          `Enter your ${activeMethodMeta.label} sender number or account reference.`
        );
        return;
      }
      if (transactionId.trim().length < 4) {
        setErrorMsg('Enter your Transaction ID (TrxID) after completing payment.');
        return;
      }
    }

    setSubmitting(true);
    try {
      let activeUser = auth.currentUser;
      if (!activeUser) {
        activeUser = await signInWithGooglePopup();
      }
      if (!activeUser) {
        setErrorMsg('Please sign in with Google to save your enrollment.');
        setSubmitting(false);
        return;
      }

      const uid = activeUser.uid;
      const verifiedEmail = (activeUser.email || resolvedEmail).toLowerCase();

      if (signupPlan === 'free-preview') {
        const account: AuthUserAccount = {
          id: uid,
          fullName: resolvedName,
          email: verifiedEmail,
          role: 'student',
          region,
          avatarUrl: activeUser.photoURL || undefined,
          paymentVerified: false,
          accessTier: 'free-preview',
          approvalStatus: 'pending',
          registeredAt: 'Today · New Signup',
        };

        const alreadyUser = registeredAccounts.some((a) => a.id === uid);
        if (alreadyUser) {
          await patchUserProfileFields(uid, {
            fullName: resolvedName,
            region,
            avatarUrl: activeUser.photoURL || undefined,
          });
          await patchStudentFields(uid, {
            fullName: resolvedName,
            name: resolvedName.split(' ')[0] || 'Student',
            location: region.label,
            avatarUrl: activeUser.photoURL || undefined,
          });
        } else {
          await upsertUserProfileDoc(account, true);
          const previewStudent: StudentParticipant = {
            id: uid,
            ownerUid: uid,
            name: resolvedName.split(' ')[0] || 'Student',
            fullName: resolvedName,
            avatarUrl: activeUser.photoURL || undefined,
            avatarVariant: 'zainab',
            isMuted: true,
            isCameraOn: true,
            signalStrength: 4,
            targetAyahStart: 1,
            targetAyahEnd: 3,
            location: region.label,
            hasHandRaised: false,
            paymentPlan: courseConfig.billingCycle,
            paidMonths: [],
            accessTier: 'free-preview',
            approvalStatus: 'pending',
          };
          await saveStudentDoc(previewStudent, true);
        }
        await saveGoalDoc(
          {
            studentId: uid,
            ownerUid: uid,
            dailyTarget: 10,
            memorizedCount: 0,
            reviewedCount: 0,
            loggedAyahNumbers: [],
          },
          !alreadyUser
        );

        onFreePreviewSignup(account);
        setFullName('');
        setEmail('');
        onClose();
        return;
      }

      // Ensure user & student base docs exist first before creating payment request
      const alreadyUser = registeredAccounts.some((a) => a.id === uid);
      if (!alreadyUser) {
        const baseAccount: AuthUserAccount = {
          id: uid,
          fullName: resolvedName,
          email: verifiedEmail,
          role: 'student',
          region,
          avatarUrl: activeUser.photoURL || undefined,
          paymentVerified: false,
          accessTier: 'free-preview',
          approvalStatus: 'pending',
          registeredAt: 'Today · Payment Submitted',
        };
        await upsertUserProfileDoc(baseAccount, true);
      }

      const currency = activeMethodMeta?.currency ?? 'BDT';
      const expectedAmount =
        currency === 'USD' ? courseConfig.priceUsd : courseConfig.priceBdt;

      const enrollment: PaymentEnrollmentRequest = {
        id: `pay-${Date.now()}`,
        fullName: resolvedName,
        email: verifiedEmail,
        region,
        paymentMethod: activeMethodMeta?.id ?? 'bkash',
        senderAccount: senderAccount.trim() || 'Free Pass',
        transactionId: transactionId.trim().toUpperCase() || 'FREE-PASS',
        amount: expectedAmount,
        currency,
        targetAyahStart: 1,
        targetAyahEnd: 3,
        joinQueueImmediately,
        status: 'pending',
        submittedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        paymentType: 'enrollment',
        studentId: uid,
      };

      await createPaymentRequestDoc(enrollment, uid);

      onSignupSubmitted(enrollment, false);
      setFullName('');
      setEmail('');
      setSenderAccount('');
      setTransactionId('');
      setPendingReceipt(enrollment);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to save enrollment to cloud database.';
      setErrorMsg(
        msg.includes('{')
          ? 'Cloud permission check failed. Please sign in with a verified Google account.'
          : msg
      );
    } finally {
      setSubmitting(false);
    }
  };

  const studentAccounts = registeredAccounts.filter((a) => a.role === 'student');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-emerald-950/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="surface-3d w-full max-w-2xl rounded-2xl overflow-hidden dark:border-emerald-400/20 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 id="auth-modal-title" className="text-base font-bold truncate">
              Student Enrollment &amp; Classroom Account
            </h2>
            <p className="text-xs text-emerald-200 truncate">
              Sign in with Google, pin your region on the map, and sync live across devices
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setPendingReceipt(null);
              onClose();
            }}
            className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white shrink-0"
            aria-label="Close Login and Sign Up Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-5 sm:px-6 pt-3 pb-0 bg-[#F6F9F7] dark:bg-[#081511] border-b border-slate-200 dark:border-emerald-400/15 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg(null);
                setPendingReceipt(null);
              }}
              className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                mode === 'signup'
                  ? 'border-emerald-800 dark:border-emerald-400 text-emerald-950 dark:text-emerald-100'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Enroll &amp; Pay (With Map)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
                setPendingReceipt(null);
              }}
              className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                mode === 'login'
                  ? 'border-emerald-800 dark:border-emerald-400 text-emerald-950 dark:text-emerald-100'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <LogIn className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Student Sign In</span>
            </button>
          </div>

          {(currentUser || firebaseUser) && (
            <button
              type="button"
              onClick={() => {
                onSignOut();
                onClose();
              }}
              className="text-[11px] font-semibold text-red-700 dark:text-rose-400 hover:underline pb-2 shrink-0"
            >
              Sign Out ({(currentUser?.fullName || firebaseUser?.displayName || 'Account').split(' ')[0]})
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto thin-scrollbar flex-1">
          {errorMsg && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/35 text-xs font-medium text-red-800 dark:text-red-200">
              {errorMsg}
            </div>
          )}

          {/* Google Account Verification Banner */}
          <div className="mb-4 rounded-2xl p-3.5 bg-[#FAF8F5] dark:bg-[#081511] border border-emerald-950/15 dark:border-emerald-400/20 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-emerald-950 dark:text-emerald-100 truncate">
                  {firebaseUser
                    ? `Google Connected: ${firebaseUser.email}`
                    : 'Connect Google Account for Cloud Sync'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {firebaseUser
                    ? 'Your turns, goals, and payments stay saved across devices.'
                    : 'Sign in with Google to join live turns and save your profile.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={googleBusy}
              onClick={() => void handleGoogleSignIn()}
              className="btn-3d-emerald px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shrink-0 disabled:opacity-50"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>
                {googleBusy
                  ? 'Signing in...'
                  : firebaseUser
                  ? 'Switch Google Account'
                  : 'Sign in with Google'}
              </span>
            </button>
          </div>

          {currentUser && onUpdateCurrentUserProfile && !pendingReceipt && (
            <div className="mb-5 rounded-2xl p-4 bg-emerald-50/80 dark:bg-emerald-950/50 border border-emerald-300/70 dark:border-emerald-400/25 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl overflow-hidden bg-emerald-900 text-amber-200 border border-amber-400/50 flex items-center justify-center shrink-0 font-bold">
                    {editProfileAvatar ? (
                      <img
                        src={editProfileAvatar}
                        alt={editProfileName || currentUser.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{currentUser.fullName.charAt(0)}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-950 dark:text-emerald-100 truncate">
                      Active Account: {currentUser.fullName}
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                      {currentUser.email} · {currentUser.region.label}
                    </p>
                  </div>
                </div>
                <label className="btn-3d-tactile px-3 py-1.5 rounded-xl text-[11px] font-semibold text-emerald-950 dark:text-emerald-100 flex items-center gap-1.5 cursor-pointer shrink-0">
                  <Camera className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleProfilePhotoChange(e)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={editProfileName}
                  onChange={(e) => setEditProfileName(e.target.value)}
                  placeholder="Your full name"
                  aria-label="Edit your full name"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  value={editProfileRegion.label}
                  onChange={(e) =>
                    setEditProfileRegion((prev) => ({ ...prev, label: e.target.value }))
                  }
                  placeholder="City, Country"
                  aria-label="Edit your region"
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                {profileSavedNotice ? (
                  <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                    Profile &amp; photo saved to cloud!
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Update your MoktabAcademy profile photo &amp; region anytime
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onUpdateCurrentUserProfile({
                      fullName: editProfileName.trim() || currentUser.fullName,
                      region: editProfileRegion.label.trim()
                        ? editProfileRegion
                        : currentUser.region,
                      avatarUrl: editProfileAvatar,
                    });
                    setProfileSavedNotice(true);
                    setTimeout(() => setProfileSavedNotice(false), 2600);
                  }}
                  className="btn-3d-emerald px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white"
                >
                  Save Profile
                </button>
              </div>
            </div>
          )}

          {pendingReceipt ? (
            <div className="rounded-2xl p-6 bg-amber-50/70 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-500/40 text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-emerald-950 dark:text-emerald-100">
                Payment Saved — Awaiting Admin Approval
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 max-w-md leading-relaxed">
                JazakAllahu Khayran, <strong>{pendingReceipt.fullName}</strong>. Your{' '}
                <strong className="uppercase">{pendingReceipt.paymentMethod}</strong>{' '}
                payment of{' '}
                <strong className="font-mono-tabular">
                  {pendingReceipt.currency === 'BDT'
                    ? `৳${pendingReceipt.amount}`
                    : `$${pendingReceipt.amount}`}
                </strong>{' '}
                (TrxID:{' '}
                <span className="font-mono-tabular font-bold">
                  {pendingReceipt.transactionId}
                </span>
                ) has been stored in the Ustad Admin Dashboard. As soon as the Admin
                verifies your payment, your active student access syncs automatically.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPendingReceipt(null);
                  onClose();
                }}
                className="btn-3d-emerald px-5 py-2 rounded-xl text-xs font-semibold text-white mt-2"
              >
                Done
              </button>
            </div>
          ) : mode === 'signup' ? (
            <form onSubmit={handleSignupSubmit} className="flex flex-col gap-4">
              {/* Enrollment Plan Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSignupPlan('free-preview');
                    setErrorMsg(null);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    signupPlan === 'free-preview'
                      ? 'bg-emerald-900 dark:bg-emerald-700 text-white border-emerald-900 dark:border-emerald-400 shadow-sm'
                      : 'bg-white dark:bg-[#0D211B] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-emerald-400/20'
                  }`}
                >
                  <p className="text-xs font-bold">
                    Free Preview Sign Up (No Payment)
                  </p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      signupPlan === 'free-preview'
                        ? 'text-emerald-100'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Watch selected Ustad videos immediately in Student Dashboard
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSignupPlan('paid');
                    setErrorMsg(null);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    signupPlan === 'paid'
                      ? 'bg-amber-600 text-white border-amber-500 shadow-sm'
                      : 'bg-white dark:bg-[#0D211B] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-emerald-400/20'
                  }`}
                >
                  <p className="text-xs font-bold">
                    Full Course Enrollment (৳{courseConfig.priceBdt} / ${courseConfig.priceUsd})
                  </p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      signupPlan === 'paid'
                        ? 'text-amber-50'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Full classroom queue, live Mushaf turns &amp; all course videos
                  </p>
                </button>
              </div>

              {/* Personal Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Ibrahim Al-Khatib"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                  />
                </div>
                <div>
                  <label
                    htmlFor="signup-email"
                    className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Email Address
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                  />
                </div>
              </div>

              {/* Interactive Google Maps Region Selector */}
              <div className="rounded-2xl p-3.5 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    Select Your Region via Google Maps
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Search or tap map to pin
                  </span>
                </div>
                <RegionMapPicker value={region} onChange={setRegion} />
              </div>

              {/* Course Price & Payment Checkout */}
              {signupPlan === 'paid' && courseConfig.requirePaymentToJoin && (
                <div className="rounded-2xl p-4 bg-[#F6F9F7] dark:bg-[#081511] border border-emerald-950/15 dark:border-emerald-400/20 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        Course Payment Required to Enroll
                      </span>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                        {courseConfig.courseTitle} ·{' '}
                        {courseConfig.billingCycle === 'Monthly'
                          ? 'Monthly (30-Day Cycle)'
                          : 'Full Course (One-Time)'}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100">
                        ৳{courseConfig.priceBdt} BDT
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular block">
                        or ${courseConfig.priceUsd} USD
                      </span>
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div
                    className={`grid gap-2 ${
                      enabledMethods.length === 1
                        ? 'grid-cols-1'
                        : 'grid-cols-2 sm:grid-cols-4'
                    }`}
                  >
                    {enabledMethods.map((m) => {
                      const active = activeMethodMeta?.id === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                            active
                              ? `${m.badgeClass} shadow-sm`
                              : 'bg-white dark:bg-[#0D211B] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-emerald-400/20 hover:bg-slate-50 dark:hover:bg-emerald-950/60'
                          }`}
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {activeMethodMeta && (
                    <div className="rounded-xl p-3 bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 flex flex-col gap-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Send{' '}
                          <strong className="font-mono-tabular text-emerald-950 dark:text-emerald-100">
                            {activeMethodMeta.currency === 'BDT'
                              ? `৳${courseConfig.priceBdt} BDT`
                              : `$${courseConfig.priceUsd} USD`}
                          </strong>{' '}
                          to {activeMethodMeta.label}:
                        </span>
                        <span className="font-mono-tabular font-bold text-emerald-900 dark:text-emerald-300 select-all">
                          {activeMethodMeta.wallet}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label
                            htmlFor="pay-sender"
                            className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                          >
                            {activeMethodMeta.id === 'card'
                              ? 'Account Name / Card Last 4'
                              : `Your ${activeMethodMeta.label} Number`}
                          </label>
                          <input
                            id="pay-sender"
                            type="text"
                            required
                            value={senderAccount}
                            onChange={(e) => setSenderAccount(e.target.value)}
                            placeholder={
                              activeMethodMeta.id === 'card'
                                ? 'e.g., Card **** 4242'
                                : '017XXXXXXXX'
                            }
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="pay-trxid"
                            className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1"
                          >
                            Transaction ID (TrxID)
                          </label>
                          <input
                            id="pay-trxid"
                            type="text"
                            required
                            value={transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                            placeholder="e.g., BKH84X92Q1"
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 uppercase font-mono-tabular focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {signupPlan === 'paid' && (
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={joinQueueImmediately}
                    onChange={(e) => setJoinQueueImmediately(e.target.checked)}
                    className="rounded border-slate-300 dark:border-emerald-400/30 text-emerald-700 focus:ring-emerald-600"
                  />
                  <span>Join the live Recitation Serial upon enrollment</span>
                </label>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-3d-emerald w-full py-2.5 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Saving to Cloud...'
                    : signupPlan === 'free-preview'
                    ? 'Sign Up Free & Watch Selected Videos'
                    : courseConfig.requirePaymentToJoin
                    ? 'Submit Payment & Request Enrollment'
                    : 'Create Account & Enter Classroom'}
                </span>
              </button>
            </form>
          ) : (
            <div className="flex flex-col gap-4">
              <button
                type="button"
                disabled={googleBusy}
                onClick={() => void handleGoogleSignIn()}
                className="btn-3d-emerald w-full py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {googleBusy
                    ? 'Connecting Google Account...'
                    : 'Sign In with Google Account'}
                </span>
              </button>

              {studentAccounts.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-emerald-400/15">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Classroom Student Profiles
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {studentAccounts.slice(0, 6).map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          onLoginSuccess(acc);
                          onClose();
                        }}
                        className="btn-3d-tactile px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-emerald-950 dark:text-emerald-100 truncate">
                            {acc.fullName}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {acc.region.label}
                          </p>
                        </div>
                        <span className="text-[10px] font-semibold uppercase text-emerald-700 dark:text-emerald-300 shrink-0">
                          {acc.accessTier === 'free-preview' ? 'Preview' : 'Enrolled'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
