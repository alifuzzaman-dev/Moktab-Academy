import React from 'react';
import {
  BookOpenCheck,
  Disc,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  SlidersHorizontal,
  Square,
  Video,
  VideoOff,
} from 'lucide-react';

interface BottomDockProps {
  isMicOn: boolean;
  isCameraOn: boolean;
  isScreenSharing: boolean;
  isRecording: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onToggleScreenShare: () => void;
  onToggleRecording: () => void;
  onOpenTajweedGuide: () => void;
  onOpenAudioTest: () => void;
  onOpenLeaveConfirm: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  isMicOn,
  isCameraOn,
  isScreenSharing,
  isRecording,
  onToggleMic,
  onToggleCamera,
  onToggleScreenShare,
  onToggleRecording,
  onOpenTajweedGuide,
  onOpenAudioTest,
  onOpenLeaveConfirm,
}) => {
  return (
    <div className="fixed bottom-4 inset-x-0 z-40 flex justify-center px-3 pointer-events-none">
      <nav
        aria-label="Classroom media and tool controls"
        className="pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 p-2 rounded-2xl bg-white/90 dark:bg-[#0A1D17]/88 backdrop-blur-xl border border-emerald-950/15 dark:border-emerald-400/20 shadow-[0_18px_40px_-10px_rgba(6,78,59,0.28),0_2px_8px_-2px_rgba(15,23,42,0.08)] dark:shadow-[0_22px_48px_-10px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.08)] max-w-full overflow-x-auto"
      >
        {/* Mic Toggle */}
        <button
          type="button"
          onClick={onToggleMic}
          className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
            isMicOn
              ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-500/35 hover:bg-emerald-100 dark:hover:bg-emerald-900/80'
              : 'bg-red-50 dark:bg-red-950/70 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-500/40 hover:bg-red-100 dark:hover:bg-red-900/70'
          }`}
        >
          {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          <span className="hidden sm:inline">{isMicOn ? 'Mic On' : 'Muted'}</span>
        </button>

        {/* Camera Toggle */}
        <button
          type="button"
          onClick={onToggleCamera}
          className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
            isCameraOn
              ? 'bg-slate-100 dark:bg-emerald-950/60 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-emerald-400/20 hover:bg-slate-200/70 dark:hover:bg-emerald-900/60'
              : 'bg-red-50 dark:bg-red-950/70 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-500/40 hover:bg-red-100 dark:hover:bg-red-900/70'
          }`}
        >
          {isCameraOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
          <span className="hidden sm:inline">{isCameraOn ? 'Cam On' : 'Cam Off'}</span>
        </button>

        {/* Start / Stop Recording */}
        <button
          type="button"
          onClick={onToggleRecording}
          aria-pressed={isRecording}
          className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
            isRecording
              ? 'bg-gradient-to-b from-red-600 to-red-700 text-white border border-red-400/60 shadow-[0_2px_0_#7F1D1D,0_6px_14px_-4px_rgba(220,38,38,0.5)]'
              : 'bg-white dark:bg-emerald-950/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-emerald-400/20 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-700 dark:hover:text-red-300 hover:border-red-200 dark:hover:border-red-500/40'
          }`}
        >
          {isRecording ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current animate-pulse" />
              <span>Stop Recording</span>
            </>
          ) : (
            <>
              <Disc className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span>Start Recording</span>
            </>
          )}
        </button>

        {/* Screen Share */}
        <button
          type="button"
          onClick={onToggleScreenShare}
          className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
            isScreenSharing
              ? 'bg-emerald-900 dark:bg-emerald-600 text-white border border-emerald-800 dark:border-emerald-400/50 shadow-sm'
              : 'bg-white dark:bg-emerald-950/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-emerald-400/20 hover:bg-slate-50 dark:hover:bg-emerald-900/60'
          }`}
        >
          <MonitorUp className="w-4 h-4" />
          <span className="hidden md:inline">
            {isScreenSharing ? 'Sharing Mushaf' : 'Screen Share'}
          </span>
        </button>

        <div className="w-px h-6 bg-slate-200 dark:bg-emerald-400/20 mx-0.5 shrink-0" aria-hidden="true" />

        {/* Tajweed Rules Guide */}
        <button
          type="button"
          onClick={onOpenTajweedGuide}
          className="px-3 py-2 rounded-xl text-xs font-semibold bg-amber-50 dark:bg-amber-500/15 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-400/35 hover:bg-amber-100 dark:hover:bg-amber-500/25 flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0"
        >
          <BookOpenCheck className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          <span className="hidden sm:inline">Tajweed Guide</span>
        </button>

        {/* Audio / Mic Test */}
        <button
          type="button"
          onClick={onOpenAudioTest}
          className="px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-emerald-950/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-emerald-400/20 hover:bg-slate-50 dark:hover:bg-emerald-900/60 flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <span className="hidden md:inline">Audio Test</span>
        </button>

        <div className="w-px h-6 bg-slate-200 dark:bg-emerald-400/20 mx-0.5 shrink-0" aria-hidden="true" />

        {/* Leave Class */}
        <button
          type="button"
          onClick={onOpenLeaveConfirm}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-[0_2px_0_#991B1B] active:translate-y-0.5 flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0"
        >
          <PhoneOff className="w-4 h-4" />
          <span>Leave Class</span>
        </button>
      </nav>
    </div>
  );
};
