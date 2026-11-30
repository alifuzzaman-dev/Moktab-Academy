import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Hand,
  Mic,
  MicOff,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import {
  CompletedRecitation,
  RoleMode,
  StudentParticipant,
  StudentTilawatGoal,
} from '../types/classroom';
import { DailyTilawatGoals } from './DailyTilawatGoals';
import { AudioWaveform3D } from './VisualPrimitives';

interface RecitationQueueProps {
  role: RoleMode;
  allStudents: StudentParticipant[];
  queueIds: string[];
  completedList: CompletedRecitation[];
  activeAyah: number;
  surahName: string;
  previewStudentId: string;
  queueLocked?: boolean;
  goalsMap: Record<string, StudentTilawatGoal>;
  mobileSectionFilter?: 'all' | 'queue' | 'goals';
  onChangePreviewStudent: (studentId: string) => void;
  onJoinOrLeaveQueue: (studentId: string) => void;
  onMoveQueueItem: (studentId: string, direction: 'up' | 'down') => void;
  onSkipQueueItem: (studentId: string) => void;
  onToggleStudentMute: (studentId: string) => void;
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

export const RecitationQueue: React.FC<RecitationQueueProps> = ({
  role,
  allStudents,
  queueIds,
  completedList,
  activeAyah,
  surahName,
  previewStudentId,
  queueLocked = false,
  goalsMap,
  mobileSectionFilter = 'all',
  onChangePreviewStudent,
  onJoinOrLeaveQueue,
  onMoveQueueItem,
  onSkipQueueItem,
  onToggleStudentMute,
  onAdjustGoalCount,
  onLogActiveAyah,
  onChangeDailyTarget,
}) => {
  const [completedOpen, setCompletedOpen] = useState(false);

  const queuedStudents = queueIds
    .map((id) => allStudents.find((s) => s.id === id))
    .filter((s): s is StudentParticipant => Boolean(s));

  const previewStudent =
    allStudents.find((s) => s.id === previewStudentId) ?? allStudents[1];
  const previewSerialIndex = queueIds.indexOf(previewStudent.id);
  const previewSerialNumber = previewSerialIndex >= 0 ? previewSerialIndex + 1 : null;

  const showQueue = mobileSectionFilter === 'all' || mobileSectionFilter === 'queue';
  const showGoals = mobileSectionFilter === 'all' || mobileSectionFilter === 'goals';

  return (
    <aside className="flex flex-col gap-4" aria-label="Live Recitation Serial and Student Panel">
      {/* 1. Student Personal Alert Card (Visible in Student View) */}
      {role === 'student' && showQueue && (
        <section
          className={`rounded-2xl p-4 transition-all duration-200 border ${
            previewSerialNumber === 1
              ? 'surface-3d-emerald text-white border-emerald-300/40'
              : previewSerialNumber === 2
              ? 'bg-gradient-to-br from-amber-50 via-amber-100/80 to-white dark:from-amber-950/55 dark:via-[#18241A] dark:to-[#0C1D17] border-amber-400 dark:border-amber-500/50 shadow-[0_0_0_2px_rgba(245,158,11,0.25),0_14px_28px_-8px_rgba(217,119,6,0.3)]'
              : 'surface-3d border-slate-200 dark:border-emerald-400/15'
          }`}
        >
          {/* Student Perspective Switcher */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span
              className={`text-[11px] font-semibold uppercase tracking-wider ${
                previewSerialNumber === 1
                  ? 'text-emerald-200'
                  : previewSerialNumber === 2
                  ? 'text-amber-900 dark:text-amber-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Student Turn Status
            </span>
            <select
              aria-label="Preview student perspective"
              value={previewStudent.id}
              onChange={(e) => onChangePreviewStudent(e.target.value)}
              className={`text-[11px] font-semibold rounded-lg px-2 py-1 border focus:outline-none ${
                previewSerialNumber === 1
                  ? 'bg-emerald-900/70 border-emerald-400/40 text-white'
                  : 'bg-white dark:bg-[#081511] border-slate-200 dark:border-emerald-400/20 text-slate-700 dark:text-slate-200'
              }`}
            >
              {allStudents.map((s) => (
                <option key={s.id} value={s.id} className="text-slate-900 dark:text-slate-100 dark:bg-[#081511]">
                  As {s.name}
                </option>
              ))}
            </select>
          </div>

          {previewSerialNumber === 1 ? (
            <div>
              <p className="text-base font-bold text-white">
                Your Serial: #1 — RECITING NOW
              </p>
              <p className="text-xs text-emerald-100 mt-1">
                Your microphone is live for Ayah {activeAyah}. Recite with calm Tajweed poise.
              </p>
            </div>
          ) : previewSerialNumber === 2 ? (
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <p className="text-sm font-bold text-amber-950 dark:text-amber-200">
                  Your Serial: #2 — UP NEXT!
                </p>
              </div>
              <p className="text-xs font-medium text-amber-900 dark:text-amber-100/85 mt-1">
                Get Ready for Ayah {previewStudent.targetAyahStart} · Preparing after current reciter.
              </p>
            </div>
          ) : previewSerialNumber !== null ? (
            <div>
              <p className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                Your Serial: #{previewSerialNumber} — In Queue
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-mono-tabular">
                Est. wait: ~{(previewSerialNumber - 1) * 3} min · Prepared for Ayah {previewStudent.targetAyahStart}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Not in Recitation Serial
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Raise your hand below to enter the recitation queue.
              </p>
            </div>
          )}

          <button
            type="button"
            disabled={queueLocked && previewSerialNumber === null}
            onClick={() => onJoinOrLeaveQueue(previewStudent.id)}
            className={`mt-3.5 w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed ${
              previewSerialNumber !== null
                ? previewSerialNumber === 1
                  ? 'bg-white/15 hover:bg-white/25 text-white border border-white/25'
                  : 'btn-3d-tactile text-slate-800 dark:text-slate-100'
                : 'btn-3d-emerald text-white'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
            <span>
              {previewSerialNumber !== null
                ? 'Leave Serial / Lower Hand'
                : queueLocked
                ? 'Queue Locked by Ustad'
                : 'Join Serial / Raise Hand'}
            </span>
          </button>
        </section>
      )}

      {/* 2. Live Recitation Queue List */}
      {showQueue && (
      <section className="surface-3d rounded-2xl p-3.5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100">Recitation Serial</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {queuedStudents.length} {queuedStudents.length === 1 ? 'student' : 'students'} in queue
            </p>
          </div>
          <span className="text-xs font-mono-tabular font-semibold text-emerald-800 dark:text-emerald-300">
            Active #{queuedStudents.length > 0 ? 1 : 0}
          </span>
        </div>

        {queuedStudents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-emerald-400/20 bg-slate-50/70 dark:bg-[#081511]/80 p-6 text-center">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Queue Completed</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Students can click &ldquo;Join Serial&rdquo; to begin the next Tilawat round.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {queuedStudents.map((student, idx) => {
              const serialNum = idx + 1;
              const isReciting = serialNum === 1;
              const isUpNext = serialNum === 2;
              const estWaitMins = (serialNum - 1) * 3;
              const isPreviewSelf = role === 'student' && student.id === previewStudent.id;

              return (
                <div
                  key={student.id}
                  className={`rounded-xl p-3 transition-all duration-150 border ${
                    isReciting
                      ? 'surface-3d-emerald text-white border-emerald-400/50'
                      : isUpNext
                      ? 'bg-gradient-to-r from-amber-50 via-amber-50/70 to-white dark:from-amber-950/50 dark:via-[#182219] dark:to-[#0C1D17] border-amber-400/70 dark:border-amber-500/45 shadow-[0_6px_16px_-6px_rgba(217,119,6,0.22)]'
                      : 'bg-white dark:bg-[#091813]/90 border-slate-200/90 dark:border-emerald-400/15 shadow-xs hover:border-emerald-900/20 dark:hover:border-emerald-400/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* Serial Number Badge */}
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono-tabular shrink-0 ${
                          isReciting
                            ? 'bg-white/20 text-white border border-white/30'
                            : isUpNext
                            ? 'bg-amber-500 text-white shadow-xs'
                            : 'bg-slate-100 dark:bg-emerald-950/70 text-slate-700 dark:text-emerald-200 border border-slate-200 dark:border-emerald-400/20'
                        }`}
                      >
                        #{serialNum}
                      </span>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-sm font-semibold truncate ${
                              isReciting ? 'text-white' : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {student.name}
                            {isPreviewSelf ? ' (You)' : ''}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] truncate ${
                            isReciting
                              ? 'text-emerald-100 font-medium'
                              : isUpNext
                              ? 'text-amber-800 dark:text-amber-300 font-semibold'
                              : 'text-slate-500 dark:text-slate-400 font-mono-tabular'
                          }`}
                        >
                          {isReciting
                            ? `Reciting Now · Ayah ${activeAyah}`
                            : isUpNext
                            ? `Up Next (Prepare) · Ayah ${student.targetAyahStart}`
                            : `Waiting · ~${estWaitMins}m · Ayah ${student.targetAyahStart}`}
                        </p>
                      </div>
                    </div>

                    {/* Right Side Status / Wave */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isReciting ? (
                        <div className="flex items-center gap-2">
                          <AudioWaveform3D active={!student.isMuted} variant="light" size="sm" />
                          {role === 'ustad' && (
                            <button
                              type="button"
                              onClick={() => onToggleStudentMute(student.id)}
                              className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors"
                              title={student.isMuted ? 'Unmute student' : 'Mute student'}
                            >
                              {student.isMuted ? (
                                <MicOff className="w-3.5 h-3.5" />
                              ) : (
                                <Mic className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      ) : isUpNext ? (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/15 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-400/40 text-[10px] font-bold uppercase tracking-wide whitespace-nowrap">
                          Prepare
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono-tabular text-slate-400 dark:text-slate-500">
                          ~{estWaitMins}m
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Ustad Queue Reorder / Mute / Skip Controls */}
                  {role === 'ustad' && (
                    <div
                      className={`mt-2.5 pt-2 border-t flex items-center justify-between gap-1 ${
                        isReciting ? 'border-white/15' : 'border-slate-100 dark:border-emerald-400/10'
                      }`}
                    >
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onMoveQueueItem(student.id, 'up')}
                          disabled={idx === 0}
                          className={`p-1 rounded-md transition-colors disabled:opacity-30 ${
                            isReciting
                              ? 'hover:bg-white/15 text-white'
                              : 'hover:bg-slate-100 dark:hover:bg-emerald-950/70 text-slate-600 dark:text-slate-300'
                          }`}
                          title="Move up in serial"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveQueueItem(student.id, 'down')}
                          disabled={idx === queuedStudents.length - 1}
                          className={`p-1 rounded-md transition-colors disabled:opacity-30 ${
                            isReciting
                              ? 'hover:bg-white/15 text-white'
                              : 'hover:bg-slate-100 dark:hover:bg-emerald-950/70 text-slate-600 dark:text-slate-300'
                          }`}
                          title="Move down in serial"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                        {!isReciting && (
                          <button
                            type="button"
                            onClick={() => onToggleStudentMute(student.id)}
                            className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-emerald-950/70 text-slate-600 dark:text-slate-300 transition-colors"
                            title={student.isMuted ? 'Unmute student' : 'Mute student'}
                          >
                            {student.isMuted ? (
                              <MicOff className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                            ) : (
                              <Mic className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                            )}
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSkipQueueItem(student.id)}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                          isReciting
                            ? 'bg-white/15 hover:bg-white/25 text-white'
                            : 'hover:bg-slate-100 dark:hover:bg-emerald-950/70 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <SkipForward className="w-3 h-3" />
                        <span>Skip</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
      )}

      {/* 3. Daily Tilawat Goals & Class Leaderboard Widget */}
      {showGoals && (
        <DailyTilawatGoals
          role={role}
          students={allStudents}
          goalsMap={goalsMap}
          activeStudentId={previewStudent.id}
          activeAyah={activeAyah}
          surahName={surahName}
          onAdjustGoalCount={onAdjustGoalCount}
          onLogActiveAyah={onLogActiveAyah}
          onChangeDailyTarget={onChangeDailyTarget}
        />
      )}

      {/* 4. Collapsible Completed Recitations Drawer */}
      {showQueue && (
      <section className="surface-3d rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setCompletedOpen((prev) => !prev)}
          aria-expanded={completedOpen}
          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-emerald-950/[0.03] dark:hover:bg-emerald-400/[0.05] transition-colors"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span className="text-xs font-bold text-emerald-950 dark:text-emerald-100">
              Completed Recitations
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-slate-400">
              {completedList.length}
            </span>
            {completedOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            )}
          </div>
        </button>

        {completedOpen && (
          <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 dark:border-emerald-400/15 flex flex-col gap-2 max-h-60 overflow-y-auto thin-scrollbar">
            {completedList.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
                No completed recitations yet. Click &ldquo;Next Serial&rdquo; when a student finishes.
              </p>
            ) : (
              completedList.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-400/20"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-950 dark:text-emerald-100">{item.studentName}</span>
                    <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                      {item.completedAt}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    {item.surahName} · {item.ayahRange}
                  </p>
                  {item.stamps.length > 0 && (
                    <p className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300 mt-1">
                      Feedback: {item.stamps.map((s) => s.shortLabel).join(', ')}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </section>
      )}
    </aside>
  );
};
