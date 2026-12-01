import React, { useRef, useState } from 'react';
import {
  Maximize2,
  Mic,
  MicOff,
  Pause,
  Play,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  PublishedVideo,
  RoleMode,
  StudentParticipant,
  UstadProfile,
} from '../types/classroom';
import { AudioWaveform3D, SignalBars, StudentAvatar } from './VisualPrimitives';

interface VideoStageProps {
  ustad: UstadProfile;
  students: StudentParticipant[];
  activeReciterId: string | null;
  role: RoleMode;
  previewStudentId: string;
  ustadFeedClips?: PublishedVideo[];
  onSelectUstadVideoUrl?: (videoUrl: string) => void;
  onToggleStudentMute: (studentId: string) => void;
  onToggleUstadSpeaking: () => void;
  onOpenFullscreenUstad?: () => void;
}

export const VideoStage: React.FC<VideoStageProps> = ({
  ustad,
  students,
  activeReciterId,
  role,
  previewStudentId,
  ustadFeedClips = [],
  onSelectUstadVideoUrl,
  onToggleStudentMute,
  onToggleUstadSpeaking,
  onOpenFullscreenUstad,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [feedMode, setFeedMode] = useState<'video' | 'photo'>('video');
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(true);
  const [isVideoSoundOn, setIsVideoSoundOn] = useState<boolean>(false);

  const activeReciter = students.find((s) => s.id === activeReciterId) ?? null;
  const gridStudents = students.filter((s) => s.id !== activeReciterId);
  const playableClips = ustadFeedClips.filter((v) => Boolean(v.videoUrl));

  const handleTogglePlayVideo = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().catch(() => {});
      setIsVideoPlaying(true);
    } else {
      el.pause();
      setIsVideoPlaying(false);
    }
  };

  const handleToggleVideoSound = () => {
    const el = videoRef.current;
    const nextSound = !isVideoSoundOn;
    setIsVideoSoundOn(nextSound);
    if (el) {
      el.muted = !nextSound;
      if (nextSound && el.paused) {
        void el.play().catch(() => {});
        setIsVideoPlaying(true);
      }
    }
  };

  return (
    <aside className="flex flex-col gap-4" aria-label="Live Video Call Stage">
      {/* 1. Ustad Spotlight Card (Pinned at Top) */}
      <section className="surface-3d rounded-2xl p-3 surface-3d-gold border border-amber-500/40 bg-gradient-to-b from-amber-50/40 via-white to-white dark:from-amber-950/20 dark:via-[#0D211B]/90 dark:to-[#081612]/95">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 whitespace-nowrap">
              Teacher Spotlight
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onOpenFullscreenUstad && (
              <button
                type="button"
                onClick={onOpenFullscreenUstad}
                className="text-[10px] font-bold text-white bg-emerald-900 dark:bg-emerald-700 hover:bg-emerald-800 px-2 py-0.5 rounded-md flex items-center gap-1 transition-colors whitespace-nowrap"
                title="Expand Ustad Live Video to Entire Screen for Full Concentration"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Full Screen</span>
              </button>
            )}
            {ustad.videoUrl && ustad.isCameraOn && (
              <button
                type="button"
                onClick={() =>
                  setFeedMode((prev) => (prev === 'video' ? 'photo' : 'video'))
                }
                className="text-[10px] font-semibold text-amber-900 dark:text-amber-200 bg-amber-100/80 dark:bg-amber-500/20 hover:bg-amber-200/80 dark:hover:bg-amber-500/30 px-2 py-0.5 rounded-md transition-colors whitespace-nowrap"
                title="Switch between Ustad live video and still portrait"
              >
                {feedMode === 'video' ? 'Portrait' : 'Live Video'}
              </button>
            )}
            <button
              type="button"
              onClick={onToggleUstadSpeaking}
              title="Toggle Ustad speaking wave state"
              className="text-[11px] font-medium text-amber-800 dark:text-amber-300 hover:text-amber-950 dark:hover:text-amber-100 flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-amber-100/70 dark:hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-3 h-3" />
              <span>{ustad.isSpeaking && !ustad.isMuted ? 'Speaking' : 'Listening'}</span>
            </button>
          </div>
        </div>

        <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 ring-2 ring-amber-500/70 shadow-[0_12px_24px_-8px_rgba(180,83,9,0.35)]">
          {ustad.isCameraOn ? (
            ustad.videoUrl && feedMode === 'video' ? (
              <video
                key={ustad.videoUrl}
                ref={videoRef}
                src={ustad.videoUrl}
                poster={ustad.avatarUrl}
                autoPlay
                loop
                playsInline
                muted={!isVideoSoundOn || ustad.isMuted}
                onPlay={() => setIsVideoPlaying(true)}
                onPause={() => setIsVideoPlaying(false)}
                className="w-full h-full object-cover object-[center_58%]"
              />
            ) : (
              <img
                src={ustad.avatarUrl}
                alt={ustad.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[center_58%]"
              />
            )
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-950 to-slate-900 text-amber-100">
              <VideoOff className="w-7 h-7 mb-1.5 opacity-80" />
              <span className="text-xs font-medium">Ustad Camera Paused</span>
            </div>
          )}

          {/* Scrim & Overlay Info */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />

          {/* Top-left Video Playback & Audio Controls */}
          {ustad.isCameraOn && ustad.videoUrl && feedMode === 'video' && (
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleTogglePlayVideo}
                className="h-7 px-2 rounded-lg backdrop-blur-md bg-black/50 hover:bg-black/70 border border-white/20 text-white text-[11px] font-semibold flex items-center gap-1 transition-colors"
                title={isVideoPlaying ? 'Pause Ustad video' : 'Play Ustad video'}
              >
                {isVideoPlaying ? (
                  <Pause className="w-3 h-3" />
                ) : (
                  <Play className="w-3 h-3 fill-current" />
                )}
              </button>
              <button
                type="button"
                onClick={handleToggleVideoSound}
                className={`h-7 px-2 rounded-lg backdrop-blur-md border text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                  isVideoSoundOn && !ustad.isMuted
                    ? 'bg-amber-500/90 border-amber-300 text-emerald-950'
                    : 'bg-black/50 hover:bg-black/70 border-white/20 text-white'
                }`}
                title={
                  isVideoSoundOn
                    ? 'Mute Ustad video sound'
                    : 'Listen to Ustad recitation audio'
                }
              >
                {isVideoSoundOn && !ustad.isMuted ? (
                  <>
                    <Volume2 className="w-3 h-3" />
                    <span>Audio On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3 h-3" />
                    <span>Listen</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Top-right mic/cam badges */}
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
            <span
              className={`w-7 h-7 rounded-lg backdrop-blur-md flex items-center justify-center border ${
                ustad.isMuted
                  ? 'bg-red-950/75 border-red-400/40 text-red-200'
                  : 'bg-emerald-950/70 border-emerald-400/40 text-emerald-200'
              }`}
              title={ustad.isMuted ? 'Ustad Muted' : 'Ustad Mic Live'}
            >
              {ustad.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </span>
            <span
              className={`w-7 h-7 rounded-lg backdrop-blur-md flex items-center justify-center border ${
                ustad.isCameraOn
                  ? 'bg-black/45 border-white/20 text-white'
                  : 'bg-red-950/75 border-red-400/40 text-red-200'
              }`}
            >
              {ustad.isCameraOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
            </span>
          </div>

          {/* Bottom Name + 3D Equalizer */}
          <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate drop-shadow-sm">{ustad.name}</p>
              <p className="text-[11px] text-amber-200/95 truncate">{ustad.title}</p>
            </div>
            <div className="px-2 py-1 rounded-lg bg-black/45 backdrop-blur-md border border-amber-400/30 shrink-0">
              <AudioWaveform3D active={!ustad.isMuted && ustad.isSpeaking} variant="gold" size="sm" />
            </div>
          </div>
        </div>

        {/* Ustad Uploaded Lesson Clips Switcher */}
        {playableClips.length > 1 && onSelectUstadVideoUrl && (
          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto thin-scrollbar pb-0.5">
            {playableClips.map((clip, idx) => {
              const isSelected = ustad.videoUrl === clip.videoUrl;
              return (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => {
                    if (clip.videoUrl) {
                      onSelectUstadVideoUrl(clip.videoUrl);
                      setFeedMode('video');
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap shrink-0 border ${
                    isSelected
                      ? 'bg-emerald-900 dark:bg-emerald-600 text-amber-200 dark:text-white border-emerald-800 dark:border-emerald-400/50 shadow-xs'
                      : 'bg-amber-50/70 dark:bg-amber-500/10 text-emerald-950 dark:text-amber-200 border-amber-500/25 dark:border-amber-400/25 hover:bg-amber-100/80 dark:hover:bg-amber-500/20'
                  }`}
                  title={clip.title}
                >
                  Clip {idx + 1}: {clip.surahName.replace(/^Surah\s+/, '')}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Active Reciter Spotlight Card (Serial #1) */}
      {activeReciter && (
        <section className="surface-3d-emerald rounded-2xl p-3 text-white transition-all duration-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-300/30 text-[11px] font-semibold text-emerald-100 whitespace-nowrap">
                Reciting Now · #1
              </span>
            </div>
            <span className="text-[11px] font-mono-tabular text-emerald-200/90 whitespace-nowrap">
              Ayah {activeReciter.targetAyahStart}–{activeReciter.targetAyahEnd}
            </span>
          </div>

          <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-emerald-950 ring-2 ring-emerald-300/60 shadow-inner">
            <StudentAvatar student={activeReciter} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />

            <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
              <SignalBars strength={activeReciter.signalStrength} />
              {role === 'ustad' ? (
                <button
                  type="button"
                  onClick={() => onToggleStudentMute(activeReciter.id)}
                  className={`w-7 h-7 rounded-lg backdrop-blur-md flex items-center justify-center border transition-colors ${
                    activeReciter.isMuted
                      ? 'bg-red-950/80 border-red-400/40 text-red-200 hover:bg-red-900'
                      : 'bg-emerald-600/80 border-emerald-300/50 text-white hover:bg-emerald-500'
                  }`}
                  title={activeReciter.isMuted ? 'Unmute Reciter' : 'Mute Reciter'}
                >
                  {activeReciter.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </button>
              ) : (
                <span
                  className={`w-7 h-7 rounded-lg backdrop-blur-md flex items-center justify-center border ${
                    activeReciter.isMuted
                      ? 'bg-red-950/80 border-red-400/40 text-red-200'
                      : 'bg-emerald-600/80 border-emerald-300/50 text-white'
                  }`}
                >
                  {activeReciter.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </span>
              )}
            </div>

            <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  {activeReciter.fullName}
                  {role === 'student' && activeReciter.id === previewStudentId ? ' (You)' : ''}
                </p>
                <p className="text-[11px] text-emerald-200/90 truncate">{activeReciter.location}</p>
              </div>
              <div className="px-2 py-1 rounded-lg bg-black/45 backdrop-blur-md border border-emerald-300/30 shrink-0">
                <AudioWaveform3D active={!activeReciter.isMuted} variant="light" size="sm" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Connected Students 2-Column Video Grid */}
      <section className="surface-3d rounded-2xl p-3">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-200 tracking-wide uppercase">
            Classroom Video Grid
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
            {gridStudents.length} Peers
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {gridStudents.map((student) => {
            const isYou = role === 'student' && student.id === previewStudentId;
            return (
              <div
                key={student.id}
                className={`group relative aspect-square rounded-xl overflow-hidden bg-slate-900 border transition-all duration-150 ${
                  isYou
                    ? 'ring-2 ring-amber-500 border-amber-400 shadow-[0_6px_16px_-4px_rgba(217,119,6,0.3)]'
                    : 'border-slate-200 dark:border-emerald-400/20 shadow-sm hover:-translate-y-0.5 hover:shadow-md'
                }`}
              >
                <StudentAvatar student={student} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent pointer-events-none" />

                {/* Top row: Signal + Mute action */}
                <div className="absolute top-2 inset-x-2 flex items-center justify-between">
                  <SignalBars strength={student.signalStrength} />
                  {role === 'ustad' ? (
                    <button
                      type="button"
                      onClick={() => onToggleStudentMute(student.id)}
                      className={`w-6 h-6 rounded-md backdrop-blur-md flex items-center justify-center border transition-colors ${
                        student.isMuted
                          ? 'bg-black/55 border-white/15 text-slate-200 hover:bg-emerald-700'
                          : 'bg-emerald-600/90 border-emerald-300/60 text-white'
                      }`}
                      title={student.isMuted ? `Unmute ${student.name}` : `Mute ${student.name}`}
                    >
                      {student.isMuted ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                    </button>
                  ) : (
                    <span
                      className={`w-6 h-6 rounded-md backdrop-blur-md flex items-center justify-center border ${
                        student.isMuted
                          ? 'bg-black/55 border-white/15 text-slate-200'
                          : 'bg-emerald-600/90 border-emerald-300/60 text-white'
                      }`}
                    >
                      {student.isMuted ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                    </span>
                  )}
                </div>

                {/* Bottom row: Name & subtle wave if unmuted */}
                <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-white truncate drop-shadow-sm">
                    {student.name}
                    {isYou ? ' (You)' : ''}
                  </span>
                  {!student.isMuted && (
                    <AudioWaveform3D active variant="light" size="sm" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </aside>
  );
};
