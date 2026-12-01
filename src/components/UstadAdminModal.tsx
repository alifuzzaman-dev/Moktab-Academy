import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Film,
  Lock,
  Megaphone,
  Mic,
  MicOff,
  Play,
  Plus,
  ShieldCheck,
  Trash2,
  Unlock,
  Upload,
  Users,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import { SURAH_CATALOG } from '../data/quranData';
import {
  ClassroomSettings,
  PublishedVideo,
  StudentParticipant,
} from '../types/classroom';
import { getVideoAudienceLabel } from '../utils/videoAccess';

interface UstadAdminModalProps {
  open: boolean;
  onClose: () => void;
  videos: PublishedVideo[];
  students: StudentParticipant[];
  queueIds: string[];
  settings: ClassroomSettings;
  isRecording: boolean;
  maxAyahCount?: number;
  onPublishVideo: (video: Omit<PublishedVideo, 'id' | 'publishedAt'>) => void;
  onToggleVideoStatus: (videoId: string) => void;
  onDeleteVideo: (videoId: string) => void;
  onPreviewVideo: (video: PublishedVideo) => void;
  onUpdateSettings: (partial: Partial<ClassroomSettings>) => void;
  onToggleStudentMic: (studentId: string) => void;
  onToggleStudentCam: (studentId: string) => void;
  onPromoteStudent: (studentId: string) => void;
  onToggleStudentInQueue: (studentId: string) => void;
  onUpdateStudentAyahRange: (studentId: string, start: number, end: number) => void;
  onMuteAllStudents: () => void;
}

export const UstadAdminModal: React.FC<UstadAdminModalProps> = ({
  open,
  onClose,
  videos,
  students,
  queueIds,
  settings,
  isRecording,
  maxAyahCount = 286,
  onPublishVideo,
  onToggleVideoStatus,
  onDeleteVideo,
  onPreviewVideo,
  onUpdateSettings,
  onToggleStudentMic,
  onToggleStudentCam,
  onPromoteStudent,
  onToggleStudentInQueue,
  onUpdateStudentAyahRange,
  onMuteAllStudents,
}) => {
  const [activeTab, setActiveTab] = useState<'videos' | 'controls'>('videos');
  const [title, setTitle] = useState('Surah Al-Mulk — Tajweed & Madd Workshop');
  const [surahName, setSurahName] = useState(
    SURAH_CATALOG[66]?.name ?? SURAH_CATALOG[0].name
  );
  const [ayahRange, setAyahRange] = useState('Verses 1–5');
  const [notes, setNotes] = useState(
    'Focus on Ghunnah Mushaddadah in Ayah 4 and Madd Muttasil (4–5 counts) in Ayah 5.'
  );
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | undefined>(undefined);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [audienceType, setAudienceType] = useState<
    'all' | 'paid-only' | 'selected-students' | 'free-preview'
  >('all');
  const [targetStudentIds, setTargetStudentIds] = useState<string[]>([]);
  const [allowFreePreview, setAllowFreePreview] = useState<boolean>(true);
  const [announcementDraft, setAnnouncementDraft] = useState(settings.announcement);
  const [publishNotice, setPublishNotice] = useState<string | null>(null);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setUploadedFileUrl(objectUrl);
    setUploadedFileName(file.name);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, ''));
    }
  };

  const toggleTargetStudent = (studentId: string) => {
    setTargetStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSubmitVideo = (status: 'published' | 'draft') => {
    if (!title.trim()) return;
    if (audienceType === 'selected-students' && targetStudentIds.length === 0) {
      setPublishNotice('Select at least 1 student when targeting specific students.');
      setTimeout(() => setPublishNotice(null), 3000);
      return;
    }
    onPublishVideo({
      title: title.trim(),
      surahName,
      ayahRange: ayahRange.trim() || 'Full Lesson',
      duration: uploadedFileName ? 'Video File' : '12:40',
      status,
      sourceType: uploadedFileUrl ? 'upload' : 'recording',
      videoUrl: uploadedFileUrl,
      notes: notes.trim(),
      audienceType,
      targetStudentIds:
        audienceType === 'selected-students' ? targetStudentIds : undefined,
      allowFreePreview:
        audienceType === 'free-preview'
          ? true
          : audienceType === 'paid-only'
          ? false
          : allowFreePreview,
    });
    setUploadedFileUrl(undefined);
    setUploadedFileName('');
    setPublishNotice(
      status === 'published'
        ? 'Video published to the Student Lesson Library.'
        : 'Video saved as draft.'
    );
    setTimeout(() => setPublishNotice(null), 3000);
  };

  const handleSaveAnnouncement = () => {
    onUpdateSettings({ announcement: announcementDraft.trim() });
    setPublishNotice('Classroom announcement updated.');
    setTimeout(() => setPublishNotice(null), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ustad-admin-title"
    >
      <div className="surface-3d w-full max-w-4xl rounded-2xl overflow-hidden dark:border-emerald-400/20 flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 id="ustad-admin-title" className="text-base font-bold">
                Ustad Admin &amp; Video Publishing Studio
              </h2>
              <p className="text-xs text-emerald-200">
                Publish Tilawat recordings, manage student permissions, and broadcast notices
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isRecording && (
              <span className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                Recording Live
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white transition-colors"
              aria-label="Close Admin Panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-3 pb-0 bg-[#F6F9F7] dark:bg-[#081511] border-b border-slate-200 dark:border-emerald-400/15 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('videos')}
              className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'videos'
                  ? 'border-emerald-800 dark:border-emerald-400 text-emerald-950 dark:text-emerald-100'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Film className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Publish Video &amp; Recordings ({videos.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('controls')}
              className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'controls'
                  ? 'border-emerald-800 dark:border-emerald-400 text-emerald-950 dark:text-emerald-100'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>Ostad Classroom Controls ({students.length} Students)</span>
            </button>
          </div>

          {publishNotice && (
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 pb-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {publishNotice}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto thin-scrollbar flex-1 flex flex-col gap-5">
          {activeTab === 'videos' ? (
            <>
              {/* Publish New Video Form */}
              <div className="rounded-2xl p-4 sm:p-5 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                    <Plus className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    Publish Lesson Video to Class
                  </h3>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Visible in Student &ldquo;Lesson Videos&rdquo; library once published
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Video Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Surah Al-Mulk — Verses 1–5 Model Recitation"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Surah
                    </label>
                    <select
                      value={surahName}
                      onChange={(e) => setSurahName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                    >
                      {SURAH_CATALOG.map((s) => (
                        <option key={s.id} value={s.name} className="dark:bg-[#0D211B]">
                          {s.id}. {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Ayah Range
                    </label>
                    <input
                      type="text"
                      value={ayahRange}
                      onChange={(e) => setAyahRange(e.target.value)}
                      placeholder="Verses 1–5"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Tajweed Notes for Students
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Key articulation reminders..."
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                    />
                  </div>
                </div>

                {/* Target Audience Controls */}
                <div className="mt-3 p-3 rounded-xl bg-white/80 dark:bg-[#0D211B]/80 border border-slate-200 dark:border-emerald-400/15 flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200">
                      Who Can Watch This Video
                    </span>
                    {audienceType === 'all' && (
                      <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allowFreePreview}
                          onChange={(e) => setAllowFreePreview(e.target.checked)}
                        />
                        <span>Include Free Preview (Unpaid) Students</span>
                      </label>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        { id: 'all', label: 'All Students' },
                        { id: 'paid-only', label: 'Paid Course Only' },
                        { id: 'free-preview', label: 'Free Preview' },
                        { id: 'selected-students', label: 'Specific Students' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAudienceType(opt.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                          audienceType === opt.id
                            ? 'bg-emerald-900 dark:bg-emerald-700 text-white border-emerald-900 dark:border-emerald-400'
                            : 'bg-white dark:bg-[#081511] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-emerald-400/20'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {audienceType === 'selected-students' && (
                    <div className="pt-1 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>Select Course Students ({targetStudentIds.length} chosen)</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setTargetStudentIds(students.map((s) => s.id))}
                            className="font-semibold text-emerald-700 dark:text-emerald-300 hover:underline"
                          >
                            Select All
                          </button>
                          <button
                            type="button"
                            onClick={() => setTargetStudentIds([])}
                            className="font-semibold text-slate-500 hover:underline"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-32 overflow-y-auto thin-scrollbar">
                        {students.map((st) => {
                          const checked = targetStudentIds.includes(st.id);
                          return (
                            <label
                              key={st.id}
                              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] cursor-pointer ${
                                checked
                                  ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-400 text-emerald-950 dark:text-emerald-100 font-semibold'
                                  : 'bg-white dark:bg-[#081511] border-slate-200 dark:border-emerald-400/15 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleTargetStudent(st.id)}
                              />
                              <span className="truncate">{st.fullName}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <label className="btn-3d-tactile px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>
                      {uploadedFileName
                        ? `Attached: ${uploadedFileName}`
                        : 'Attach Video File (Optional)'}
                    </span>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSubmitVideo('draft')}
                      className="btn-3d-tactile px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Save as Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSubmitVideo('published')}
                      className="btn-3d-emerald px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5"
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>Publish Video Now</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Published & Recorded Video List */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                  Classroom Video Library &amp; Session Recordings
                </h3>
                {videos.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-emerald-400/20 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    No videos yet. Stop a live recording or publish a lesson video above.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {videos.map((vid) => (
                      <div
                        key={vid.id}
                        className="rounded-xl p-3.5 bg-white dark:bg-[#091813] border border-slate-200 dark:border-emerald-400/15 flex flex-wrap items-center justify-between gap-3 shadow-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => onPreviewVideo(vid)}
                            className="w-10 h-10 rounded-xl bg-emerald-950 text-amber-300 flex items-center justify-center hover:bg-emerald-900 transition-colors shrink-0"
                            title="Preview video"
                          >
                            <Play className="w-4 h-4 fill-current" />
                          </button>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {vid.title}
                              </p>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                  vid.status === 'published'
                                    ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                                    : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'
                                }`}
                              >
                                {vid.status}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#0D211B] text-slate-700 dark:text-slate-300 text-[10px] font-semibold">
                                {getVideoAudienceLabel(vid, students)}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {vid.surahName} · {vid.ayahRange} ·{' '}
                              <span className="font-mono-tabular">{vid.duration}</span> ·{' '}
                              {vid.publishedAt}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onPreviewVideo(vid)}
                            className="btn-3d-tactile px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleVideoStatus(vid.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                              vid.status === 'published'
                                ? 'bg-slate-100 dark:bg-emerald-950/70 hover:bg-slate-200 dark:hover:bg-emerald-900/70 text-slate-700 dark:text-slate-200'
                                : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                            }`}
                          >
                            {vid.status === 'published' ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteVideo(vid.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/50 transition-colors"
                            aria-label={`Delete ${vid.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Classroom Policy & Broadcast Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl p-4 bg-[#F6F9F7] dark:bg-[#081511] border border-emerald-950/10 dark:border-emerald-400/20 flex flex-col gap-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200">
                    Classroom Governance
                  </h3>

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Recitation Queue Access
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Lock to pause new student hand-raises
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ queueLocked: !settings.queueLocked })
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        settings.queueLocked
                          ? 'bg-amber-600 text-white'
                          : 'bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-emerald-900 dark:text-emerald-200'
                      }`}
                    >
                      {settings.queueLocked ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Queue Locked</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3.5 h-3.5" />
                          <span>Queue Open</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-emerald-400/15">
                    <div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Classroom Audio Floor
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Instantly silence all student microphones
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onMuteAllStudents}
                      className="btn-3d-tactile px-3 py-1.5 rounded-xl text-xs font-semibold text-red-700 dark:text-rose-300 flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <MicOff className="w-3.5 h-3.5" />
                      <span>Mute All Now</span>
                    </button>
                  </div>
                </div>

                {/* Broadcast Announcement */}
                <div className="rounded-2xl p-4 bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/15 dark:border-amber-400/20 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                      <Megaphone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Pinned Class Announcement
                    </h3>
                    <textarea
                      rows={2}
                      value={announcementDraft}
                      onChange={(e) => setAnnouncementDraft(e.target.value)}
                      placeholder="Write a notice visible to all students..."
                      className="mt-2 w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/30 resize-none"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    {settings.announcement && (
                      <button
                        type="button"
                        onClick={() => {
                          setAnnouncementDraft('');
                          onUpdateSettings({ announcement: '' });
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-emerald-950/60"
                      >
                        Clear
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSaveAnnouncement}
                      className="btn-3d-emerald px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white"
                    >
                      Broadcast Notice
                    </button>
                  </div>
                </div>
              </div>

              {/* Per-Student Roster Moderation Table */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                  Student Permissions &amp; Ayah Assignments
                </h3>
                <div className="rounded-2xl border border-slate-200 dark:border-emerald-400/20 overflow-x-auto bg-white dark:bg-[#081511]">
                  <table className="w-full text-left border-collapse min-w-[640px]">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-[#0C1D17] border-b border-slate-200 dark:border-emerald-400/15 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 px-4">Student</th>
                        <th className="py-2.5 px-3">Serial</th>
                        <th className="py-2.5 px-3">Target Ayah</th>
                        <th className="py-2.5 px-3">Mic / Cam</th>
                        <th className="py-2.5 px-4 text-right">Ustad Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-emerald-400/10 text-xs">
                      {students.map((student) => {
                        const serialIdx = queueIds.indexOf(student.id);
                        const inQueue = serialIdx !== -1;
                        const isFirst = serialIdx === 0;

                        return (
                          <tr key={student.id} className="hover:bg-emerald-950/[0.02] dark:hover:bg-emerald-400/[0.04]">
                            <td className="py-2.5 px-4">
                              <p className="font-semibold text-slate-900 dark:text-slate-100">{student.fullName}</p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">{student.location}</p>
                            </td>
                            <td className="py-2.5 px-3 font-mono-tabular">
                              {inQueue ? (
                                <span
                                  className={`font-semibold ${
                                    isFirst ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  #{serialIdx + 1} {isFirst ? '(Active)' : ''}
                                </span>
                              ) : (
                                <span className="text-slate-400 dark:text-slate-500">Not queued</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-1 font-mono-tabular">
                                <input
                                  type="number"
                                  min={1}
                                  max={maxAyahCount}
                                  value={student.targetAyahStart}
                                  onChange={(e) =>
                                    onUpdateStudentAyahRange(
                                      student.id,
                                      Math.min(
                                        maxAyahCount,
                                        Math.max(1, Number(e.target.value) || 1)
                                      ),
                                      student.targetAyahEnd
                                    )
                                  }
                                  aria-label={`${student.name} start ayah`}
                                  className="w-12 px-1.5 py-1 rounded-md bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-center text-xs text-slate-900 dark:text-slate-100"
                                />
                                <span className="text-slate-400 dark:text-slate-500">–</span>
                                <input
                                  type="number"
                                  min={1}
                                  max={maxAyahCount}
                                  value={student.targetAyahEnd}
                                  onChange={(e) =>
                                    onUpdateStudentAyahRange(
                                      student.id,
                                      student.targetAyahStart,
                                      Math.min(
                                        maxAyahCount,
                                        Math.max(1, Number(e.target.value) || 1)
                                      )
                                    )
                                  }
                                  aria-label={`${student.name} end ayah`}
                                  className="w-12 px-1.5 py-1 rounded-md bg-white dark:bg-[#0D211B] border border-slate-200 dark:border-emerald-400/20 text-center text-xs text-slate-900 dark:text-slate-100"
                                />
                              </div>
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onToggleStudentMic(student.id)}
                                  className={`p-1.5 rounded-lg border transition-colors ${
                                    student.isMuted
                                      ? 'bg-red-50 dark:bg-rose-950/50 border-red-200 dark:border-rose-500/30 text-red-600 dark:text-rose-300'
                                      : 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                                  }`}
                                  title={student.isMuted ? 'Unmute Mic' : 'Mute Mic'}
                                >
                                  {student.isMuted ? (
                                    <MicOff className="w-3.5 h-3.5" />
                                  ) : (
                                    <Mic className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onToggleStudentCam(student.id)}
                                  className={`p-1.5 rounded-lg border transition-colors ${
                                    student.isCameraOn
                                      ? 'bg-slate-50 dark:bg-[#0D211B] border-slate-200 dark:border-emerald-400/20 text-slate-700 dark:text-slate-200'
                                      : 'bg-red-50 dark:bg-rose-950/50 border-red-200 dark:border-rose-500/30 text-red-600 dark:text-rose-300'
                                  }`}
                                  title={student.isCameraOn ? 'Disable Camera' : 'Enable Camera'}
                                >
                                  {student.isCameraOn ? (
                                    <Video className="w-3.5 h-3.5" />
                                  ) : (
                                    <VideoOff className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </td>
                            <td className="py-2.5 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {!isFirst && (
                                  <button
                                    type="button"
                                    onClick={() => onPromoteStudent(student.id)}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors whitespace-nowrap"
                                  >
                                    Spotlight #1
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onToggleStudentInQueue(student.id)}
                                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-emerald-400/20 hover:bg-slate-100 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-200 font-semibold transition-colors whitespace-nowrap"
                                >
                                  {inQueue ? 'Remove' : 'Add to Serial'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
