import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  Layers,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { SURAH_CATALOG } from '../data/quranData';
import { CourseCatalogItem, CourseConfig } from '../types/classroom';

interface AllCoursesModalProps {
  open: boolean;
  courses: CourseCatalogItem[];
  activeCourseTitle: string;
  courseConfig: CourseConfig;
  onClose: () => void;
  onSelectCourseForClassroom: (course: CourseCatalogItem) => void;
  onEnrollCourse: (course: CourseCatalogItem) => void;
}

const CATEGORY_FILTERS = ['All', 'Tilawat', 'Hifz', 'Tajweed', 'Qaida', 'Maqam'] as const;

export const AllCoursesModal: React.FC<AllCoursesModalProps> = ({
  open,
  courses,
  activeCourseTitle,
  courseConfig,
  onClose,
  onSelectCourseForClassroom,
  onEnrollCourse,
}) => {
  const [category, setCategory] =
    useState<(typeof CATEGORY_FILTERS)[number]>('All');

  const visibleCourses = useMemo(() => {
    const activeOnly = courses.filter((c) => c.isActive);
    if (category === 'All') return activeOnly;
    return activeOnly.filter((c) => c.category === category);
  }, [courses, category]);

  if (!open) return null;

  const acceptedMethods =
    courseConfig.singlePaymentMethodOnly && courseConfig.primaryPaymentMethod
      ? courseConfig.primaryPaymentMethod === 'card'
        ? 'Bank/Card'
        : courseConfig.primaryPaymentMethod.toUpperCase()
      : [
          courseConfig.paymentMethods.bkashEnabled && 'bKash',
          courseConfig.paymentMethods.nagadEnabled && 'Nagad',
          courseConfig.paymentMethods.rocketEnabled && 'Rocket',
          courseConfig.paymentMethods.cardEnabled && 'Bank/Card',
        ]
          .filter(Boolean)
          .join(' · ') || 'Open Access';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-emerald-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-courses-modal-title"
    >
      <div className="surface-3d w-full max-w-5xl rounded-2xl overflow-hidden dark:border-emerald-400/20 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 id="all-courses-modal-title" className="text-base sm:text-lg font-bold truncate">
                MoktabAcademy — All Courses
              </h2>
              <p className="text-xs text-emerald-100/90 truncate">
                Accepted: {acceptedMethods} · Choose a course to join live or enroll
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white transition-colors shrink-0"
            aria-label="Close All Courses"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filter Strip */}
        <div className="px-5 sm:px-6 py-3 bg-[#F6F9F7] dark:bg-[#081511] border-b border-slate-200 dark:border-emerald-400/15 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_FILTERS.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-emerald-900 dark:bg-emerald-700 text-white shadow-xs'
                      : 'bg-white dark:bg-[#0D211B] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-emerald-400/20 hover:bg-emerald-50 dark:hover:bg-emerald-950/60'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-mono-tabular font-semibold text-slate-600 dark:text-slate-300">
            {visibleCourses.length} Course{visibleCourses.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Courses Grid */}
        <div className="p-5 sm:p-6 overflow-y-auto thin-scrollbar grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleCourses.map((course) => {
            const isCurrent =
              course.title.toLowerCase() === activeCourseTitle.toLowerCase();
            const surahMeta = SURAH_CATALOG.find(
              (s) => s.id === course.featuredSurahId
            );

            return (
              <article
                key={course.id}
                className={`rounded-2xl p-4 border flex flex-col justify-between gap-4 transition-all ${
                  isCurrent
                    ? 'bg-gradient-to-b from-emerald-50/90 to-white dark:from-emerald-950/70 dark:to-[#091813] border-emerald-500/60 ring-1 ring-emerald-500/30 shadow-md'
                    : 'bg-white dark:bg-[#091813] border-slate-200 dark:border-emerald-400/20 hover:border-emerald-400/50 hover:shadow-md'
                }`}
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 border border-amber-300/60 dark:border-amber-500/30 text-[10px] font-bold uppercase tracking-wider">
                      {course.category} · {course.level}
                    </span>
                    {isCurrent && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Active
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-emerald-950 dark:text-emerald-50 leading-snug">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {course.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 pt-1">
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>
                        Focus:{' '}
                        <strong className="text-emerald-950 dark:text-emerald-200">
                          {surahMeta
                            ? `${surahMeta.id}. ${surahMeta.name}`
                            : `Surah ${course.featuredSurahId}`}
                        </strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span>{course.schedule}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span>
                        {course.enrolledCount} Enrolled · {course.instructorName}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-emerald-400/15 flex flex-col gap-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-base font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100">
                      ৳{course.priceBdt}{' '}
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        / ${course.priceUsd}
                      </span>
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold uppercase">
                      {course.billingCycle}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCourseForClassroom(course);
                        onClose();
                      }}
                      className="btn-3d-tactile px-2.5 py-2 rounded-xl text-xs font-semibold text-emerald-950 dark:text-emerald-100 flex items-center justify-center gap-1"
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>Open Class</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onEnrollCourse(course);
                        onClose();
                      }}
                      className="btn-3d-emerald px-2.5 py-2 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Enroll &amp; Pay</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Footer note */}
        <div className="px-5 sm:px-6 py-3 bg-[#FAF8F5] dark:bg-[#081511] border-t border-slate-200 dark:border-emerald-400/15 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 shrink-0">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>
              Unpaid students can also start with <strong>Free Preview</strong> and watch selected lessons.
            </span>
          </span>
          <span className="font-mono-tabular text-[11px] font-semibold">
            MoktabAcademy · {acceptedMethods}
          </span>
        </div>
      </div>
    </div>
  );
};
