import React, { useState } from 'react';
import { type User } from 'firebase/auth';
import { ArrowLeft, KeyRound, Lock, LogIn, ShieldCheck } from 'lucide-react';
import {
  signInWithGooglePopup,
  signOutFirebaseUser,
} from '../lib/firebase';
import { AdminAuthStatus } from '../types/classroom';

interface AdminAuthGateProps {
  firebaseUser: User | null;
  isFirebaseAdmin: boolean;
  status: AdminAuthStatus;
  onAuthenticated: (token: string) => void;
  onGoogleAdminAuthenticated: () => void;
  onBackToClassroom: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  firebaseUser,
  isFirebaseAdmin,
  status,
  onAuthenticated,
  onGoogleAdminAuthenticated,
  onBackToClassroom,
}) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const isFirstRunClaim = !status.hasConfiguredAdmin && !status.envOverrideActive;

  const handleGoogleAdminSignIn = async () => {
    setErrorMsg(null);
    setGoogleLoading(true);
    try {
      const user = await signInWithGooglePopup();
      if (user) {
        onGoogleAdminAuthenticated();
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google Sign-In was cancelled.';
      setErrorMsg(msg);
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isFirstRunClaim) {
      if (password.trim().length < 6) {
        setErrorMsg('Please choose an admin password of at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    } else if (!password.trim()) {
      setErrorMsg('Please enter the admin password.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isFirstRunClaim ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setErrorMsg(data.error || 'Authentication failed.');
        setSubmitting(false);
        return;
      }
      setPassword('');
      setConfirmPassword('');
      onAuthenticated(data.token);
    } catch {
      setErrorMsg('Could not verify admin credentials with server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto px-4 py-10">
      <div className="surface-3d rounded-3xl overflow-hidden border border-emerald-950/15 dark:border-emerald-400/20 shadow-[0_24px_48px_-14px_rgba(6,78,59,0.22)]">
        <div className="px-6 py-5 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
            {isFirstRunClaim ? (
              <KeyRound className="w-5 h-5 text-amber-300" />
            ) : (
              <Lock className="w-5 h-5 text-amber-300" />
            )}
          </div>
          <div>
            <h1 className="text-base font-bold">
              Restricted Ustad Admin Access
            </h1>
            <p className="text-xs text-emerald-200 mt-0.5">
              Sign in with the authorized Ustad Google account to manage live classes &amp; sync across devices.
            </p>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-5">
          {errorMsg && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/35 text-xs font-medium text-red-800 dark:text-red-200">
              {errorMsg}
            </div>
          )}

          {/* Primary Firebase Google Auth for Cloud Admin Sync */}
          <div className="rounded-2xl p-4 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20 flex flex-col gap-3">
            <div>
              <p className="text-xs font-bold text-emerald-950 dark:text-emerald-100">
                Cloud Database Admin Sign-In (Google Account)
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                Required to persist live Surah/Ayah, queue turns, student approvals, and course updates in Firestore.
              </p>
            </div>

            {firebaseUser && !isFirebaseAdmin && (
              <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-500/35 text-[11px] text-amber-950 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
                <span>
                  Signed in as <strong>{firebaseUser.email}</strong> (not an authorized Admin).
                </span>
                <button
                  type="button"
                  onClick={() => void signOutFirebaseUser()}
                  className="font-bold underline"
                >
                  Sign out
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={googleLoading}
              onClick={() => void handleGoogleAdminSignIn()}
              className="btn-3d-emerald w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {googleLoading
                  ? 'Connecting Google Account...'
                  : 'Sign in with Google (Ustad Admin)'}
              </span>
            </button>
          </div>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-slate-200 dark:border-emerald-400/15" />
            <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Or Local Session Passcode
            </span>
            <div className="flex-grow border-t border-slate-200 dark:border-emerald-400/15" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div>
              <label
                htmlFor="admin-passcode-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {isFirstRunClaim ? 'Create Local Admin Password' : 'Admin Password'}
              </label>
              <input
                id="admin-passcode-input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  isFirstRunClaim
                    ? 'Minimum 6 characters'
                    : 'Enter your administrator password'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
              />
            </div>

            {isFirstRunClaim && (
              <div>
                <label
                  htmlFor="admin-passcode-confirm"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Confirm Admin Password
                </label>
                <input
                  id="admin-passcode-confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter admin password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={onBackToClassroom}
                className="btn-3d-tactile px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Public Classroom</span>
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="btn-3d-tactile px-4 py-2.5 rounded-xl text-xs font-semibold text-emerald-950 dark:text-emerald-100 flex items-center gap-2 disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>
                  {submitting
                    ? 'Verifying...'
                    : isFirstRunClaim
                    ? 'Set Passcode'
                    : 'Unlock Passcode'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
