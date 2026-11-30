import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Film,
  Hand,
  ListOrdered,
  MapPin,
  Mic,
  MicOff,
  Play,
  Sparkles,
  Trophy,
  Video,
} from 'lucide-react';
import {
  AuthUserAccount,
  CompletedRecitation,
  FeedbackNotification,
  PublishedVideo,
  StudentParticipant,
  StudentTilawatGoal,
  UstadProfile,
} from '../types/classroom';
import { DailyTilawatGoals } from './DailyTilawatGoals';

interface StudentDashboardProps {
  ustad: UstadProfile;
  students: StudentParticipant[];
  previewStudentId: string;
  currentUser: AuthUserAccount | null;
  queueIds: string[];
  queueLocked: boolean;
  completedList: CompletedRecitation[];
  goalsMap: Record<string, StudentTilawatGoal>;
  publishedVideos: PublishedVideo[];
  latestFeedback: FeedbackNotification | null;
  activeSurahId: number;
  activeSurahName: string;
  activeAyah: number;
  onChangePreviewStudent: (studentId: string) => void;
  onJoinOrLeaveQueue: (studentId: string) => void;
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
  onOpenAuthModal: () => void;
  onOpenLiveClassroom: () => void;
  onOpenSurahInMushaf: (surahId: number) => void;
  onPreviewVideo: (video: PublishedVideo) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  ustad,
  students,
  previewStudentId,
  currentUser,
  queueIds,
  queueLocked,
  completedList,
  goalsMap,
  publishedVideos,
  latestFeedback,
  activeSurahName,
  activeAyah,
  onChangePreviewStudent,
  onJoinOrLeaveQueue,
  onAdjustGoalCount,
  onLogActiveAyah,
  onChangeDailyTarget,
  onOpenAuthModal,
  onOpenLiveClassroom,
  onOpenSurahInMushaf,
  onPreviewVideo,
}) => {
  const [selectedVideoId, setSelectedVideoId] = useState<string>(
    publishedVideos[0]?.id ?? ''
  );

  const student =
    students.find((s) => s.id === previewStudentId) ?? students[0];

  const serialIndex = queueIds.indexOf(student.id);
  const serialNumber = serialIndex >= 0 ? serialIndex + 1 : null;

  const goal = goalsMap[student.id] ?? {
    studentId: student.id,
    dailyTarget: 10,
    memorizedCount: 0,
    reviewedCount: 0,
    loggedAyahNumbers: [],
  };
  const totalLogged = goal.memorizedCount + goal.reviewedCount;
  const progressPct = Math.min(
    100,
    Math.round((totalLogged / Math.max(1, goal.dailyTarget)) * 100)
  );

  const rank = useMemo(() => {
    const sorted = [...students].sort((a, b) => {
      const ga = goalsMap[a.id];
      const gb = goalsMap[b.id];
      const pa = (ga?.memorizedCount ?? 0) * 2 + (ga?.reviewedCount ?? 0);
      const pb = (gb?.memorizedCount ?? 0) * 2 + (gb?.reviewedCount ?? 0);
      return pb - pa;
    });
    return sorted.findIndex((s) => s.id === student.id) + 1;
  }, [students, goalsMap, student.id]);

  const studentCompletions = useMemo(
    () => completedList.filter((item) => item.studentId === student.id),
    [completedList, student.id]
  );

  const featuredVideo =
    publishedVideos.find((v) => v.id === selectedVideoId) ??
    publishedVideos[0] ??
    null;

  const displayRegion =
    currentUser &&
    (currentUser.id === student.id ||
      currentUser.fullName === student.fullName)
      ? currentUser.region.label
      : student.location;

  return (
    <div className="w-full max-w-[1520px] mx-auto px-3 sm:px-4 lg:px-6 pt-5 pb-6 flex flex-col gap-5">
      {/* 1. Student Dashboard Hero Profile & Quick Actions */}
      <section className="surface-3d rounded-2xl p-5 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-950 text-white border border-amber-400/25 shadow-[0_18px_36px_-14px_rgba(6,78,59,0.5)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl overflow-hidden ring-2 ring-amber-400/60 shadow-lg shrink-0 bg-emerald-900">
              {student.avatarUrl ? (
                <img
                  src={student.avatarUrl}
                  alt={student.fullName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xl font-bold text-amber-200">
                  {student.name.charAt(0)}
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-[11px] font-bold uppercase tracking-wider text-amber-200">
                  Student Dashboard
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-emerald-200">
                  <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{displayRegion}</span>
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight mt-1 truncate">
                Assalamu Alaikum, {student.fullName}
              </h1>
              <p className="text-xs text-emerald-100/90 mt-0.5">
                Current Circle: <strong>{activeSurahName}</strong> · Target Assignment: Ayah{' '}
                {student.targetAyahStart}–{student.targetAyahEnd}
              </p>
            </div>
          </div>

          {/* Student Switcher & Primary Navigation Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <select
              aria-label="Select student dashboard profile"
              value={student.id}
              onChange={(e) => onChangePreviewStudent(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-amber-400/50"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id} className="text-slate-900">
                  Student: {s.fullName}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onOpenAuthModal}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-amber-300" />
              <span>Change Region</span>
            </button>

            <button
              type="button"
              onClick={onOpenLiveClassroom}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 text-xs font-bold flex items-center gap-1.5 shadow-md transition-colors"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Enter Live Classroom</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. Student Key Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Serial Turn Status */}
        <div className="surface-3d rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Live Queue Serial</span>
            <ListOrdered className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100">
              {serialNumber ? `#${serialNumber}` : 'Not Queued'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {serialNumber === 1
                ? 'Your turn — Reciting Now'
                : serialNumber === 2
                ? 'Up Next — Get ready!'
                : serialNumber
                ? `Est. wait ~${(serialNumber - 1) * 3} min`
                : 'Raise hand to join Tilawat'}
            </p>
          </div>
          <button
            type="button"
            disabled={queueLocked && serialNumber === null}
            onClick={() => onJoinOrLeaveQueue(student.id)}
            className="btn-3d-tactile mt-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-emerald-950 dark:text-emerald-100 flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Hand className="w-3 h-3" />
            <span>
              {serialNumber !== null
                ? 'Leave Queue'
                : queueLocked
                ? 'Queue Locked'
                : 'Join Queue'}
            </span>
          </button>
        </div>

        {/* Daily Progress */}
        <div className="surface-3d rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Today&rsquo;s Progress</span>
            <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100">
              {totalLogged} / {goal.dailyTarget}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {goal.memorizedCount} Memorized · {goal.reviewedCount} Reviewed
            </p>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-emerald-950 overflow-hidden">
            <div
              className="h-full bg-emerald-700 dark:bg-emerald-400 rounded-full transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Class Leaderboard Rank */}
        <div className="surface-3d rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Class Standing</span>
            <Trophy className="w-4 h-4 text-amber-500 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100">
              Rank #{rank}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {goal.memorizedCount * 2 + goal.reviewedCount} Tilawat points today
            </p>
          </div>
          <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
            Out of {students.length} students
          </span>
        </div>

        {/* Audio & Recitation Completions */}
        <div className="surface-3d rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Mic &amp; Completions</span>
            {student.isMuted ? (
              <MicOff className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            ) : (
              <Mic className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            )}
          </div>
          <div>
            <p className="text-xl font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100">
              {studentCompletions.length} Turns
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Mic is {student.isMuted ? 'Muted (Wait for turn)' : 'Live in Classroom'}
            </p>
          </div>
          <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
            {publishedVideos.length} Lesson Videos Available
          </span>
        </div>
      </section>

      {/* 3. Main Dashboard 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left (7 cols): Ustad Featured Lesson Video, Homework & Feedback */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Ustad Video Lesson Stage */}
          <section className="surface-3d rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-400/50 shrink-0">
                  <img
                    src={ustad.avatarUrl}
                    alt={ustad.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[center_58%]"
                  />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                    Ustad&rsquo;s Assigned Tilawat Video Lesson
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {ustad.name} · Watch &amp; practice before your turn
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenSurahInMushaf(108)}
                className="btn-3d-emerald px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Practice Surah Al-Kawthar in Mushaf</span>
              </button>
            </div>

            {featuredVideo ? (
              <div className="flex flex-col gap-3">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-emerald-950/15 dark:border-emerald-400/20 shadow-md">
                  <video
                    key={featuredVideo.videoUrl ?? ustad.videoUrl}
                    src={featuredVideo.videoUrl ?? ustad.videoUrl}
                    poster={ustad.avatarUrl}
                    controls
                    playsInline
                    className="w-full h-full object-contain bg-slate-950"
                  />
                </div>

                <div className="rounded-xl p-3.5 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                      {featuredVideo.title}
                    </p>
                    <span className="text-[11px] font-mono-tabular font-semibold text-amber-800 dark:text-amber-300">
                      {featuredVideo.surahName} · {featuredVideo.ayahRange}
                    </span>
                  </div>
                  {featuredVideo.notes && (
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {featuredVideo.notes}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                No lesson videos published yet.
              </p>
            )}

            {/* Playlist Picker */}
            {publishedVideos.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Published Lesson Library ({publishedVideos.length})</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {publishedVideos.map((vid) => {
                    const isSelected = featuredVideo?.id === vid.id;
                    return (
                      <div
                        key={vid.id}
                        className={`rounded-xl p-3 border transition-all flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-400/50 shadow-xs'
                            : 'bg-white dark:bg-[#091813]/90 border-slate-200 dark:border-emerald-400/15 hover:bg-slate-50 dark:hover:bg-emerald-950/40'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedVideoId(vid.id)}
                          className="min-w-0 text-left flex-1"
                        >
                          <p className="text-xs font-bold text-emerald-950 dark:text-emerald-100 truncate">
                            {vid.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {vid.surahName} · {vid.ayahRange} · {vid.duration}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => onPreviewVideo(vid)}
                          className="w-8 h-8 rounded-lg bg-emerald-900 dark:bg-emerald-800 text-amber-300 flex items-center justify-center shrink-0 hover:bg-emerald-800 dark:hover:bg-emerald-700"
                          title="Open in Theater Modal"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Latest Ustad Tajweed Feedback & Completed History */}
          <section className="surface-3d rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Tajweed Feedback &amp; Completed Recitations</span>
              </h2>
              <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                {completedList.length} Session Logs
              </span>
            </div>

            {latestFeedback && (
              <div className="rounded-xl p-3.5 bg-emerald-950 dark:bg-emerald-950/90 border border-emerald-400/20 text-white flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-amber-300">
                    Latest Live Stamp ({latestFeedback.recipientName} · Ayah{' '}
                    {latestFeedback.ayahNumber})
                  </p>
                  <p className="text-sm font-bold mt-0.5">
                    {latestFeedback.stamp.label}
                  </p>
                  <p className="text-xs text-emerald-100 mt-0.5">
                    {latestFeedback.stamp.guidance}
                  </p>
                </div>
              </div>
            )}

            {completedList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-emerald-400/20 p-4 text-xs text-slate-500 dark:text-slate-400 text-center">
                No completed turns recorded in this session yet. Join the queue or recite in Live Classroom to log feedback.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {completedList.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl p-3 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-400/20 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <span>{entry.studentName}</span>
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                        {entry.surahName} · {entry.ayahRange}
                        {entry.stamps.length > 0
                          ? ` · Stamps: ${entry.stamps.map((s) => s.shortLabel).join(', ')}`
                          : ''}
                      </p>
                    </div>
                    <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400 shrink-0">
                      {entry.completedAt}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right (5 cols): Student Daily Tilawat Goals & Leaderboard */}
        <div className="lg:col-span-5">
          <DailyTilawatGoals
            role="student"
            students={students}
            goalsMap={goalsMap}
            activeStudentId={student.id}
            activeAyah={activeAyah}
            surahName={activeSurahName}
            onAdjustGoalCount={onAdjustGoalCount}
            onLogActiveAyah={onLogActiveAyah}
            onChangeDailyTarget={onChangeDailyTarget}
          />
        </div>
      </div>
    </div>
  );
};
