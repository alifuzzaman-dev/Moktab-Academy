import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { AdminAuthStatus } from '../types/classroom';

interface AdminAuthGateProps {
  status: AdminAuthStatus;
  onAuthenticated: (token: string) => void;
  onBackToClassroom: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  status,
  onAuthenticated,
  onBackToClassroom,
}) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isFirstRunClaim = !status.hasConfiguredAdmin && !status.envOverrideActive;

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
              {isFirstRunClaim
                ? 'Initial Ustad Admin Setup'
                : 'Restricted Ustad Admin Access'}
            </h1>
            <p className="text-xs text-emerald-200 mt-0.5">
              {isFirstRunClaim
                ? 'Claim administrator access by setting a server-verified password.'
                : 'Only the Ustad or authorized administrator can unlock this panel.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          {errorMsg && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/35 text-xs font-medium text-red-800 dark:text-red-200">
              {errorMsg}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-passcode-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              {isFirstRunClaim ? 'Create Admin Password' : 'Admin Password'}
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
              className="btn-3d-emerald px-5 py-2.5 rounded-xl text-xs font-semibold text-white flex items-center gap-2 disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Verifying...'
                  : isFirstRunClaim
                  ? 'Set Password & Unlock'
                  : 'Unlock Admin Dashboard'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
