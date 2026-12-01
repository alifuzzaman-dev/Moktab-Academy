import React from 'react';
import {
  BookOpen,
  Clock,
  CreditCard,
  Film,
  GraduationCap,
  Layers,
  Lock,
  Moon,
  Radio,
  ShieldCheck,
  Sun,
  UserCircle2,
  Users,
} from 'lucide-react';
import {
  AuthUserAccount,
  CourseConfig,
  RoleMode,
  WorkspaceView,
} from '../types/classroom';

interface TopBarProps {
  role: RoleMode;
  onRoleChange: (role: RoleMode) => void;
  workspaceView: WorkspaceView;
  onChangeWorkspaceView: (view: WorkspaceView) => void;
  lessonTitle: string;
  sessionSeconds: number;
  onlineCount: number;
  isRecording: boolean;
  recordingSeconds: number;
  publishedVideoCount: number;
  coursesCount: number;
  currentUser: AuthUserAccount | null;
  isAdminAuthenticated: boolean;
  courseConfig: CourseConfig;
  pendingPaymentCount: number;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenAdminPanel: () => void;
  onOpenVideosModal: () => void;
  onOpenCoursesModal: () => void;
  onOpenAuthModal: () => void;
  onOpenEnrollModal: () => void;
}

function formatTimer(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

function formatShortTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const TopBar: React.FC<TopBarProps> = ({
  role,
  onRoleChange,
  workspaceView,
  onChangeWorkspaceView,
  lessonTitle,
  sessionSeconds,
  onlineCount,
  isRecording,
  recordingSeconds,
  publishedVideoCount,
  coursesCount,
  currentUser,
  isAdminAuthenticated,
  courseConfig,
  pendingPaymentCount,
  isDarkMode,
  onToggleDarkMode,
  onOpenAdminPanel,
  onOpenVideosModal,
  onOpenCoursesModal,
  onOpenAuthModal,
  onOpenEnrollModal,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#071611]/88 backdrop-blur-xl border-b border-emerald-950/10 dark:border-emerald-400/15 shadow-[0_4px_24px_-8px_rgba(6,78,59,0.1)] dark:shadow-[0_8px_28px_-8px_rgba(0,0,0,0.65)] transition-colors duration-200">
      <div className="max-w-[1520px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Brand Emblem + Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onChangeWorkspaceView('classroom')}
            className="flex items-center gap-3 text-left"
          >
            <div className="relative w-10 h-10 rounded-xl overflow-hidden shadow-[0_6px_14px_-4px_rgba(6,78,59,0.45)] ring-1 ring-amber-500/40 shrink-0 bg-[#064E3B]">
              <img
                src="/src/assets/images/emblem_lantern_3d_1796056003817.jpg"
                alt="MoktabAcademy 3D Islamic geometric lantern emblem"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-110"
              />
            </div>
            <span className="text-lg font-bold tracking-tight text-emerald-950 dark:text-emerald-50 whitespace-nowrap shrink-0">
              MoktabAcademy
            </span>
          </button>
        </div>

        {/* Zone 2: Live Session Status Bar + Pulsing Red 3D REC Indicator */}
        <div className="hidden md:flex items-center gap-3.5 px-4 py-2 rounded-xl bg-[#F6F9F7] dark:bg-emerald-950/60 border border-emerald-950/10 dark:border-emerald-400/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 whitespace-nowrap shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />
            <span>LIVE</span>
          </div>

          {isRecording && (
            <>
              <span className="text-slate-300 dark:text-emerald-800" aria-hidden="true">|</span>
              <div
                role="status"
                aria-label="Session recording active"
                className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-gradient-to-b from-red-600 to-red-700 text-white shadow-[0_1px_0_rgba(255,255,255,0.35)_inset,0_2px_0_#7F1D1D,0_6px_14px_-2px_rgba(220,38,38,0.55)] border border-red-400/50 whitespace-nowrap shrink-0"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-200 opacity-85" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]" />
                </span>
                <span className="text-[11px] font-bold tracking-wider">REC</span>
                <span className="text-[11px] font-mono-tabular text-red-100">
                  {formatShortTimer(recordingSeconds)}
                </span>
              </div>
            </>
          )}

          <span className="text-slate-300 dark:text-emerald-800" aria-hidden="true">|</span>

          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-950 dark:text-slate-100 truncate">
            <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="truncate">{lessonTitle}</span>
          </div>

          <span className="text-slate-300 dark:text-emerald-800" aria-hidden="true">|</span>

          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 font-mono-tabular whitespace-nowrap shrink-0">
            <Clock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>{formatTimer(sessionSeconds)}</span>
          </div>

          <span className="text-slate-300 dark:text-emerald-800" aria-hidden="true">|</span>

          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 font-mono-tabular whitespace-nowrap shrink-0">
            <Users className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>{onlineCount} Online</span>
          </div>
        </div>

        {/* Zone 3: Dark Mode Toggle + Admin/Videos + Enroll + Account + Role Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Dark Mode Toggle */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-pressed={isDarkMode}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDarkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            className="btn-3d-tactile px-2.5 py-1.5 rounded-xl text-xs font-semibold text-emerald-950 dark:text-amber-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Moon className="w-4 h-4 text-emerald-800 shrink-0" />
            )}
            <span className="hidden xl:inline">{isDarkMode ? 'Light' : 'Dark'}</span>
          </button>

          {role === 'ustad' && isAdminAuthenticated ? (
            <button
              type="button"
              onClick={onOpenAdminPanel}
              className="btn-3d-tactile px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-950 dark:text-emerald-50 flex items-center gap-1.5 whitespace-nowrap shrink-0"
              title="Open Quick Ustad Studio Modal"
            >
              <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="hidden sm:inline">Quick Studio</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenVideosModal}
              className="btn-3d-tactile px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-950 dark:text-emerald-50 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Film className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span className="hidden sm:inline">Lesson Videos</span>
              <span className="font-mono-tabular text-[11px] px-1.5 py-0.2 rounded-md bg-emerald-100 dark:bg-emerald-900/70 text-emerald-900 dark:text-emerald-200">
                {publishedVideoCount}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCoursesModal}
            className="btn-3d-emerald px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0"
            title="Browse all MoktabAcademy courses"
          >
            <Layers className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>All Courses</span>
            <span className="font-mono-tabular text-[10px] px-1.5 py-0.2 rounded bg-white/20 text-amber-200">
              {coursesCount}
            </span>
          </button>

          {workspaceView !== 'admin-dashboard' && (
            <button
              type="button"
              onClick={onOpenEnrollModal}
              className="btn-3d-tactile px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-950 dark:text-emerald-100 flex items-center gap-1.5 whitespace-nowrap shrink-0"
              title={`Active Course Fee: ৳${courseConfig.priceBdt} BDT / $${courseConfig.priceUsd} USD (${courseConfig.billingCycle})`}
            >
              <CreditCard className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="font-mono-tabular">
                {courseConfig.priceBdt > 0 ? `৳${courseConfig.priceBdt}` : 'Free'}
              </span>
              <span className="hidden xl:inline">· Enroll</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAuthModal}
            className="btn-3d-tactile px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-950 dark:text-emerald-50 flex items-center gap-1.5 whitespace-nowrap shrink-0 max-w-[150px]"
            title={
              currentUser
                ? `${currentUser.fullName} · ${currentUser.region.label}`
                : 'Student Sign In or Join with Region Map'
            }
          >
            <UserCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span className="hidden sm:inline truncate">
              {currentUser ? currentUser.fullName.split(' ')[0] : 'Sign In'}
            </span>
          </button>

          <div
            role="group"
            aria-label="Classroom role switcher"
            className="inline-flex items-center p-1 rounded-full bg-emerald-950/[0.06] dark:bg-emerald-950/80 border border-emerald-950/10 dark:border-emerald-400/15 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]"
          >
            <button
              type="button"
              onClick={() => onRoleChange('ustad')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                role === 'ustad'
                  ? 'bg-gradient-to-b from-emerald-800 to-emerald-950 dark:from-emerald-600 dark:to-emerald-800 text-white shadow-[0_3px_8px_-2px_rgba(6,78,59,0.45)]'
                  : 'text-slate-600 dark:text-slate-300 hover:text-emerald-950 dark:hover:text-white'
              }`}
            >
              Ustad
            </button>
            <button
              type="button"
              onClick={() => onRoleChange('student')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                role === 'student'
                  ? 'bg-gradient-to-b from-amber-500 to-amber-600 text-white shadow-[0_3px_8px_-2px_rgba(217,119,6,0.45)]'
                  : 'text-slate-600 dark:text-slate-300 hover:text-emerald-950 dark:hover:text-white'
              }`}
            >
              Student
            </button>
          </div>
        </div>
      </div>

      {/* Sub-navigation bar for Live Classroom / Student Dashboard / Restricted Admin Dashboard */}
      <div className="bg-[#F6F9F7] dark:bg-[#081A14]/90 border-t border-emerald-950/10 dark:border-emerald-400/15 transition-colors duration-200">
        <div className="max-w-[1520px] mx-auto px-4 lg:px-6 py-1.5 flex items-center justify-between gap-3 overflow-x-auto">
          <nav
            aria-label="Workspace Dashboard Switcher"
            className="flex items-center gap-1.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeWorkspaceView('classroom')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                workspaceView === 'classroom'
                  ? 'bg-emerald-900 dark:bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-emerald-900/50 hover:text-emerald-950 dark:hover:text-white'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Live Classroom</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeWorkspaceView('student-dashboard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                workspaceView === 'student-dashboard'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-emerald-900/50 hover:text-emerald-950 dark:hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Student Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeWorkspaceView('admin-dashboard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                workspaceView === 'admin-dashboard'
                  ? 'bg-emerald-950 dark:bg-emerald-800/90 text-amber-200 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-emerald-900/50 hover:text-emerald-950 dark:hover:text-white'
              }`}
            >
              {isAdminAuthenticated ? (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              )}
              <span>Admin Panel</span>
              {isAdminAuthenticated && pendingPaymentCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-amber-500 text-emerald-950 font-mono-tabular text-[10px] font-bold">
                  {pendingPaymentCount}
                </span>
              )}
            </button>
          </nav>

          {/* Compact mobile status strip */}
          <div className="flex md:hidden items-center gap-2 text-xs text-slate-700 dark:text-slate-200 font-mono-tabular shrink-0">
            <span className="font-semibold text-emerald-800 dark:text-emerald-400">● LIVE</span>
            {isRecording && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold">
                REC {formatShortTimer(recordingSeconds)}
              </span>
            )}
            <span>{onlineCount} Online</span>
          </div>

          <div className="hidden md:flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
            <span>
              Admin:{' '}
              <strong
                className={
                  isAdminAuthenticated
                    ? 'text-emerald-800 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }
              >
                {isAdminAuthenticated ? 'Unlocked' : 'Protected'}
              </strong>
            </span>
            <span>|</span>
            <span>
              View: <strong className="text-emerald-900 dark:text-emerald-200 uppercase">{role}</strong>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
