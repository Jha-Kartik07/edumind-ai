import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Edit3, RefreshCw, LogOut } from 'lucide-react';
import type {
  AcademicAnalysisData,
  AcademicProfileData,
  DashboardTab,
  TutorMessageData,
} from '../types/academic';
import { formatMarks, formatPercentage, getPerformanceBand } from '../utils/academic';
import { TutorPanel } from './TutorPanel';

interface DashboardViewProps {
  studentName: string;
  profile: AcademicProfileData;
  analysis: AcademicAnalysisData | null;
  messages: TutorMessageData[];
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  isDemoMode: boolean;
  isPracticeMode?: boolean;
  isAnalyzing: boolean;
  analysisError: string | null;
  isTutorSending: boolean;
  tutorError: string | null;
  onEditMarks: () => void;
  onRegenerateAnalysis: () => void;
  onSendTutorQuestion: (question: string, subject: string) => Promise<void>;
  onExitDemoOrPractice?: () => void;
  onSignOut?: () => void;
}

const TABS: { id: DashboardTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'subjects', label: 'Subjects' },
  { id: 'analysis', label: 'AI Analysis' },
  { id: 'plan', label: 'Study Plan' },
  { id: 'tutor', label: 'Tutor' },
];

export function DashboardView({
  studentName,
  profile,
  analysis,
  messages,
  activeTab,
  onTabChange,
  isDemoMode,
  isPracticeMode = false,
  isAnalyzing,
  analysisError,
  isTutorSending,
  tutorError,
  onEditMarks,
  onRegenerateAnalysis,
  onSendTutorQuestion,
  onExitDemoOrPractice,
  onSignOut,
}: DashboardViewProps) {
  const gapToTarget = Number((profile.targetPercentage - profile.overallPercentage).toFixed(2));
  const chartData = profile.examRecords.map((rec) => {
    const band = getPerformanceBand(rec.percentage);
    return {
      subject: rec.subjectName,
      percentage: rec.percentage,
      scoreLabel: `${formatMarks(rec.obtainedMarks)}/${formatMarks(rec.maxMarks)}`,
      examName: rec.examName,
      color:
        band.tone === 'nominal'
          ? '#059669'
          : band.tone === 'focus'
          ? '#0F4C81'
          : '#DC2626',
    };
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Clearly Labeled Demonstration or Practice Banner */}
      {isDemoMode && (
        <div
          role="region"
          aria-label="Demonstration mode notice"
          className="bg-[#FEF3C7] border-b border-[#FCD34D] px-6 py-2.5"
        >
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[#78350F]">
            <span>
              <strong>Demonstration Preview — Sample Data Only.</strong> These illustrative marks are not from any real student account and are never saved.
            </span>
            {onExitDemoOrPractice && (
              <button
                type="button"
                onClick={onExitDemoOrPractice}
                className="font-semibold underline hover:text-[#451A03] cursor-pointer whitespace-nowrap"
              >
                Exit Demonstration Preview
              </button>
            )}
          </div>
        </div>
      )}

      {!isDemoMode && isPracticeMode && (
        <div className="bg-[#EFF6FF] border-b border-[#BFDBFE] px-6 py-2.5">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[#1E3A8A]">
            <span>
              <strong>Session Preview · Not Saved to Cloud.</strong> Your entered marks and report are kept only for this browser session. Sign in to save privately.
            </span>
            {onExitDemoOrPractice && (
              <button
                type="button"
                onClick={onExitDemoOrPractice}
                className="font-semibold underline hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
              >
                Return to Sign In
              </button>
            )}
          </div>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <span
            className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            EduMind AI
          </span>

          <nav aria-label="Dashboard sections" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onTabChange(t.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === t.id
                    ? 'border-[#0F4C81] text-[#0F172A]'
                    : 'border-transparent hover:text-[#0F172A]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={isDemoMode ? onExitDemoOrPractice : onEditMarks}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F4C81] rounded-md hover:bg-[#0B3A63] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDemoMode ? (
              'Exit Preview'
            ) : (
              <>
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                Edit Marks
              </>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 sm:py-10">
        {/* Student Context Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs text-[#64748B] mb-1">
              <span>{profile.className}</span>
              <span aria-hidden="true"> · </span>
              <span>{profile.board}</span>
              <span aria-hidden="true"> · </span>
              <span>Session {profile.session}</span>
              <span aria-hidden="true"> · </span>
              <span>{isDemoMode ? 'Sample Profile' : 'Verified Student Marks'}</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              {isDemoMode ? 'Sample Academic Dashboard' : `${studentName}'s Academic Dashboard`}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!isDemoMode && (
              <button
                type="button"
                onClick={onRegenerateAnalysis}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#CBD5E1] text-xs font-medium text-[#0F172A] rounded-md hover:bg-[#F1F5F9] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {isAnalyzing ? 'Analyzing...' : 'Regenerate Analysis'}
              </button>
            )}
            {!isDemoMode && !isPracticeMode && onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Sign Out
              </button>
            )}
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="md:hidden mb-6">
          <div className="grid grid-cols-5 gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onTabChange(t.id)}
                className={`px-1 py-2 text-[11px] font-medium rounded-md transition-colors text-center whitespace-nowrap cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#475569]'
                }`}
              >
                {t.id === 'analysis' ? 'Analysis' : t.id === 'plan' ? 'Plan' : t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Errors or Stale Notice */}
        {analysisError && (
          <div
            role="alert"
            className="mb-6 p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-md flex flex-wrap items-center justify-between gap-3 text-sm text-[#991B1B]"
          >
            <span>{analysisError}</span>
            {!isDemoMode && (
              <button
                type="button"
                onClick={onRegenerateAnalysis}
                className="text-xs font-semibold underline cursor-pointer whitespace-nowrap"
              >
                Retry Analysis
              </button>
            )}
          </div>
        )}

        {!isDemoMode && profile.analysisStatus === 'stale' && analysis && (
          <div className="mb-6 p-4 bg-[#FFFBEB] border border-[#FDE68A] rounded-md flex flex-wrap items-center justify-between gap-3 text-xs text-[#92400E]">
            <span>
              Your marks were updated after the last AI report. Regenerate to sync your analysis with the latest scores.
            </span>
            <button
              type="button"
              onClick={onRegenerateAnalysis}
              disabled={isAnalyzing}
              className="font-semibold underline cursor-pointer whitespace-nowrap"
            >
              Regenerate Now
            </button>
          </div>
        )}

        {/* 4-Column KPI Row */}
        <section
          aria-label="Key academic figures"
          className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden mb-8"
        >
          <div className="p-5 sm:p-6 border-b border-r border-[#E2E8F0] lg:border-b-0">
            <p className="text-xs text-[#64748B] mb-1.5">Overall Percentage</p>
            <p className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#0F172A]">
              {formatPercentage(profile.overallPercentage)}
            </p>
            <p className="text-xs text-[#475569] mt-1">
              {getPerformanceBand(profile.overallPercentage).label}
            </p>
          </div>

          <div className="p-5 sm:p-6 border-b border-[#E2E8F0] lg:border-b-0 lg:border-r">
            <p className="text-xs text-[#64748B] mb-1.5">Total Marks</p>
            <p className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#0F172A]">
              {formatMarks(profile.totalObtainedMarks)}
              <span className="text-base text-[#64748B] font-normal">
                {' '}/ {formatMarks(profile.totalMaxMarks)}
              </span>
            </p>
            <p className="text-xs text-[#475569] mt-1">
              {profile.examRecords.length} subjects recorded
            </p>
          </div>

          <div className="p-5 sm:p-6 border-r border-[#E2E8F0]">
            <p className="text-xs text-[#64748B] mb-1.5">Target Percentage</p>
            <p className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#0F4C81]">
              {formatPercentage(profile.targetPercentage)}
            </p>
            <p className="text-xs text-[#475569] mt-1 tabular-nums">
              {gapToTarget > 0
                ? `${gapToTarget.toFixed(2)}% to go`
                : 'Target achieved'}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs text-[#64748B] mb-1.5">Daily Study Goal</p>
            <p className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#0F172A]">
              {profile.dailyStudyHours}h
            </p>
            <p className="text-xs text-[#475569] mt-1 tabular-nums">
              {(profile.dailyStudyHours * 7).toFixed(1).replace(/\.0$/, '')} hrs / week
            </p>
          </div>
        </section>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <section className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-lg p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-[#0F172A]">Subject Score Breakdown</h2>
                  <p className="text-xs text-[#64748B]">
                    Dashed line marks your {formatPercentage(profile.targetPercentage)} target · Green ≥80% · Blue 60–79% · Red &lt;60%
                  </p>
                </div>
              </div>

              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 16, right: 16, left: -12, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="subject"
                      tick={{ fontSize: 12, fill: '#475569' }}
                      tickLine={false}
                      axisLine={{ stroke: '#CBD5E1' }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 12, fill: '#64748B' }}
                      tickLine={false}
                      axisLine={false}
                      unit="%"
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(15, 76, 129, 0.06)' }}
                      formatter={(val: unknown, _name: unknown, props: { payload?: { scoreLabel?: string; examName?: string } }) => [
                        `${Number(val).toFixed(2)}% (${props.payload?.scoreLabel ?? ''})`,
                        props.payload?.examName ?? 'Score',
                      ]}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    />
                    <ReferenceLine
                      y={profile.targetPercentage}
                      stroke="#0F4C81"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                    />
                    <Bar dataKey="percentage" radius={[4, 4, 0, 0]} maxBarSize={52}>
                      {chartData.map((entry) => (
                        <Cell key={entry.subject} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-lg p-6 flex flex-col">
              <h2 className="text-lg font-semibold text-[#0F172A] mb-3">
                {isDemoMode ? 'Sample Analysis Summary' : 'AI Academic Summary'}
              </h2>

              {isAnalyzing ? (
                <div className="flex-1 flex items-center justify-center py-10 text-sm text-[#64748B]">
                  Generating analysis strictly from your submitted marks...
                </div>
              ) : analysis ? (
                <div className="space-y-5 flex-1">
                  <p className="text-sm text-[#334155] leading-relaxed">{analysis.summary}</p>

                  {analysis.actionSteps.length > 0 && (
                    <div className="pt-4 border-t border-[#E2E8F0]">
                      <h3 className="text-xs font-semibold text-[#0F172A] mb-2.5">
                        Immediate Priorities
                      </h3>
                      <ul className="space-y-2 text-xs text-[#475569] leading-relaxed">
                        {analysis.actionSteps.slice(0, 3).map((step, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="font-mono text-[#0F4C81] shrink-0">0{i + 1}.</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onTabChange('analysis')}
                      className="text-xs font-semibold text-[#0F4C81] hover:underline cursor-pointer"
                    >
                      Open full AI analysis →
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-start justify-center py-6 space-y-3">
                  <p className="text-sm text-[#475569]">
                    No AI analysis has been saved for this profile yet.
                  </p>
                  <button
                    type="button"
                    onClick={onRegenerateAnalysis}
                    disabled={isAnalyzing}
                    className="px-4 py-2 bg-[#0F4C81] text-white text-xs font-semibold rounded-md hover:bg-[#0B3A63] cursor-pointer"
                  >
                    Generate AI Analysis
                  </button>
                </div>
              )}
            </section>
          </div>
        )}

        {/* SUBJECTS TAB */}
        {activeTab === 'subjects' && (
          <div className="space-y-8">
            <section className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#0F172A]">Examination Records</h2>
                  <p className="text-xs text-[#64748B]">
                    {isDemoMode
                      ? 'Sample records shown for demonstration only.'
                      : 'Calculated directly from your submitted marks.'}
                  </p>
                </div>
                {!isDemoMode && (
                  <button
                    type="button"
                    onClick={onEditMarks}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#CBD5E1] rounded-md text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    Edit Marks
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                    <tr className="text-xs font-semibold text-[#475569]">
                      <th className="py-3 px-6">Subject</th>
                      <th className="py-3 px-4">Exam Name</th>
                      <th className="py-3 px-4 text-right">Obtained</th>
                      <th className="py-3 px-4 text-right">Total Max</th>
                      <th className="py-3 px-4 text-right">Percentage</th>
                      <th className="py-3 px-6">Standing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-sm">
                    {profile.examRecords.map((rec) => {
                      const band = getPerformanceBand(rec.percentage);
                      return (
                        <tr key={rec.subjectName}>
                          <td className="py-3.5 px-6 font-medium text-[#0F172A]">{rec.subjectName}</td>
                          <td className="py-3.5 px-4 text-[#475569]">{rec.examName}</td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0F172A]">
                            {formatMarks(rec.obtainedMarks)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#475569]">
                            {formatMarks(rec.maxMarks)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-[#0F172A]">
                            {formatPercentage(rec.percentage)}
                          </td>
                          <td
                            className={`py-3.5 px-6 text-xs font-semibold ${
                              band.tone === 'nominal'
                                ? 'text-[#059669]'
                                : band.tone === 'focus'
                                ? 'text-[#D97706]'
                                : 'text-[#DC2626]'
                            }`}
                          >
                            {band.label}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-[#F8FAFC] border-t border-[#CBD5E1]">
                    <tr className="text-sm font-semibold text-[#0F172A]">
                      <td className="py-3.5 px-6" colSpan={2}>Overall Total</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        {formatMarks(profile.totalObtainedMarks)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        {formatMarks(profile.totalMaxMarks)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0F4C81]">
                        {formatPercentage(profile.overallPercentage)}
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#475569]">
                        {isDemoMode ? 'Sample' : 'Verified'}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white border border-[#E2E8F0] rounded-lg p-6">
              <div>
                <h3 className="text-xs font-semibold text-[#475569] mb-2">Difficult Subjects</h3>
                <p className="text-sm text-[#0F172A]">
                  {profile.difficultSubjects.length ? profile.difficultSubjects.join(', ') : 'None listed'}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#475569] mb-2">Strongest Subjects</h3>
                <p className="text-sm text-[#0F172A]">
                  {profile.strongestSubjects.length ? profile.strongestSubjects.join(', ') : 'None listed'}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#475569] mb-2">Difficult Chapters</h3>
                <p className="text-sm text-[#0F172A]">
                  {profile.difficultChapters || 'None specified'}
                </p>
              </div>
            </section>
          </div>
        )}

        {/* AI ANALYSIS TAB */}
        {activeTab === 'analysis' && (
          <div className="space-y-8">
            {!analysis ? (
              <div className="bg-white border border-[#E2E8F0] rounded-lg p-10 text-center">
                <h2 className="text-lg font-semibold text-[#0F172A] mb-2">
                  Analysis ready to generate
                </h2>
                <p className="text-sm text-[#475569] mb-5 max-w-md mx-auto">
                  Click below to run AI Academic Analysis strictly against your verified marks.
                </p>
                <button
                  type="button"
                  onClick={onRegenerateAnalysis}
                  disabled={isAnalyzing}
                  className="px-5 py-2.5 bg-[#0F4C81] text-white text-sm font-semibold rounded-md hover:bg-[#0B3A63] disabled:opacity-60 cursor-pointer"
                >
                  {isAnalyzing ? 'Generating...' : 'Generate AI Analysis'}
                </button>
              </div>
            ) : (
              <>
                <section className="bg-white border border-[#E2E8F0] rounded-lg p-6">
                  <h2 className="text-lg font-semibold text-[#0F172A] mb-2">Diagnostic Summary</h2>
                  <p className="text-sm text-[#334155] leading-relaxed mb-6">{analysis.summary}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-[#E2E8F0]">
                    <div>
                      <h3 className="text-xs font-semibold text-[#059669] mb-3">Strengths</h3>
                      <ul className="space-y-2 text-sm text-[#334155]">
                        {analysis.strengths.map((s, idx) => (
                          <li key={idx} className="leading-relaxed">• {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-[#DC2626] mb-3">Priority Areas</h3>
                      <ul className="space-y-2 text-sm text-[#334155]">
                        {analysis.weakAreas.map((w, idx) => (
                          <li key={idx} className="leading-relaxed">• {w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>

                <section className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#E2E8F0]">
                    <h2 className="text-lg font-semibold text-[#0F172A]">Subject-by-Subject Strategy</h2>
                  </div>
                  <div className="divide-y divide-[#E2E8F0]">
                    {analysis.subjectPlans.map((plan) => (
                      <div key={plan.subject} className="p-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="max-w-2xl">
                          <div className="flex flex-wrap items-baseline gap-2 mb-1">
                            <h3 className="text-base font-semibold text-[#0F172A]">{plan.subject}</h3>
                            <span className="text-xs text-[#64748B]">· {plan.priority}</span>
                            <span className="text-xs text-[#0F4C81] font-medium">· {plan.targetGain}</span>
                          </div>
                          <p className="text-sm text-[#475569] leading-relaxed">{plan.strategy}</p>
                        </div>
                        <div className="flex md:flex-col items-baseline md:items-end gap-3 md:gap-1 shrink-0 font-mono tabular-nums">
                          <span className="text-lg font-semibold text-[#0F172A]">
                            {formatPercentage(plan.currentPercentage)}
                          </span>
                          <span className="text-xs text-[#64748B]">{plan.weeklyHours} hrs / wk</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="bg-white border border-[#E2E8F0] rounded-lg p-6">
                  <h2 className="text-lg font-semibold text-[#0F172A] mb-4">Action Checklist</h2>
                  <ol className="space-y-3 text-sm text-[#334155]">
                    {analysis.actionSteps.map((step, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="font-mono text-xs text-[#0F4C81] mt-0.5 shrink-0">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              </>
            )}
          </div>
        )}

        {/* STUDY PLAN TAB */}
        {activeTab === 'plan' && (
          <section className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0]">
              <h2 className="text-lg font-semibold text-[#0F172A]">Weekly Study Schedule</h2>
              <p className="text-xs text-[#64748B]">
                Structured around {profile.dailyStudyHours} hours per day toward {formatPercentage(profile.targetPercentage)}.
              </p>
            </div>
            {analysis && analysis.weeklySchedule.length > 0 ? (
              <div className="divide-y divide-[#E2E8F0]">
                {analysis.weeklySchedule.map((item) => (
                  <div
                    key={item.day}
                    className="px-6 py-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-baseline"
                  >
                    <div className="md:col-span-2 text-sm font-semibold text-[#0F172A]">
                      {item.day}
                    </div>
                    <div className="md:col-span-3 text-xs font-medium text-[#0F4C81]">
                      {item.focusSubjects}
                    </div>
                    <div className="md:col-span-5 text-sm text-[#475569]">
                      {item.task}
                    </div>
                    <div className="md:col-span-2 md:text-right font-mono text-xs tabular-nums text-[#64748B]">
                      {item.durationHours} hrs
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-sm text-[#64748B]">
                Generate your AI Academic Analysis to build a personalized 7-day study schedule.
              </div>
            )}
          </section>
        )}

        {/* TUTOR TAB */}
        {activeTab === 'tutor' && (
          <TutorPanel
            profile={profile}
            messages={messages}
            isDemoMode={isDemoMode}
            onSendQuestion={onSendTutorQuestion}
            isSending={isTutorSending}
            error={tutorError}
          />
        )}
      </main>
    </div>
  );
}
