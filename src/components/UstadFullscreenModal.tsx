import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PublishedVideo, UstadProfile } from '../types/classroom';
import { AudioWaveform3D } from './VisualPrimitives';

interface UstadFullscreenModalProps {
  open: boolean;
  ustad: UstadProfile;
  lessonTitle: string;
  activeAyah: number;
  clips?: PublishedVideo[];
  onSelectClipUrl?: (url: string) => void;
  onClose: () => void;
}

export const UstadFullscreenModal: React.FC<UstadFullscreenModalProps> = ({
  open,
  ustad,
  lessonTitle,
  activeAyah,
  clips = [],
  onSelectClipUrl,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [mode, setMode] = useState<'video' | 'photo'>('video');
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const handleFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFsChange);
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const playableClips = clips.filter((c) => Boolean(c.videoUrl));

  const handleToggleNativeFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      void el.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleTogglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().catch(() => {});
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black flex flex-col justify-between select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Ustad Entire Screen Concentration View"
    >
      {/* Top Floating Header */}
      <div className="relative z-20 px-4 sm:px-6 py-3.5 bg-gradient-to-b from-black/85 via-black/45 to-transparent flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-400/60 shrink-0">
            <img
              src={ustad.avatarUrl}
              alt={ustad.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[center_58%]"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/40 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Full Concentration Mode
              </span>
              <span className="text-xs font-bold text-white truncate">
                {ustad.name}
              </span>
            </div>
            <p className="text-xs text-amber-200/90 flex items-center gap-1.5 mt-0.5 truncate">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>
                {lessonTitle} · Focused Ayah {activeAyah}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleNativeFullscreen}
            className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
          >
            {isNativeFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
            <span>{isNativeFullscreen ? 'Windowed' : 'Browser Fullscreen'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <X className="w-4 h-4" />
            <span>Exit Full Screen</span>
          </button>
        </div>
      </div>

      {/* Main Entire-Screen Video / Portrait Stage */}
      <div className="absolute inset-0 flex items-center justify-center bg-black">
        {ustad.videoUrl && mode === 'video' ? (
          <video
            key={ustad.videoUrl}
            ref={videoRef}
            src={ustad.videoUrl}
            poster={ustad.avatarUrl}
            autoPlay
            loop
            playsInline
            muted={!isSoundOn || ustad.isMuted}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="w-full h-full object-contain"
          />
        ) : (
          <img
            src={ustad.avatarUrl}
            alt={ustad.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        )}
      </div>

      {/* Bottom Floating Controls */}
      <div className="relative z-20 px-4 sm:px-6 py-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {ustad.videoUrl && mode === 'video' && (
            <>
              <button
                type="button"
                onClick={handleTogglePlay}
                className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsSoundOn((s) => !s)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
                  isSoundOn && !ustad.isMuted
                    ? 'bg-amber-500 border-amber-300 text-emerald-950'
                    : 'bg-white/15 border-white/20 text-white'
                }`}
              >
                {isSoundOn && !ustad.isMuted ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Audio On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Muted</span>
                  </>
                )}
              </button>
            </>
          )}

          {ustad.videoUrl && (
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'video' ? 'photo' : 'video'))}
              className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-semibold"
            >
              {mode === 'video' ? 'Show Portrait' : 'Show Live Video'}
            </button>
          )}
        </div>

        {/* Lesson Clips Switcher */}
        {playableClips.length > 1 && onSelectClipUrl && (
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-0.5">
            {playableClips.map((clip, idx) => {
              const selected = ustad.videoUrl === clip.videoUrl;
              return (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => {
                    if (clip.videoUrl) {
                      onSelectClipUrl(clip.videoUrl);
                      setMode('video');
                    }
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap border ${
                    selected
                      ? 'bg-amber-500 text-emerald-950 border-amber-300'
                      : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  }`}
                >
                  Clip {idx + 1}: {clip.surahName.replace(/^Surah\s+/, '')}
                </button>
              );
            })}
          </div>
        )}

        <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-amber-400/30 flex items-center gap-2">
          <AudioWaveform3D
            active={!ustad.isMuted && ustad.isSpeaking}
            variant="gold"
            size="sm"
          />
          <span className="text-[11px] font-semibold text-amber-200">
            {ustad.title}
          </span>
        </div>
      </div>
    </div>
  );
};
