import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  Minus,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { TAJWEED_STAMPS } from '../data/classroomData';
import { SurahCatalogItem } from '../data/surahCatalog';
import {
  FeedbackNotification,
  RoleMode,
  SurahData,
  TajweedRuleType,
  TajweedStamp,
  TranslationLang,
} from '../types/classroom';
import { OpenMushafIcon3D } from './VisualPrimitives';

interface DigitalMushafProps {
  role: RoleMode;
  surahCatalog: SurahCatalogItem[];
  selectedSurah: SurahData;
  isLoadingSurah?: boolean;
  activeAyah: number;
  translationLang: TranslationLang;
  tajweedEnabled: boolean;
  fontScale: number;
  activeReciterName: string | null;
  hasNextInQueue: boolean;
  latestFeedback: FeedbackNotification | null;
  isScreenSharing: boolean;
  onSelectSurah: (surahId: number) => void;
  onSelectAyah: (ayahNum: number) => void;
  onChangeTranslation: (lang: TranslationLang) => void;
  onToggleTajweed: () => void;
  onChangeFontScale: (delta: number) => void;
  onMuteAll: () => void;
  onUnmuteAll: () => void;
  onNextSerial: () => void;
  onSendStamp: (stamp: TajweedStamp) => void;
  onDismissFeedback: () => void;
}

const RULE_COLOR_MAP: Record<TajweedRuleType, string> = {
  normal: 'text-slate-900 dark:text-amber-50/95',
  ghunnah: 'text-emerald-700 dark:text-emerald-400 font-semibold decoration-emerald-400/50 underline-offset-8 hover:underline',
  madd: 'text-red-600 dark:text-rose-400 font-semibold decoration-red-400/50 underline-offset-8 hover:underline',
  qalqalah: 'text-blue-600 dark:text-sky-400 font-semibold decoration-blue-400/50 underline-offset-8 hover:underline',
};

const STAMP_STYLE_MAP: Record<TajweedStamp['tone'], string> = {
  emerald: 'text-emerald-900 dark:text-emerald-200 bg-emerald-50/95 dark:bg-emerald-950/75 border-emerald-300/80 dark:border-emerald-500/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/80',
  crimson: 'text-red-900 dark:text-rose-200 bg-red-50/95 dark:bg-rose-950/75 border-red-300/80 dark:border-rose-500/40 hover:bg-red-100 dark:hover:bg-rose-900/80',
  amber: 'text-amber-900 dark:text-amber-200 bg-amber-50/95 dark:bg-amber-950/75 border-amber-300/80 dark:border-amber-500/40 hover:bg-amber-100 dark:hover:bg-amber-900/80',
  cobalt: 'text-blue-900 dark:text-sky-200 bg-blue-50/95 dark:bg-sky-950/75 border-blue-300/80 dark:border-sky-500/40 hover:bg-blue-100 dark:hover:bg-sky-900/80',
};

const BANNER_STYLE_MAP: Record<TajweedStamp['tone'], string> = {
  emerald: 'bg-emerald-950 text-white border-emerald-400/50 shadow-[0_14px_30px_-8px_rgba(6,78,59,0.5)]',
  crimson: 'bg-red-950 text-white border-red-400/50 shadow-[0_14px_30px_-8px_rgba(185,28,28,0.45)]',
  amber: 'bg-amber-950 text-white border-amber-400/50 shadow-[0_14px_30px_-8px_rgba(180,83,9,0.45)]',
  cobalt: 'bg-slate-900 text-white border-blue-400/50 shadow-[0_14px_30px_-8px_rgba(37,99,235,0.4)]',
};

const GoldenVerseEndMarker: React.FC<{ arabicNumber: string }> = ({ arabicNumber }) => (
  <span
    className="inline-flex items-center justify-center relative align-middle mx-1.5 select-none"
    aria-label={`Verse ${arabicNumber}`}
  >
    <svg viewBox="0 0 36 36" className="w-8 h-8 inline-block" aria-hidden="true">
      <circle cx="18" cy="18" r="14" className="fill-[#FFFBEB] dark:fill-[#1A2F27]" stroke="#D97706" strokeWidth="1.4" />
      <circle cx="18" cy="18" r="11" fill="none" stroke="#F59E0B" strokeWidth="0.8" strokeDasharray="2 1.5" />
      <path d="M18 2L20 6H16L18 2ZM18 34L20 30H16L18 34ZM2 18L6 16V20L2 18ZM34 18L30 16V20L34 18Z" fill="#D97706" />
    </svg>
    <span className="absolute inset-0 flex items-center justify-center text-[13px] font-bold text-amber-900 dark:text-amber-300 font-quran pt-0.5">
      {arabicNumber}
    </span>
  </span>
);

export const DigitalMushaf: React.FC<DigitalMushafProps> = ({
  role,
  surahCatalog,
  selectedSurah,
  isLoadingSurah = false,
  activeAyah,
  translationLang,
  tajweedEnabled,
  fontScale,
  activeReciterName,
  hasNextInQueue,
  latestFeedback,
  isScreenSharing,
  onSelectSurah,
  onSelectAyah,
  onChangeTranslation,
  onToggleTajweed,
  onChangeFontScale,
  onMuteAll,
  onUnmuteAll,
  onNextSerial,
  onSendStamp,
  onDismissFeedback,
}) => {
  const ayahRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const [surahQuery, setSurahQuery] = useState('');

  const filteredCatalog = useMemo(() => {
    const q = surahQuery.trim().toLowerCase();
    if (!q) return surahCatalog;
    return surahCatalog.filter(
      (s) =>
        String(s.id) === q ||
        s.name.toLowerCase().includes(q) ||
        s.meaning.toLowerCase().includes(q) ||
        s.arabicName.includes(q)
    );
  }, [surahCatalog, surahQuery]);

  useEffect(() => {
    const el = ayahRefs.current[activeAyah];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeAyah, selectedSurah.id]);

  const arabicFontPx = Math.round(28 * fontScale);

  return (
    <main className="flex flex-col gap-4 min-w-0" aria-label="Interactive Digital Mushaf">
      {/* 1. Mushaf Header Toolbar + All 114 Surahs Selector */}
      <section className="surface-3d rounded-2xl p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-50 to-amber-50 dark:from-emerald-950/90 dark:to-amber-950/60 border border-amber-500/25 dark:border-amber-400/35 flex items-center justify-center shadow-sm shrink-0">
              <OpenMushafIcon3D className="w-8 h-8" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-emerald-950 dark:text-emerald-50 truncate">
                  {selectedSurah.id}. {selectedSurah.name}
                </h1>
                <span className="font-quran text-base text-amber-700 dark:text-amber-400 font-bold shrink-0">
                  {selectedSurah.arabicName}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {selectedSurah.meaning} · {selectedSurah.revelationPlace} · {selectedSurah.ayahs.length} Ayahs
              </p>
            </div>
          </div>

          {/* All 114 Surahs Quick Jump & Search */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-40">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={surahQuery}
                onChange={(e) => setSurahQuery(e.target.value)}
                placeholder="Search 114 Surahs..."
                aria-label="Filter 114 Surahs"
                className="w-full pl-8 pr-2.5 py-1.5 rounded-xl bg-white dark:bg-[#0B201A] border border-slate-200 dark:border-emerald-400/25 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 dark:focus:ring-emerald-400/40"
              />
            </div>
            <label className="sr-only" htmlFor="mushaf-surah-picker">
              Choose from all 114 Surahs
            </label>
            <select
              id="mushaf-surah-picker"
              value={selectedSurah.id}
              onChange={(e) => onSelectSurah(Number(e.target.value))}
              className="flex-1 sm:max-w-[230px] px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#0B201A] border border-emerald-900/20 dark:border-emerald-400/25 text-xs font-semibold text-emerald-950 dark:text-emerald-100 shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
            >
              {(filteredCatalog.length > 0 ? filteredCatalog : surahCatalog).map((s) => (
                <option key={s.id} value={s.id} className="dark:bg-[#0B201A] dark:text-slate-100">
                  {s.id}. {s.name} ({s.ayahCount} Ayahs)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-emerald-400/15">
          <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
            Complete Holy Quran · 114 Surahs
          </span>

        {/* Translation, Tajweed & Font Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Translation Segmented Control */}
          <div
            role="group"
            aria-label="Translation language"
            className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#071510] border border-slate-200 dark:border-emerald-400/20"
          >
            {(
              [
                { key: 'en', label: 'English' },
                { key: 'bn', label: 'বাংলা' },
                { key: 'none', label: 'Arabic Only' },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onChangeTranslation(item.key)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                  translationLang === item.key
                    ? 'bg-white dark:bg-emerald-800 text-emerald-950 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Tajweed Toggle */}
          <button
            type="button"
            onClick={onToggleTajweed}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              tajweedEnabled
                ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-500/40'
                : 'bg-white dark:bg-[#0B201A] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-emerald-400/20 hover:bg-slate-50 dark:hover:bg-emerald-950'
            }`}
          >
            Tajweed {tajweedEnabled ? 'On' : 'Off'}
          </button>

          {/* Font Scale */}
          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-emerald-400/20 bg-white dark:bg-[#0B201A] overflow-hidden">
            <button
              type="button"
              onClick={() => onChangeFontScale(-0.1)}
              disabled={fontScale <= 0.85}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-emerald-900/50 disabled:opacity-40 transition-colors"
              aria-label="Decrease Arabic font size"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-mono-tabular font-medium text-slate-600 dark:text-slate-300 border-x border-slate-200 dark:border-emerald-400/20">
              {Math.round(fontScale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => onChangeFontScale(0.1)}
              disabled={fontScale >= 1.3}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-emerald-900/50 disabled:opacity-40 transition-colors"
              aria-label="Increase Arabic font size"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        </div>
      </section>

      {/* 2. Ustad Lesson & Audio Control Deck (Visible in Ustad View) */}
      {role === 'ustad' && (
        <section
          aria-label="Ustad Lesson and Audio Controls"
          className="surface-3d rounded-2xl p-3.5 flex flex-col gap-3 border border-emerald-900/15 dark:border-emerald-400/20"
        >
          {/* Row A: Surah/Ayah Sync + Master Mic + Advance Turn CTA */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="surah-select">Select Surah</label>
              <select
                id="surah-select"
                value={selectedSurah.id}
                onChange={(e) => onSelectSurah(Number(e.target.value))}
                className="max-w-[200px] px-2.5 py-2 rounded-xl bg-white dark:bg-[#0B201A] border border-slate-200 dark:border-emerald-400/25 text-xs font-semibold text-emerald-950 dark:text-emerald-100 shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
              >
                {surahCatalog.map((s) => (
                  <option key={s.id} value={s.id} className="dark:bg-[#0B201A] dark:text-slate-100">
                    {s.id}. {s.name}
                  </option>
                ))}
              </select>

              <label className="sr-only" htmlFor="ayah-select">Select Active Ayah</label>
              <select
                id="ayah-select"
                value={activeAyah}
                onChange={(e) => onSelectAyah(Number(e.target.value))}
                className="px-2.5 py-2 rounded-xl bg-white dark:bg-[#0B201A] border border-slate-200 dark:border-emerald-400/25 text-xs font-semibold text-emerald-950 dark:text-emerald-100 font-mono-tabular shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
              >
                {selectedSurah.ayahs.map((a) => (
                  <option key={a.number} value={a.number} className="dark:bg-[#0B201A] dark:text-slate-100">
                    Active Ayah {a.number}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onMuteAll}
                  className="btn-3d-tactile px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-100 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <MicOff className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                  <span>Mute All Students</span>
                </button>
                <button
                  type="button"
                  onClick={onUnmuteAll}
                  className="btn-3d-tactile px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-100 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Mic className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>Unmute All</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={onNextSerial}
              disabled={!activeReciterName && !hasNextInQueue}
              className="btn-3d-emerald px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <span>Next Serial (Advance Turn)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Row B: Quick Tajweed Feedback Stamps */}
          <div className="pt-2.5 border-t border-slate-200/80 dark:border-emerald-400/15 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mr-1 whitespace-nowrap">
              Tajweed Stamps:
            </span>
            {TAJWEED_STAMPS.map((stamp) => (
              <button
                key={stamp.id}
                type="button"
                onClick={() => onSendStamp(stamp)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border shadow-[0_2px_0_rgba(15,23,42,0.06)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 whitespace-nowrap shrink-0 ${STAMP_STYLE_MAP[stamp.tone]}`}
              >
                {stamp.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Screen Share Indicator Banner */}
      {isScreenSharing && (
        <div className="rounded-xl px-4 py-2.5 bg-emerald-950 text-emerald-50 border border-emerald-400/30 flex items-center justify-between text-xs shadow-md">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Mushaf Screen Sync Active:</strong> All students are viewing your live cursor &amp; Ayah {activeAyah} highlight.
            </span>
          </div>
          <span className="font-mono-tabular text-emerald-300 shrink-0">Broadcasting</span>
        </div>
      )}

      {/* 3. Instant Tajweed Feedback Banner Notification */}
      {latestFeedback && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-2xl px-4 py-3 border flex items-start justify-between gap-3 transition-all duration-200 ${BANNER_STYLE_MAP[latestFeedback.stamp.tone]}`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle2 className="w-4 h-4 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold tracking-wide text-amber-300 uppercase">
                  Ustad Feedback · Ayah {latestFeedback.ayahNumber}
                </span>
                <span className="text-xs text-white/70">to {latestFeedback.recipientName}</span>
                <span className="text-[11px] font-mono-tabular text-white/60">
                  {latestFeedback.timestamp}
                </span>
              </div>
              <p className="text-sm font-bold text-white mt-0.5">
                {latestFeedback.stamp.label}
              </p>
              <p className="text-xs text-white/85 mt-0.5">
                {latestFeedback.stamp.guidance}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissFeedback}
            className="p-1 rounded-lg hover:bg-white/15 text-white/80 hover:text-white transition-colors shrink-0"
            aria-label="Dismiss feedback banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4. Interactive 3D-Styled Open Digital Mushaf */}
      <section className="mushaf-book-container rounded-2xl p-5 sm:p-7 relative overflow-hidden">
        {/* Tajweed Color Legend Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-amber-900/10 dark:border-amber-400/15">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-300">Tajweed Color Key:</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-400 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              Ghunnah (Nasal 2 beats)
            </span>
            <span className="inline-flex items-center gap-1.5 text-red-700 dark:text-rose-400 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 dark:bg-rose-400" />
              Madd (Elongation 4–6)
            </span>
            <span className="inline-flex items-center gap-1.5 text-blue-700 dark:text-sky-400 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 dark:bg-sky-400" />
              Qalqalah (Echo)
            </span>
          </div>
          <span className="text-xs font-mono-tabular text-amber-900/80 dark:text-amber-300 font-semibold">
            Synced: Ayah {activeAyah}
          </span>
        </div>

        {/* Calligraphic Bismillah Header (omitted for Surah 1 & Surah 9) */}
        {selectedSurah.id !== 1 && selectedSurah.id !== 9 && (
          <div className="text-center mb-6 py-3 rounded-xl bg-gradient-to-r from-transparent via-amber-900/[0.04] dark:via-amber-500/[0.08] to-transparent border-y border-amber-700/15 dark:border-amber-400/20">
            <p className="font-quran text-2xl sm:text-3xl text-emerald-950 dark:text-amber-100 tracking-normal" dir="rtl">
              بِسْمِ اللَّهِ الرَّحْمَـٰنِ الرَّحِيمِ
            </p>
          </div>
        )}

        {isLoadingSurah && (
          <div className="mb-4 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-700 dark:text-emerald-400" />
            <span>Loading Surah verses &amp; translations...</span>
          </div>
        )}

        {/* Verses List */}
        <div className="flex flex-col gap-4 max-h-[560px] overflow-y-auto pr-1 thin-scrollbar">
          {selectedSurah.ayahs.map((ayah) => {
            const isActive = ayah.number === activeAyah;
            return (
              <div
                key={ayah.number}
                ref={(el) => {
                  ayahRefs.current[ayah.number] = el;
                }}
                onClick={() => {
                  if (role === 'ustad') onSelectAyah(ayah.number);
                }}
                className={`rounded-xl p-4 sm:p-5 transition-all duration-200 border ${
                  role === 'ustad' ? 'cursor-pointer' : ''
                } ${
                  isActive
                    ? 'bg-gradient-to-b from-amber-50/90 to-emerald-50/60 dark:from-amber-950/35 dark:to-emerald-950/55 border-amber-500/50 dark:border-amber-400/60 shadow-[0_8px_20px_-6px_rgba(217,119,6,0.18)] dark:shadow-[0_10px_24px_-6px_rgba(245,158,11,0.22)] ring-1 ring-amber-400/40'
                    : 'bg-white/45 dark:bg-emerald-950/35 border-amber-900/10 dark:border-emerald-400/15 hover:bg-white/80 dark:hover:bg-emerald-950/65'
                }`}
              >
                {/* Verse Header Strip */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono-tabular font-semibold text-emerald-900 dark:text-emerald-300">
                      {selectedSurah.id}:{ayah.number}
                    </span>
                    {isActive && (
                      <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                        · Active Recitation Focus
                      </span>
                    )}
                  </div>
                  {role === 'ustad' && !isActive && (
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 hover:text-emerald-800 dark:hover:text-emerald-300">
                      Click to focus Ayah
                    </span>
                  )}
                </div>

                {/* Arabic Script RTL with Tajweed segments */}
                <p
                  dir="rtl"
                  lang="ar"
                  style={{ fontSize: `${arabicFontPx}px`, lineHeight: 2.25 }}
                  className="font-quran text-right text-slate-900 dark:text-amber-50/95 select-text"
                >
                  {ayah.segments.map((seg, idx) => (
                    <span
                      key={idx}
                      title={tajweedEnabled && seg.hint ? seg.hint : undefined}
                      className={tajweedEnabled ? RULE_COLOR_MAP[seg.rule] : 'text-slate-900 dark:text-amber-50/95'}
                    >
                      {seg.text}
                    </span>
                  ))}
                  <GoldenVerseEndMarker arabicNumber={ayah.arabicNumber} />
                </p>

                {/* Translation Output */}
                {translationLang !== 'none' && (
                  <div className="mt-3 pt-3 border-t border-amber-900/10 dark:border-amber-400/15">
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {translationLang === 'en' ? ayah.translationEn : ayah.translationBn}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
