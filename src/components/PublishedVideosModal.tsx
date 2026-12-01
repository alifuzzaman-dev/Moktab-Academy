import React, { useEffect, useState } from 'react';
import { Film, Pause, Play, X } from 'lucide-react';
import { PublishedVideo } from '../types/classroom';
import { getVideoAudienceLabel } from '../utils/videoAccess';
import { AudioWaveform3D } from './VisualPrimitives';

interface PublishedVideosModalProps {
  open: boolean;
  onClose: () => void;
  videos: PublishedVideo[];
  initialVideo?: PublishedVideo | null;
}

export const PublishedVideosModal: React.FC<PublishedVideosModalProps> = ({
  open,
  onClose,
  videos,
  initialVideo,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isPlayingSim, setIsPlayingSim] = useState(false);
  const [simProgress, setSimProgress] = useState(18);

  useEffect(() => {
    if (initialVideo) {
      setSelectedId(initialVideo.id);
    } else if (videos.length > 0 && !selectedId) {
      setSelectedId(videos[0].id);
    }
  }, [initialVideo, videos, selectedId]);

  useEffect(() => {
    if (!open || !isPlayingSim) return;
    const timer = setInterval(() => {
      setSimProgress((p) => (p >= 100 ? 0 : p + 1));
    }, 350);
    return () => clearInterval(timer);
  }, [open, isPlayingSim]);

  if (!open) return null;

  const activeVideo =
    videos.find((v) => v.id === selectedId) ?? videos[0] ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-videos-title"
    >
      <div className="surface-3d w-full max-w-3xl rounded-2xl overflow-hidden dark:border-emerald-400/20 flex flex-col max-h-[86vh]">
        <div className="px-6 py-4 bg-emerald-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Film className="w-5 h-5 text-amber-400" />
            <div>
              <h2 id="lesson-videos-title" className="text-base font-bold">
                Published Classroom Videos
              </h2>
              <p className="text-xs text-emerald-200">
                Recorded Tilawat demonstrations and Tajweed breakdowns by Ustad
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white"
            aria-label="Close Lesson Videos"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4 overflow-y-auto thin-scrollbar">
          {/* Video Player Stage */}
          <div className="md:col-span-7 flex flex-col gap-3">
            {activeVideo ? (
              <>
                <div className="relative aspect-video rounded-xl overflow-hidden bg-emerald-950 border border-emerald-900/30 dark:border-emerald-400/20 shadow-md">
                  {activeVideo.videoUrl ? (
                    <video
                      key={activeVideo.id}
                      src={activeVideo.videoUrl}
                      poster="/assets/aistudio/ustad_portrait.jpg"
                      controls
                      playsInline
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <div className="w-full h-full relative flex flex-col justify-between p-4">
                      <img
                        src="/assets/aistudio/ustad_portrait.jpg"
                        alt={activeVideo.title}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover object-[center_58%] opacity-55"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/40 to-black/30" />

                      <div className="relative z-10 flex items-center justify-between text-xs text-amber-200 font-semibold">
                        <span>{activeVideo.surahName}</span>
                        <span className="font-mono-tabular">{activeVideo.ayahRange}</span>
                      </div>

                      <div className="relative z-10 text-center my-auto">
                        <p className="font-quran text-2xl text-white drop-shadow-sm" dir="rtl">
                          تَبَارَكَ الَّذِى بِيَدِهِ الْمُلْكُ
                        </p>
                      </div>

                      <div className="relative z-10 flex flex-col gap-2">
                        <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                          <div
                            className="h-full bg-amber-400 transition-all duration-300"
                            style={{ width: `${simProgress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setIsPlayingSim((p) => !p)}
                            className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-emerald-950 text-xs font-bold flex items-center gap-1.5"
                          >
                            {isPlayingSim ? (
                              <>
                                <Pause className="w-3.5 h-3.5 fill-current" />
                                <span>Pause</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>Play Lesson</span>
                              </>
                            )}
                          </button>
                          <div className="flex items-center gap-2">
                            <AudioWaveform3D active={isPlayingSim} variant="gold" size="sm" />
                            <span className="text-[11px] font-mono-tabular text-white/90">
                              {activeVideo.duration}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{activeVideo.title}</h3>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold uppercase">
                      {getVideoAudienceLabel(activeVideo)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {activeVideo.surahName} · {activeVideo.ayahRange} · Published{' '}
                    {activeVideo.publishedAt}
                  </p>
                  {activeVideo.notes && (
                    <p className="mt-2 p-3 rounded-xl bg-[#FAF8F5] dark:bg-[#081511] border border-amber-900/10 dark:border-amber-400/20 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activeVideo.notes}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="aspect-video rounded-xl border border-dashed border-slate-300 dark:border-emerald-400/20 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                No published videos available yet.
              </div>
            )}
          </div>

          {/* Playlist */}
          <div className="md:col-span-5 flex flex-col gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Available Lessons ({videos.length})
            </h3>
            {videos.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                No lesson videos have been published yet.
              </p>
            ) : (
              videos.map((vid) => {
                const isSelected = activeVideo?.id === vid.id;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(vid.id);
                      setIsPlayingSim(false);
                      setSimProgress(0);
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-400/50 shadow-xs'
                        : 'bg-white dark:bg-[#091813]/90 border-slate-200 dark:border-emerald-400/15 hover:bg-slate-50 dark:hover:bg-emerald-950/40'
                    }`}
                  >
                    <p className="text-xs font-bold text-emerald-950 dark:text-emerald-100 truncate">
                      {vid.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {vid.surahName} · {vid.ayahRange} ·{' '}
                      <span className="font-mono-tabular">{vid.duration}</span>
                    </p>
                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-emerald-100/80 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-semibold">
                      {getVideoAudienceLabel(vid)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
