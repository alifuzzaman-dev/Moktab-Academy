import React from 'react';
import {
  Award,
  BookMarked,
  Check,
  Flame,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  RoleMode,
  StudentParticipant,
  StudentTilawatGoal,
} from '../types/classroom';

interface DailyTilawatGoalsProps {
  role: RoleMode;
  students: StudentParticipant[];
  goalsMap: Record<string, StudentTilawatGoal>;
  activeStudentId: string;
  activeAyah: number;
  surahName: string;
  onAdjustGoalCount: (
    studentId: string,
    field: 'memorizedCount' | 'reviewedCount',
    delta: number
  ) => void;
  onLogActiveAyah: (
    studentId: string,
    mode: 'memorized' | 'reviewed',
    ayahNum: number
  ) => void;
  onChangeDailyTarget: (studentId: string, target: number) => void;
}

export const DailyTilawatGoals: React.FC<DailyTilawatGoalsProps> = ({
  role,
  students,
  goalsMap,
  activeStudentId,
  activeAyah,
  surahName,
  onAdjustGoalCount,
  onLogActiveAyah,
  onChangeDailyTarget,
}) => {
  const targetStudent =
    students.find((s) => s.id === activeStudentId) ?? students[0];
  const currentGoal: StudentTilawatGoal = goalsMap[targetStudent.id] ?? {
    studentId: targetStudent.id,
    dailyTarget: 10,
    memorizedCount: 0,
    reviewedCount: 0,
    loggedAyahNumbers: [],
  };

  const totalCompleted =
    currentGoal.memorizedCount + currentGoal.reviewedCount;
  const progressPct = Math.min(
    100,
    Math.round((totalCompleted / Math.max(1, currentGoal.dailyTarget)) * 100)
  );
  const goalReached = totalCompleted >= currentGoal.dailyTarget;
  const isActiveAyahLogged = currentGoal.loggedAyahNumbers.includes(activeAyah);

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Daily Tilawat Goals Widget */}
      <section
        aria-label="Daily Tilawat Goals"
        className="surface-3d rounded-2xl p-4 border border-emerald-950/10 dark:border-emerald-400/15 flex flex-col gap-3.5"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 truncate">
                Daily Tilawat Goals
              </h2>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {role === 'student'
                ? `${targetStudent.name}'s session tracker`
                : `Tracking ${targetStudent.name} · ${surahName}`}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <label htmlFor="goal-target-select" className="sr-only">
              Daily Verse Target
            </label>
            <select
              id="goal-target-select"
              value={currentGoal.dailyTarget}
              onChange={(e) =>
                onChangeDailyTarget(targetStudent.id, Number(e.target.value))
              }
              className="px-2 py-1 rounded-lg bg-slate-50 dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-[11px] font-semibold font-mono-tabular text-emerald-950 dark:text-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            >
              {[5, 10, 15, 20].map((target) => (
                <option key={target} value={target} className="dark:bg-[#081511] dark:text-slate-100">
                  Goal: {target}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="rounded-xl p-3 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/10 dark:border-amber-400/20">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              {goalReached ? (
                <>
                  <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span className="text-emerald-800 dark:text-emerald-300">Daily Goal Reached</span>
                </>
              ) : (
                <>
                  <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Session Progress</span>
                </>
              )}
            </span>
            <span className="font-mono-tabular font-bold text-emerald-950 dark:text-emerald-100">
              {totalCompleted} / {currentGoal.dailyTarget} Verses ({progressPct}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-amber-900/10 dark:bg-emerald-950 overflow-hidden shadow-inner">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                goalReached
                  ? 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-amber-500'
                  : 'bg-gradient-to-r from-emerald-800 to-emerald-500 dark:from-emerald-500 dark:to-emerald-300'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Dual Trackers: Memorized (Hifz) & Reviewed (Muraja'ah) */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Memorized Counter */}
          <div className="rounded-xl p-2.5 bg-emerald-50/70 dark:bg-emerald-950/45 border border-emerald-200/80 dark:border-emerald-400/20 flex flex-col justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold text-emerald-900 dark:text-emerald-300 block">
                Memorized
              </span>
              <span className="text-xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-50">
                {currentGoal.memorizedCount}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onAdjustGoalCount(targetStudent.id, 'memorizedCount', -1)
                }
                disabled={currentGoal.memorizedCount <= 0}
                className="flex-1 min-h-[36px] sm:min-h-[32px] rounded-lg bg-white dark:bg-[#0A1C16] border border-emerald-200 dark:border-emerald-400/25 text-emerald-900 dark:text-emerald-200 flex items-center justify-center hover:bg-emerald-100 dark:hover:bg-emerald-900/50 disabled:opacity-40 transition-colors"
                aria-label="Decrease verses memorized"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onAdjustGoalCount(targetStudent.id, 'memorizedCount', 1)
                }
                className="flex-1 min-h-[36px] sm:min-h-[32px] rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white flex items-center justify-center shadow-xs transition-colors"
                aria-label="Increase verses memorized"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Reviewed Counter */}
          <div className="rounded-xl p-2.5 bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200/80 dark:border-amber-400/25 flex flex-col justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold text-amber-950 dark:text-amber-300 block">
                Reviewed
              </span>
              <span className="text-xl font-bold font-mono-tabular text-amber-950 dark:text-amber-50">
                {currentGoal.reviewedCount}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onAdjustGoalCount(targetStudent.id, 'reviewedCount', -1)
                }
                disabled={currentGoal.reviewedCount <= 0}
                className="flex-1 min-h-[36px] sm:min-h-[32px] rounded-lg bg-white dark:bg-[#171B13] border border-amber-200 dark:border-amber-400/25 text-amber-950 dark:text-amber-200 flex items-center justify-center hover:bg-amber-100 dark:hover:bg-amber-900/40 disabled:opacity-40 transition-colors"
                aria-label="Decrease verses reviewed"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onAdjustGoalCount(targetStudent.id, 'reviewedCount', 1)
                }
                className="flex-1 min-h-[36px] sm:min-h-[32px] rounded-lg bg-amber-600 hover:bg-amber-700 text-white flex items-center justify-center shadow-xs transition-colors"
                aria-label="Increase verses reviewed"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* One-Tap Quick Log Active Mushaf Ayah (Mobile & Desktop Friendly) */}
        <div className="flex flex-col gap-1.5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                onLogActiveAyah(targetStudent.id, 'memorized', activeAyah)
              }
              className="btn-3d-tactile min-h-[40px] px-2.5 py-2 rounded-xl text-[11px] font-semibold text-emerald-950 dark:text-emerald-100 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              {isActiveAyahLogged ? (
                <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              ) : (
                <Plus className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              )}
              <span>Memorized Ayah {activeAyah}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onLogActiveAyah(targetStudent.id, 'reviewed', activeAyah)
              }
              className="btn-3d-tactile min-h-[40px] px-2.5 py-2 rounded-xl text-[11px] font-semibold text-amber-950 dark:text-amber-200 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
              <span>Reviewed Ayah {activeAyah}</span>
            </button>
          </div>
          {currentGoal.loggedAyahNumbers.length > 0 && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular truncate">
              Logged Ayahs: {currentGoal.loggedAyahNumbers.slice(-8).join(', ')}
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
