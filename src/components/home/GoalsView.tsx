import React, { useState, useEffect } from 'react';
import {
  Target,
  Timer,
  Image as ImageIcon,
  Clock,
  Sparkles,
  BarChart3,
  TrendingUp,
  Calendar,
  ArrowLeft,
} from 'lucide-react';
import {
  getFocusTargetConfig,
  setFocusTargetGoal,
  getFocusTimerLogs,
  getDailyMcqGoal,
  setDailyMcqGoalValue,
  getDailyImageQGoal,
  setDailyImageQGoalValue,
  getPracticeLogs,
  logTodayPracticeCount,
  formatLogDateLabel,
  formatDurationWords,
  GOALS_UPDATED_EVENT,
} from '../../utils/studyGoalsStore';
import { useAutoSectionTour, TourTriggerButton } from '../common/ProductTour';

interface GoalsViewProps {
  onBackToHome: () => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({ onBackToHome }) => {
  const [focusConfig, setFocusConfig] = useState(getFocusTargetConfig());
  const [focusTimerLogs, setFocusTimerLogs] = useState<Record<string, number>>(() => getFocusTimerLogs());
  const [dailyMcqGoal, setDailyMcqGoal] = useState<number>(() => getDailyMcqGoal());
  const [dailyImageQGoal, setDailyImageQGoal] = useState<number>(() => getDailyImageQGoal());
  const [mcqLogs, setMcqLogs] = useState(() => getPracticeLogs('mcq'));
  const [imageQLogs, setImageQLogs] = useState(() => getPracticeLogs('image'));

  const [dailyMcqDraft, setDailyMcqDraft] = useState<string>(String(dailyMcqGoal));
  const [dailyImageQDraft, setDailyImageQDraft] = useState<string>(String(dailyImageQGoal));

  const [showGraph, setShowGraph] = useState<boolean>(true);
  const [graphFilter, setGraphFilter] = useState<'today' | 'week' | 'month' | 'calendar'>('week');
  const todayKey = new Date().toISOString().split('T')[0];
  const defaultWeekAgoKey = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toISOString().split('T')[0];
  })();
  const [customFromDate, setCustomFromDate] = useState<string>(defaultWeekAgoKey);
  const [customToDate, setCustomToDate] = useState<string>(todayKey);

  const todayMcqDone = mcqLogs[todayKey]?.completed ?? 0;
  const todayImageQDone = imageQLogs[todayKey]?.completed ?? 0;

  useAutoSectionTour('goals');

  useEffect(() => {
    const onTourStep = (e: Event) => {
      const detail = (e as CustomEvent<{ sectionId: string; stepId: string }>).detail;
      if (detail?.sectionId === 'goals' && detail?.stepId === 'track-progress') {
        setShowGraph(true);
      }
    };
    window.addEventListener('achiev_tour_step_change', onTourStep);
    return () => window.removeEventListener('achiev_tour_step_change', onTourStep);
  }, []);

  useEffect(() => {
    const syncGoals = () => {
      setFocusConfig(getFocusTargetConfig());
      setFocusTimerLogs(getFocusTimerLogs());
      setDailyMcqGoal(getDailyMcqGoal());
      setDailyImageQGoal(getDailyImageQGoal());
      setMcqLogs(getPracticeLogs('mcq'));
      setImageQLogs(getPracticeLogs('image'));
    };
    window.addEventListener(GOALS_UPDATED_EVENT, syncGoals);
    window.addEventListener('storage', syncGoals);
    return () => {
      window.removeEventListener(GOALS_UPDATED_EVENT, syncGoals);
      window.removeEventListener('storage', syncGoals);
    };
  }, []);

  const handleUpdateFocusTarget = (h: number, m: number) => {
    setFocusTargetGoal(h, m);
    setFocusConfig(getFocusTargetConfig());
  };

  const handleUpdateDailyMcq = (target: number) => {
    const updated = setDailyMcqGoalValue(target);
    setDailyMcqGoal(updated);
    setMcqLogs(getPracticeLogs('mcq'));
  };

  const handleUpdateDailyImageQ = (target: number) => {
    const updated = setDailyImageQGoalValue(target);
    setDailyImageQGoal(updated);
    setImageQLogs(getPracticeLogs('image'));
  };

  const handleLogTodayMcq = (val: number) => {
    logTodayPracticeCount('mcq', val, dailyMcqGoal);
    setMcqLogs(getPracticeLogs('mcq'));
  };

  const handleLogTodayImageQ = (val: number) => {
    logTodayPracticeCount('image', val, dailyImageQGoal);
    setImageQLogs(getPracticeLogs('image'));
  };

  // Build filtered date range & chart data for focus timer logs
  const buildFilteredLogEntries = (): Array<[string, number]> => {
    const now = new Date();
    const toKey = (d: Date) => d.toISOString().split('T')[0];

    if (graphFilter === 'today') {
      return [[todayKey, focusTimerLogs[todayKey] || 0]];
    }

    if (graphFilter === 'week') {
      const days: Array<[string, number]> = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const k = toKey(d);
        days.push([k, focusTimerLogs[k] || 0]);
      }
      return days;
    }

    if (graphFilter === 'month') {
      const days: Array<[string, number]> = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const k = toKey(d);
        days.push([k, focusTimerLogs[k] || 0]);
      }
      return days;
    }

    // Custom calendar range (from customFromDate to customToDate)
    const startStr = customFromDate <= customToDate ? customFromDate : customToDate;
    const endStr = customFromDate <= customToDate ? customToDate : customFromDate;
    const start = new Date(`${startStr}T00:00:00`);
    const end = new Date(`${endStr}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return [[todayKey, focusTimerLogs[todayKey] || 0]];
    }
    const days: Array<[string, number]> = [];
    const cur = new Date(start);
    let safety = 0;
    while (cur <= end && safety < 90) {
      const k = toKey(cur);
      days.push([k, focusTimerLogs[k] || 0]);
      cur.setDate(cur.getDate() + 1);
      safety++;
    }
    return days;
  };

  const logEntries = buildFilteredLogEntries();
  const totalFilteredSecs = logEntries.reduce((sum, [, secs]) => sum + (secs || 0), 0);
  const totalFilteredHours = (totalFilteredSecs / 3600).toFixed(2);
  const maxLogSecs = Math.max(3600, (focusConfig.hours * 3600) + (focusConfig.minutes * 60), ...logEntries.map(([, secs]) => secs));

  return (
    <div className="themed-workspace-surface flex-1 h-[calc(100dvh-44px)] max-h-full w-full overflow-y-auto custom-scrollbar p-4 sm:p-6 space-y-6">
      {/* Header with Back Button & Toggle Graph Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-[#382518]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToHome}
            className="p-2 rounded-xl bg-stone-100 dark:bg-[#231912] hover:bg-stone-200 text-stone-700 dark:text-stone-200 cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-amber-600/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-base sm:text-lg text-stone-900 dark:text-[#efe4d4] leading-tight">
                Study Goals &amp; Focus Tracker
              </h1>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Manage daily targets, MCQ practice counts, and deep focus time analytics.
              </p>
            </div>
          </div>
        </div>

        {/* Toggle Graph Button & Tour Trigger in Top Right */}
        <div className="flex items-center gap-2">
          <TourTriggerButton sectionId="goals" />
          <button
            type="button"
            onClick={() => setShowGraph((prev) => !prev)}
            className="themed-accent-btn px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-xs transition-all"
          >
            <BarChart3 className="w-4 h-4" />
            <span>{showGraph ? 'Hide Focus Graph' : 'Show Focus Graph'}</span>
          </button>
        </div>
      </div>

      {/* Focus Timer Graph Section (Toggleable) */}
      {showGraph && (
        <div
          data-tour="goals-track-progress"
          className="p-5 rounded-2xl bg-white dark:bg-[#1a120d] border border-stone-200 dark:border-[#382518] space-y-4 shadow-sm animate-in fade-in duration-200"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200">
                Daily Focus Hours Graph
              </h3>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/12 text-amber-700 dark:text-amber-300 text-[11px] font-mono font-bold">
                Total: {totalFilteredHours} hrs ({formatDurationWords(totalFilteredSecs)})
              </span>
            </div>

            {/* Filter Pills: Today, This Week, This Month, Calendar Range */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'today', label: 'Today' },
                  { id: 'week', label: 'This Week' },
                  { id: 'month', label: 'This Month' },
                  { id: 'calendar', label: 'Calendar' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGraphFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                    graphFilter === tab.id
                      ? 'bg-amber-700 text-white shadow-2xs'
                      : 'bg-stone-100 dark:bg-[#231912] text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-[#2e2017]'
                  }`}
                >
                  {tab.id === 'calendar' && <Calendar className="w-3 h-3" />}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Calendar Date Range Picker */}
          {graphFilter === 'calendar' && (
            <div className="p-3 rounded-xl bg-stone-50 dark:bg-[#140e0a] border border-stone-200 dark:border-[#352317] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" />
                  <span>Select Date Range:</span>
                </span>
                <input
                  type="date"
                  value={customFromDate}
                  onChange={(e) => setCustomFromDate(e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-stone-300 dark:border-[#3b281a] bg-white dark:bg-[#1d140e] text-xs font-mono text-stone-800 dark:text-stone-100 outline-none"
                />
                <span className="text-stone-400">to</span>
                <input
                  type="date"
                  value={customToDate}
                  onChange={(e) => setCustomToDate(e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-stone-300 dark:border-[#3b281a] bg-white dark:bg-[#1d140e] text-xs font-mono text-stone-800 dark:text-stone-100 outline-none"
                />
              </div>
              <div className="font-mono text-xs text-stone-700 dark:text-amber-300 font-bold">
                Studied from {formatLogDateLabel(customFromDate)} to {formatLogDateLabel(customToDate)}: {totalFilteredHours} hrs
              </div>
            </div>
          )}

          {/* Ultra-Thin Sleek Bar Chart with Y-Axis Hours Grid Lines */}
          <div className="relative h-48 w-full flex items-end gap-1.5 sm:gap-2 pt-6 pb-2 px-2 border-b border-stone-200 dark:border-[#2f2015] overflow-x-auto custom-scrollbar">
            {/* Horizontal Y-Axis Hour Grid Lines */}
            <div aria-hidden="true" className="absolute inset-x-0 inset-y-0 flex flex-col justify-between pointer-events-none opacity-20 dark:opacity-15 py-6 px-2 z-0">
              {[1, 0.75, 0.5, 0.25, 0].map((ratio, idx) => {
                const hourVal = ((maxLogSecs / 3600) * ratio).toFixed(1);
                return (
                  <div key={`grid-${idx}`} className="w-full flex items-center gap-2 border-b border-stone-400 dark:border-stone-500">
                    <span className="text-[8px] font-mono text-stone-500 dark:text-stone-400 -mt-2 bg-stone-100 dark:bg-[#1a120d] px-1 rounded">
                      {hourVal}h
                    </span>
                  </div>
                );
              })}
            </div>

            {logEntries.map(([dateKey, secs]) => {
              const hours = (secs || 0) / 3600;
              const pct = secs > 0 ? Math.min(100, Math.max(8, (secs / maxLogSecs) * 100)) : 4;
              const shortLabel = formatLogDateLabel(dateKey).split(',')[0] || dateKey.slice(5);

              return (
                <div
                  key={dateKey}
                  className="flex-1 min-w-[20px] flex flex-col items-center gap-1.5 h-full justify-end group z-10"
                >
                  <div className="text-[9px] font-mono text-stone-600 dark:text-stone-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {hours.toFixed(1)}h
                  </div>
                  <div
                    className={`w-[4px] sm:w-[5px] rounded-full transition-all ${
                      secs > 0
                        ? 'bg-amber-600 dark:bg-amber-500 hover:brightness-110 shadow-2xs'
                        : 'bg-stone-200 dark:bg-[#2c1f16]'
                    }`}
                    style={{ height: `${pct}%` }}
                    title={`${formatLogDateLabel(dateKey)}: ${hours.toFixed(2)} hrs (${formatDurationWords(secs || 0)})`}
                  />
                  <span className="text-[9px] font-mono text-stone-500 dark:text-stone-400 truncate max-w-full">
                    {shortLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Grid of Targets & Logs */}
      <div data-tour="goals-set-targets" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Daily Focus Target Configuration */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1a120d] border border-stone-200 dark:border-[#382518] space-y-4 shadow-sm">
          <div className="flex items-center gap-2 pb-2 border-b border-stone-200 dark:border-[#2f2015]">
            <Timer className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <h3 className="text-sm font-bold text-stone-800 dark:text-stone-200">
              Daily Focus Target
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-stone-50 dark:bg-[#140e0a] border border-stone-200 dark:border-[#352317] space-y-2">
              <label className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                Hours (0–24)
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[2, 4, 6, 8, 10].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => handleUpdateFocusTarget(h, focusConfig.minutes)}
                    className={`py-1.5 rounded-lg text-xs font-bold border text-center transition-all cursor-pointer ${
                      focusConfig.hours === h
                        ? 'bg-amber-700 text-white border-amber-800 shadow-2xs'
                        : 'bg-white dark:bg-[#1a120d] text-stone-700 dark:text-stone-300 border-stone-200 dark:border-[#352317] hover:border-amber-500'
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-stone-50 dark:bg-[#140e0a] border border-stone-200 dark:border-[#352317] space-y-2">
              <label className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                Minutes (0–59)
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {[0, 15, 30, 45].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleUpdateFocusTarget(focusConfig.hours, m)}
                    className={`py-1.5 rounded-lg text-xs font-bold border text-center transition-all cursor-pointer ${
                      focusConfig.minutes === m
                        ? 'bg-amber-700 text-white border-amber-800 shadow-2xs'
                        : 'bg-white dark:bg-[#1a120d] text-stone-700 dark:text-stone-300 border-stone-200 dark:border-[#352317] hover:border-amber-500'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-stone-500 dark:text-stone-400">
            Current Target: <strong className="text-stone-800 dark:text-stone-200">{focusConfig.hours}h {focusConfig.minutes}m</strong> per day.
          </p>
        </div>

        {/* Daily MCQ Targets */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1a120d] border border-stone-200 dark:border-[#382518] space-y-4 shadow-sm">
          <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-[#2f2015]">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h3 className="text-sm font-bold text-stone-800 dark:text-stone-200">
                Daily MCQ Target
              </h3>
            </div>
            <span className="text-xs font-bold font-mono text-amber-700 dark:text-amber-300">
              {dailyMcqGoal} Qs / day
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {[20, 40, 60, 80, 100].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleUpdateDailyMcq(q)}
                className={`py-1.5 rounded-lg text-xs font-bold border text-center transition-all cursor-pointer ${
                  dailyMcqGoal === q
                    ? 'bg-amber-700 text-white border-amber-800 shadow-2xs'
                    : 'bg-stone-50 dark:bg-[#140e0a] text-stone-700 dark:text-stone-300 border-stone-200 dark:border-[#352317] hover:border-amber-500'
                }`}
              >
                {q}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">Solved Today:</span>
            <input
              type="number"
              min={0}
              max={5000}
              value={todayMcqDone}
              onChange={(e) => handleLogTodayMcq(Number(e.target.value))}
              className="w-24 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-right border border-stone-200 dark:border-[#382518] bg-stone-50 dark:bg-[#140e0a] text-stone-900 dark:text-stone-100 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Focus Timer Log History List */}
      <div
        data-tour="goals-review-adjust"
        className="p-5 rounded-2xl bg-white dark:bg-[#1a120d] border border-stone-200 dark:border-[#382518] space-y-4 shadow-sm"
      >
        <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-[#2f2015]">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <h3 className="text-sm font-bold text-stone-800 dark:text-stone-200">
              Daily Focus Timer Log History
            </h3>
          </div>
          <span className="text-xs font-mono text-stone-500 dark:text-stone-400">
            {Object.keys(focusTimerLogs).filter((k) => (focusTimerLogs[k] || 0) > 0).length} active days
          </span>
        </div>

        <div className="divide-y divide-stone-200 dark:divide-[#2e2015] rounded-xl bg-stone-50 dark:bg-[#140e0a] border border-stone-200 dark:border-[#352317] max-h-72 overflow-y-auto">
          {Object.entries(focusTimerLogs).filter(([, secs]) => (secs || 0) > 0).length === 0 ? (
            <div className="p-6 text-center text-xs text-stone-400 dark:text-stone-500">
              No daily focus timer records found yet.
            </div>
          ) : (
            Object.entries(focusTimerLogs)
              .filter(([, secs]) => (secs || 0) > 0)
              .sort(([a], [b]) => b.localeCompare(a))
              .map(([dateKey, secs]) => {
                const totalHours = (Math.max(0, Number(secs) || 0) / 3600).toFixed(2);
                return (
                  <div key={dateKey} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-stone-800 dark:text-stone-200 flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-stone-400" />
                      {formatLogDateLabel(dateKey)}
                    </span>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-300">
                      {totalHours} hrs ({formatDurationWords(secs)})
                    </span>
                  </div>
                );
              })
          )}
        </div>
      </div>
    </div>
  );
};
