import React, { useMemo, useState } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import {
  CompletedRecitation,
  StudentParticipant,
  StudentProgressPoint,
} from '../types/classroom';

interface StudentProgressChartProps {
  students: StudentParticipant[];
  completedList: CompletedRecitation[];
  liveStampCounts: {
    mashallah: number;
    madd: number;
    ghunnah: number;
    repeat: number;
  };
  isDarkMode?: boolean;
}

const BASELINE_7_SESSIONS: StudentProgressPoint[] = [
  {
    label: 'Day 1',
    recitations: 6,
    accuracy: 78,
    stampsTotal: 9,
    mashallahStamps: 3,
    maddStamps: 3,
    ghunnahStamps: 2,
    repeatStamps: 1,
  },
  {
    label: 'Day 2',
    recitations: 8,
    accuracy: 81,
    stampsTotal: 11,
    mashallahStamps: 4,
    maddStamps: 3,
    ghunnahStamps: 3,
    repeatStamps: 1,
  },
  {
    label: 'Day 3',
    recitations: 7,
    accuracy: 84,
    stampsTotal: 10,
    mashallahStamps: 5,
    maddStamps: 2,
    ghunnahStamps: 2,
    repeatStamps: 1,
  },
  {
    label: 'Day 4',
    recitations: 10,
    accuracy: 87,
    stampsTotal: 13,
    mashallahStamps: 6,
    maddStamps: 3,
    ghunnahStamps: 3,
    repeatStamps: 1,
  },
  {
    label: 'Day 5',
    recitations: 11,
    accuracy: 89,
    stampsTotal: 14,
    mashallahStamps: 8,
    maddStamps: 2,
    ghunnahStamps: 3,
    repeatStamps: 1,
  },
  {
    label: 'Day 6',
    recitations: 12,
    accuracy: 91,
    stampsTotal: 15,
    mashallahStamps: 9,
    maddStamps: 2,
    ghunnahStamps: 3,
    repeatStamps: 1,
  },
];

const EXTRA_PRIOR_SESSIONS: StudentProgressPoint[] = [
  {
    label: 'Wk -2 Mon',
    recitations: 4,
    accuracy: 71,
    stampsTotal: 8,
    mashallahStamps: 2,
    maddStamps: 2,
    ghunnahStamps: 2,
    repeatStamps: 2,
  },
  {
    label: 'Wk -2 Wed',
    recitations: 5,
    accuracy: 73,
    stampsTotal: 9,
    mashallahStamps: 2,
    maddStamps: 3,
    ghunnahStamps: 2,
    repeatStamps: 2,
  },
  {
    label: 'Wk -2 Fri',
    recitations: 5,
    accuracy: 75,
    stampsTotal: 8,
    mashallahStamps: 3,
    maddStamps: 2,
    ghunnahStamps: 2,
    repeatStamps: 1,
  },
  {
    label: 'Wk -1 Sun',
    recitations: 6,
    accuracy: 76,
    stampsTotal: 10,
    mashallahStamps: 3,
    maddStamps: 3,
    ghunnahStamps: 3,
    repeatStamps: 1,
  },
];

export const StudentProgressChart: React.FC<StudentProgressChartProps> = ({
  students,
  completedList,
  liveStampCounts,
  isDarkMode = false,
}) => {
  const [chartMode, setChartMode] = useState<'trends' | 'stamps'>('trends');
  const [range, setRange] = useState<'7d' | '14d'>('7d');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('all');

  const chartData = useMemo<StudentProgressPoint[]>(() => {
    const base =
      range === '14d'
        ? [...EXTRA_PRIOR_SESSIONS, ...BASELINE_7_SESSIONS]
        : [...BASELINE_7_SESSIONS];

    const studentIdx =
      selectedStudentId === 'all'
        ? -1
        : students.findIndex((s) => s.id === selectedStudentId);

    const studentFilteredCompletions =
      selectedStudentId === 'all'
        ? completedList
        : completedList.filter((c) => c.studentId === selectedStudentId);

    const scaleFactor = selectedStudentId === 'all' ? 1 : 0.28;
    const accuracyOffset =
      studentIdx === -1 ? 0 : ((studentIdx % 4) - 1) * 2;

    const scaledHistory = base.map((pt) => {
      const rec = Math.max(1, Math.round(pt.recitations * scaleFactor));
      const msh = Math.max(1, Math.round(pt.mashallahStamps * scaleFactor));
      const mad = Math.max(0, Math.round(pt.maddStamps * scaleFactor));
      const ghn = Math.max(0, Math.round(pt.ghunnahStamps * scaleFactor));
      const rpt = Math.max(0, Math.round(pt.repeatStamps * scaleFactor));
      return {
        ...pt,
        recitations: rec,
        accuracy: Math.min(99, Math.max(65, pt.accuracy + accuracyOffset)),
        mashallahStamps: msh,
        maddStamps: mad,
        ghunnahStamps: ghn,
        repeatStamps: rpt,
        stampsTotal: msh + mad + ghn + rpt,
      };
    });

    const todayRecitations =
      (selectedStudentId === 'all' ? 9 : 2) + studentFilteredCompletions.length;
    const todayMsh =
      (selectedStudentId === 'all' ? 7 : 2) + liveStampCounts.mashallah;
    const todayMad =
      (selectedStudentId === 'all' ? 2 : 1) + liveStampCounts.madd;
    const todayGhn =
      (selectedStudentId === 'all' ? 2 : 1) + liveStampCounts.ghunnah;
    const todayRpt = liveStampCounts.repeat;
    const todayTotalStamps = todayMsh + todayMad + todayGhn + todayRpt;
    const positiveRatio =
      todayTotalStamps > 0 ? todayMsh / todayTotalStamps : 0.85;
    const todayAccuracy = Math.min(
      99,
      Math.max(74, Math.round(86 + positiveRatio * 10 + accuracyOffset))
    );

    scaledHistory.push({
      label: 'Today (Live)',
      recitations: todayRecitations,
      accuracy: todayAccuracy,
      stampsTotal: todayTotalStamps,
      mashallahStamps: todayMsh,
      maddStamps: todayMad,
      ghunnahStamps: todayGhn,
      repeatStamps: todayRpt,
    });

    return scaledHistory;
  }, [range, selectedStudentId, students, completedList, liveStampCounts]);

  const avgAccuracy = useMemo(() => {
    const sum = chartData.reduce((acc, p) => acc + p.accuracy, 0);
    return Math.round(sum / Math.max(1, chartData.length));
  }, [chartData]);

  const totalRecitations = useMemo(
    () => chartData.reduce((acc, p) => acc + p.recitations, 0),
    [chartData]
  );

  const totalStamps = useMemo(
    () => chartData.reduce((acc, p) => acc + p.stampsTotal, 0),
    [chartData]
  );

  const gridStroke = isDarkMode ? '#1E3A30' : '#E2E8F0';
  const axisStroke = isDarkMode ? '#295043' : '#CBD5E1';
  const tickColor = isDarkMode ? '#94A3B8' : '#475569';
  const amberTickColor = isDarkMode ? '#FBBF24' : '#B45309';
  const amberAxisStroke = isDarkMode ? '#D97706' : '#FCD34D';
  const areaStrokeColor = isDarkMode ? '#34D399' : '#064E3B';

  return (
    <section
      aria-label="Student Progress Analytics"
      className="surface-3d rounded-2xl p-5 flex flex-col gap-4 border border-emerald-950/10 dark:border-emerald-400/15"
    >
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h2 className="text-base font-bold text-emerald-950 dark:text-emerald-100">
              Student Progress
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Recitation volume, Tajweed accuracy percentage, and Ustad feedback stamp frequency over time
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Chart View Mode */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20">
            <button
              type="button"
              onClick={() => setChartMode('trends')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                chartMode === 'trends'
                  ? 'bg-white dark:bg-emerald-900/70 text-emerald-950 dark:text-emerald-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Trends &amp; Accuracy
            </button>
            <button
              type="button"
              onClick={() => setChartMode('stamps')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 whitespace-nowrap ${
                chartMode === 'stamps'
                  ? 'bg-white dark:bg-emerald-900/70 text-emerald-950 dark:text-emerald-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <BarChart3 className="w-3 h-3" />
              <span>Feedback Stamps</span>
            </button>
          </div>

          {/* Student Filter */}
          <select
            aria-label="Filter progress chart by student"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20 text-xs font-semibold text-emerald-950 dark:text-emerald-100"
          >
            <option value="all" className="dark:bg-[#081511]">All Students (Class)</option>
            {students.map((st) => (
              <option key={st.id} value={st.id} className="dark:bg-[#081511]">
                {st.fullName}
              </option>
            ))}
          </select>

          {/* Timeframe Filter */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/20">
            <button
              type="button"
              onClick={() => setRange('7d')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                range === '7d'
                  ? 'bg-emerald-900 dark:bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              7 Days
            </button>
            <button
              type="button"
              onClick={() => setRange('14d')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                range === '14d'
                  ? 'bg-emerald-900 dark:bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              14 Days
            </button>
          </div>
        </div>
      </div>

      {/* Quick Summary Metrics Row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl p-3 bg-[#F6F9F7] dark:bg-emerald-950/40 border border-emerald-950/10 dark:border-emerald-400/20">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Total Recitations
          </span>
          <p className="text-lg font-bold font-mono-tabular text-emerald-950 dark:text-emerald-100 mt-0.5">
            {totalRecitations}
          </p>
        </div>
        <div className="rounded-xl p-3 bg-[#FAF8F5] dark:bg-amber-950/30 border border-amber-900/10 dark:border-amber-400/20">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Avg. Tajweed Accuracy
          </span>
          <p className="text-lg font-bold font-mono-tabular text-amber-800 dark:text-amber-300 mt-0.5">
            {avgAccuracy}%
          </p>
        </div>
        <div className="rounded-xl p-3 bg-slate-50 dark:bg-[#081511] border border-slate-200 dark:border-emerald-400/15">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Feedback Stamps
          </span>
          <p className="text-lg font-bold font-mono-tabular text-slate-900 dark:text-slate-100 mt-0.5">
            {totalStamps}
          </p>
        </div>
      </div>

      {/* Recharts Canvas */}
      <div className="w-full h-[290px] sm:h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === 'trends' ? (
            <ComposedChart
              data={chartData}
              margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="recitationGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={isDarkMode ? '#10B981' : '#065F46'} stopOpacity={isDarkMode ? 0.42 : 0.32} />
                  <stop offset="95%" stopColor={isDarkMode ? '#10B981' : '#065F46'} stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={{ stroke: axisStroke }}
              />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={{ stroke: axisStroke }}
                allowDecimals={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[50, 100]}
                unit="%"
                tick={{ fontSize: 11, fill: amberTickColor }}
                axisLine={{ stroke: amberAxisStroke }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#062C22',
                  border: '1px solid rgba(217, 119, 6, 0.45)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#FFFFFF',
                }}
                itemStyle={{ color: '#F8FAFC' }}
                labelStyle={{ color: '#FCD34D', fontWeight: 700 }}
              />
              <Legend
                wrapperStyle={{
                  fontSize: '12px',
                  paddingTop: '8px',
                  color: isDarkMode ? '#CBD5E1' : '#334155',
                }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="recitations"
                name="Recitations"
                stroke={areaStrokeColor}
                strokeWidth={2.2}
                fill="url(#recitationGrad)"
              />
              <Bar
                yAxisId="left"
                dataKey="stampsTotal"
                name="Feedback Stamps"
                fill={isDarkMode ? '#38BDF8' : '#2563EB'}
                radius={[4, 4, 0, 0]}
                barSize={18}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="accuracy"
                name="Accuracy (%)"
                stroke={isDarkMode ? '#FBBF24' : '#D97706'}
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: isDarkMode ? '#FBBF24' : '#D97706', strokeWidth: 1.5, stroke: isDarkMode ? '#050E0B' : '#FFF' }}
                activeDot={{ r: 5 }}
              />
            </ComposedChart>
          ) : (
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={{ stroke: axisStroke }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: tickColor }}
                axisLine={{ stroke: axisStroke }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#062C22',
                  border: '1px solid rgba(217, 119, 6, 0.45)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#FFFFFF',
                }}
                labelStyle={{ color: '#FCD34D', fontWeight: 700 }}
              />
              <Legend
                wrapperStyle={{
                  fontSize: '12px',
                  paddingTop: '8px',
                  color: isDarkMode ? '#CBD5E1' : '#334155',
                }}
              />
              <Bar
                dataKey="mashallahStamps"
                name="MashaAllah - Perfect"
                stackId="stamps"
                fill="#10B981"
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="ghunnahStamps"
                name="Apply Ghunnah"
                stackId="stamps"
                fill="#F59E0B"
              />
              <Bar
                dataKey="maddStamps"
                name="Lengthen Madd"
                stackId="stamps"
                fill="#EF4444"
              />
              <Bar
                dataKey="repeatStamps"
                name="Repeat Last Ayah"
                stackId="stamps"
                fill="#38BDF8"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
};
