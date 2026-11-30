import React, { useEffect, useRef, useState } from 'react';
import { BookOpenCheck, CheckCircle2, Mic, Volume2, X } from 'lucide-react';
import { TAJWEED_GUIDE_ITEMS } from '../data/classroomData';

interface TajweedGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const EXAMPLE_COLOR_MAP: Record<string, string> = {
  ghunnah: 'text-emerald-700 dark:text-emerald-400',
  madd: 'text-red-600 dark:text-rose-400',
  qalqalah: 'text-blue-600 dark:text-sky-400',
};

export const TajweedGuideModal: React.FC<TajweedGuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/45 dark:bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tajweed-guide-title"
    >
      <div className="surface-3d w-full max-w-2xl rounded-2xl overflow-hidden dark:border-emerald-400/20">
        <div className="px-6 py-4 bg-gradient-to-r from-emerald-950 to-emerald-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BookOpenCheck className="w-5 h-5 text-amber-400" />
            <h2 id="tajweed-guide-title" className="text-base font-bold">
              Tajweed Rules Quick Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white transition-colors"
            aria-label="Close Tajweed Guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4 max-h-[75vh] overflow-y-auto thin-scrollbar">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Color markers inside the digital Mushaf highlight essential Tajweed rules in real time during Tilawat.
          </p>

          {TAJWEED_GUIDE_ITEMS.map((item) => (
            <div
              key={item.id}
              className="rounded-xl p-4 border border-slate-200 dark:border-emerald-400/20 bg-[#FAF8F5] dark:bg-[#081511] flex flex-col gap-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.colorHex }}
                  />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{item.name}</h3>
                  <span className="font-quran text-lg font-bold text-amber-800 dark:text-amber-300">
                    {item.arabicTerm}
                  </span>
                </div>
                <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${item.badgeClasses}`}>
                  {item.duration}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.summary}</p>

              <div className="mt-1 pt-2.5 border-t border-amber-900/10 dark:border-emerald-400/15 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{item.exampleNote}</span>
                <span
                  dir="rtl"
                  className={`font-quran text-xl font-bold ${EXAMPLE_COLOR_MAP[item.id] ?? 'text-emerald-700 dark:text-emerald-400'}`}
                >
                  {item.exampleArabic}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface AudioTestModalProps {
  open: boolean;
  onClose: () => void;
}

export const AudioTestModal: React.FC<AudioTestModalProps> = ({ open, onClose }) => {
  const [micLevel, setMicLevel] = useState(0);
  const [micStatus, setMicStatus] = useState<'idle' | 'active' | 'simulated' | 'denied'>('idle');
  const [chimePlayed, setChimePlayed] = useState(false);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!open) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setMicLevel(0);
      setMicStatus('idle');
      return;
    }

    let cancelled = false;
    let audioCtx: AudioContext | null = null;

    const startTest = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('MediaDevices unavailable');
        }
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        audioCtx = new AudioContext();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        setMicStatus('active');

        const update = () => {
          if (cancelled) return;
          analyser.getByteFrequencyData(dataArray);
          const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
          setMicLevel(Math.min(100, Math.round((avg / 90) * 100)));
          rafRef.current = requestAnimationFrame(update);
        };
        update();
      } catch {
        if (!cancelled) {
          setMicStatus('simulated');
          let tick = 0;
          const simLoop = () => {
            if (cancelled) return;
            tick += 0.09;
            setMicLevel(Math.round(32 + Math.sin(tick) * 20 + Math.cos(tick * 1.7) * 12));
            rafRef.current = requestAnimationFrame(simLoop);
          };
          simLoop();
        }
      }
    };

    startTest();

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => undefined);
      }
    };
  }, [open]);

  const handlePlayTestChime = () => {
    try {
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      const notes = [440, 554.37, 659.25]; // serene A major triad chime
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.001, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.12 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.6);
      });
      setChimePlayed(true);
      setTimeout(() => setChimePlayed(false), 2200);
    } catch {
      setChimePlayed(true);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/45 dark:bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-test-title"
    >
      <div className="surface-3d w-full max-w-md rounded-2xl overflow-hidden dark:border-emerald-400/20">
        <div className="px-5 py-4 bg-emerald-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mic className="w-4 h-4 text-amber-400" />
            <h2 id="audio-test-title" className="text-sm font-bold">
              Audio &amp; Microphone Check
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/15 text-white/80 hover:text-white"
            aria-label="Close Audio Test"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <div className="rounded-xl p-4 bg-slate-50 dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Microphone Input Level</span>
              <span className="text-[11px] font-mono-tabular text-emerald-700 dark:text-emerald-400 font-semibold">
                {micStatus === 'active'
                  ? 'Live Mic Active'
                  : micStatus === 'simulated'
                  ? 'Demo Signal Preview'
                  : 'Initializing...'}
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-emerald-950 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-amber-500 transition-all duration-75"
                style={{ width: `${micLevel}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              Recite &ldquo;Bismillah&rdquo; clearly at a normal volume to verify input clarity before your serial turn.
            </p>
          </div>

          <div className="rounded-xl p-4 bg-slate-50 dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Speaker Output</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Test classroom audio clarity</p>
            </div>
            <button
              type="button"
              onClick={handlePlayTestChime}
              className="btn-3d-tactile px-3 py-2 rounded-xl text-xs font-semibold text-emerald-950 dark:text-emerald-100 flex items-center gap-1.5"
            >
              {chimePlayed ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Playing Chime</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>Test Speaker</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-3d-emerald w-full py-2.5 rounded-xl text-xs font-semibold text-white"
          >
            Done — Ready for Tilawat
          </button>
        </div>
      </div>
    </div>
  );
};

interface LeaveClassModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirmLeave: () => void;
}

export const LeaveClassModal: React.FC<LeaveClassModalProps> = ({
  open,
  onCancel,
  onConfirmLeave,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/45 dark:bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-class-title"
    >
      <div className="surface-3d w-full max-w-sm rounded-2xl p-5 dark:border-emerald-400/20">
        <h2 id="leave-class-title" className="text-base font-bold text-slate-900 dark:text-slate-100">
          Leave Live Tilawat Session?
        </h2>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mt-1.5">
          You will step out of the live classroom and release your position in the recitation queue. You can rejoin anytime while the session is active.
        </p>
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="btn-3d-tactile px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Stay in Class
          </button>
          <button
            type="button"
            onClick={onConfirmLeave}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors"
          >
            Leave Session
          </button>
        </div>
      </div>
    </div>
  );
};
