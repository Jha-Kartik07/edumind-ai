import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Plus,
  X,
} from 'lucide-react';
import type { AcademicProfileData, ExamRecordInput, ValidatedExamRecord } from '../types/academic';
import {
  BOARD_OPTIONS,
  calculateMarksAndValidate,
  CLASS_OPTIONS,
  COMMON_SUBJECTS,
  EXAM_TYPES,
  formatMarks,
  formatPercentage,
  getPerformanceBand,
  normalizeSubjectName,
  SESSION_OPTIONS,
  syncExamRecordsWithSubjects,
  validateStep1,
  validateStep5,
} from '../utils/academic';

export interface IntakeSubmitPayload {
  className: string;
  board: string;
  session: string;
  subjects: string[];
  examRecords: ValidatedExamRecord[];
  totalMaxMarks: number;
  totalObtainedMarks: number;
  overallPercentage: number;
  difficultSubjects: string[];
  strongestSubjects: string[];
  difficultChapters: string;
  dailyStudyHours: number;
  targetPercentage: number;
}

interface AcademicIntakeFormProps {
  studentName: string;
  initialProfile?: AcademicProfileData | null;
  isEditing?: boolean;
  isPracticeMode?: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  onSubmit: (payload: IntakeSubmitPayload) => Promise<void>;
  onCancel?: () => void;
  onExitPractice?: () => void;
  onSignOut?: () => void;
}

const STEP_LABELS = [
  { id: 1, title: 'Class & Subjects' },
  { id: 2, title: 'Exam Marks' },
  { id: 3, title: 'Calculations' },
  { id: 4, title: 'Goals & Habits' },
  { id: 5, title: 'Review & Analyze' },
] as const;

export function AcademicIntakeForm({
  studentName,
  initialProfile = null,
  isEditing = false,
  isPracticeMode = false,
  isSubmitting,
  submitError,
  onSubmit,
  onCancel,
  onExitPractice,
  onSignOut,
}: AcademicIntakeFormProps) {
  const [step, setStep] = useState<number>(1);
  const [className, setClassName] = useState<string>(initialProfile?.className ?? '');
  const [board, setBoard] = useState<string>(initialProfile?.board ?? '');
  const [session, setSession] = useState<string>(initialProfile?.session ?? '');
  const [subjects, setSubjects] = useState<string[]>(initialProfile?.subjects ?? []);
  const [customSubject, setCustomSubject] = useState<string>('');

  const [examRecords, setExamRecords] = useState<ExamRecordInput[]>(() =>
    initialProfile
      ? initialProfile.examRecords.map((r) => ({
          subjectName: r.subjectName,
          examName: r.examName,
          maxMarks: String(r.maxMarks),
          obtainedMarks: String(r.obtainedMarks),
        }))
      : []
  );

  const [difficultSubjects, setDifficultSubjects] = useState<string[]>(
    initialProfile?.difficultSubjects ?? []
  );
  const [strongestSubjects, setStrongestSubjects] = useState<string[]>(
    initialProfile?.strongestSubjects ?? []
  );
  const [difficultChapters, setDifficultChapters] = useState<string>(
    initialProfile?.difficultChapters ?? ''
  );
  const [dailyStudyHours, setDailyStudyHours] = useState<string>(
    initialProfile ? String(initialProfile.dailyStudyHours) : ''
  );
  const [targetPercentage, setTargetPercentage] = useState<string>(
    initialProfile ? String(initialProfile.targetPercentage) : ''
  );

  const [showStep1Errors, setShowStep1Errors] = useState(false);
  const [showStep2Errors, setShowStep2Errors] = useState(false);
  const [showStep4Errors, setShowStep4Errors] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [step]);

  const step1Validation = useMemo(
    () => validateStep1({ className, board, session, subjects }),
    [className, board, session, subjects]
  );

  const marksCalculation = useMemo(
    () => calculateMarksAndValidate(examRecords, { requireExamName: true }),
    [examRecords]
  );

  const step5Validation = useMemo(
    () => validateStep5({ dailyStudyHours, targetPercentage, difficultChapters }),
    [dailyStudyHours, targetPercentage, difficultChapters]
  );

  const toggleSubject = (name: string) => {
    setSubjects((prev) => {
      const exists = prev.includes(name);
      const next = exists ? prev.filter((s) => s !== name) : prev.length < 20 ? [...prev, name] : prev;
      setExamRecords((curr) => syncExamRecordsWithSubjects(next, curr));
      if (exists) {
        setDifficultSubjects((d) => d.filter((s) => s !== name));
        setStrongestSubjects((s) => s.filter((x) => x !== name));
      }
      return next;
    });
  };

  const handleAddCustomSubject = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = normalizeSubjectName(customSubject);
    if (!cleaned) return;
    if (subjects.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setCustomSubject('');
      return;
    }
    if (subjects.length >= 20) return;
    const next = [...subjects, cleaned];
    setSubjects(next);
    setExamRecords((curr) => syncExamRecordsWithSubjects(next, curr));
    setCustomSubject('');
  };

  const updateExamRecord = (
    subjectName: string,
    field: 'examName' | 'maxMarks' | 'obtainedMarks',
    value: string
  ) => {
    setExamRecords((prev) =>
      prev.map((rec) =>
        rec.subjectName === subjectName ? { ...rec, [field]: value } : rec
      )
    );
  };

  const toggleDifficult = (name: string) => {
    setDifficultSubjects((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
    setStrongestSubjects((prev) => prev.filter((s) => s !== name));
  };

  const toggleStrongest = (name: string) => {
    setStrongestSubjects((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
    setDifficultSubjects((prev) => prev.filter((s) => s !== name));
  };

  const handleNext = () => {
    if (step === 1) {
      setShowStep1Errors(true);
      if (!step1Validation.isValid) return;
      setExamRecords((curr) => syncExamRecordsWithSubjects(subjects, curr));
      setStep(2);
      return;
    }
    if (step === 2) {
      setShowStep2Errors(true);
      if (!marksCalculation.isValid) return;
      setStep(3);
      return;
    }
    if (step === 3) {
      if (!marksCalculation.isValid) {
        setStep(2);
        setShowStep2Errors(true);
        return;
      }
      setStep(4);
      return;
    }
    if (step === 4) {
      setShowStep4Errors(true);
      if (!step5Validation.isValid) return;
      setStep(5);
    }
  };

  const handleBack = () => {
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleFinalSubmit = async () => {
    setShowStep1Errors(true);
    setShowStep2Errors(true);
    setShowStep4Errors(true);

    if (!step1Validation.isValid) {
      setStep(1);
      return;
    }
    if (!marksCalculation.isValid || marksCalculation.totalMaxMarks === null || marksCalculation.totalObtainedMarks === null || marksCalculation.overallPercentage === null) {
      setStep(2);
      return;
    }
    if (!step5Validation.isValid) {
      setStep(4);
      return;
    }

    await onSubmit({
      className: className.trim(),
      board: board.trim(),
      session: session.trim(),
      subjects,
      examRecords: marksCalculation.validatedRecords,
      totalMaxMarks: marksCalculation.totalMaxMarks,
      totalObtainedMarks: marksCalculation.totalObtainedMarks,
      overallPercentage: marksCalculation.overallPercentage,
      difficultSubjects,
      strongestSubjects,
      difficultChapters: difficultChapters.trim(),
      dailyStudyHours: Number(dailyStudyHours.trim()),
      targetPercentage: Number(targetPercentage.trim()),
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Practice / Edit Context Banner */}
      {isPracticeMode && (
        <div className="bg-[#EFF6FF] border-b border-[#BFDBFE] px-6 py-2.5">
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[#1E3A8A]">
            <span>
              <strong>Blank Form Preview</strong> · Inputs are empty and not saved to a cloud student account. Sign in to save privately.
            </span>
            {onExitPractice && (
              <button
                type="button"
                onClick={onExitPractice}
                className="font-semibold underline hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
              >
                Back to Sign In
              </button>
            )}
          </div>
        </div>
      )}

      {/* Top Header */}
      <header className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <span
            className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            EduMind AI
          </span>

          <div className="flex items-center gap-4 text-xs text-[#475569]">
            <span className="hidden sm:inline truncate max-w-[180px]">{studentName}</span>
            {isEditing && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-3 py-1.5 border border-[#CBD5E1] rounded-md text-[#0F172A] font-medium hover:bg-[#F1F5F9] cursor-pointer whitespace-nowrap"
              >
                Cancel Edit
              </button>
            )}
            {!isPracticeMode && !isEditing && onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 sm:py-12">
        {/* Form Title */}
        <div className="mb-8">
          <p className="text-xs font-medium text-[#0F4C81] mb-2">
            {isEditing ? 'Update Verified Marks' : 'Mandatory Academic Information Form'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] mb-2">
            {isEditing ? 'Edit your academic details and marks' : 'Set up your real academic profile'}
          </h1>
          <p className="text-sm text-[#475569] max-w-2xl">
            {isEditing
              ? 'Adjust any subject marks or study preferences below. Percentages recalculate strictly from valid entries.'
              : 'All marks fields begin completely blank. Enter your actual previous examination results so your AI Academic Analysis is grounded in verified data.'}
          </p>
        </div>

        {/* Stepper */}
        <nav aria-label="Form progress" className="mb-8 overflow-x-auto pb-2">
          <ol className="flex items-center gap-2 min-w-max border-b border-[#E2E8F0] pb-3">
            {STEP_LABELS.map((item) => {
              const active = step === item.id;
              const completed = step > item.id;
              const reachable = completed || (item.id === 2 && step1Validation.isValid);
              return (
                <li key={item.id} className="flex items-center">
                  <button
                    type="button"
                    disabled={!reachable && !active}
                    onClick={() => reachable && setStep(item.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0F4C81] text-white'
                        : completed
                        ? 'text-[#059669] hover:bg-[#ECFDF5] cursor-pointer'
                        : 'text-[#94A3B8] cursor-not-allowed'
                    }`}
                  >
                    <span className="font-mono tabular-nums">0{item.id}</span>
                    <span>{item.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Step Panel */}
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-6 sm:p-8">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-semibold text-[#0F172A] mb-1">
                  Step 1. Academic Details & Subjects
                </h2>
                <p className="text-sm text-[#475569]">
                  Tell us your class, board, session, and every subject you want to analyze.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label htmlFor="className" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                    Which class are you studying in?
                  </label>
                  <select
                    id="className"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    className="w-full h-11 px-3 bg-white border border-[#CBD5E1] rounded-md text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
                  >
                    <option value="">Select class</option>
                    {CLASS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {showStep1Errors && step1Validation.errors.className && (
                    <p role="alert" className="mt-1.5 text-xs text-[#DC2626] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {step1Validation.errors.className}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="board" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                    Which education board?
                  </label>
                  <select
                    id="board"
                    value={board}
                    onChange={(e) => setBoard(e.target.value)}
                    className="w-full h-11 px-3 bg-white border border-[#CBD5E1] rounded-md text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
                  >
                    <option value="">Select board</option>
                    {BOARD_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {showStep1Errors && step1Validation.errors.board && (
                    <p role="alert" className="mt-1.5 text-xs text-[#DC2626] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {step1Validation.errors.board}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="session" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                    Which academic session?
                  </label>
                  <select
                    id="session"
                    value={session}
                    onChange={(e) => setSession(e.target.value)}
                    className="w-full h-11 px-3 bg-white border border-[#CBD5E1] rounded-md text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
                  >
                    <option value="">Select session</option>
                    {SESSION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {showStep1Errors && step1Validation.errors.session && (
                    <p role="alert" className="mt-1.5 text-xs text-[#DC2626] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {step1Validation.errors.session}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-[#E2E8F0]">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <label className="text-sm font-medium text-[#0F172A]">
                    Which subjects do you study?
                  </label>
                  <span className="text-xs text-[#64748B] font-mono tabular-nums">
                    {subjects.length} selected (max 20)
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 mb-5">
                  {COMMON_SUBJECTS.map((subj) => {
                    const selected = subjects.includes(subj);
                    return (
                      <button
                        key={subj}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleSubject(subj)}
                        className={`h-11 px-3 text-left text-sm rounded-md border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                          selected
                            ? 'bg-[#0F4C81] border-[#0F4C81] text-white font-medium'
                            : 'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#0F4C81] hover:text-[#0F172A]'
                        }`}
                      >
                        <span className="truncate">{subj}</span>
                        {selected && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>

                {/* Add custom subject */}
                <form onSubmit={handleAddCustomSubject} className="flex flex-col sm:flex-row gap-2.5 max-w-md">
                  <label htmlFor="custom-subject" className="sr-only">
                    Add another subject
                  </label>
                  <input
                    id="custom-subject"
                    type="text"
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    placeholder="Add another subject"
                    maxLength={60}
                    className="flex-1 h-11 px-3 bg-white border border-[#CBD5E1] rounded-md text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 h-11 px-4 border border-[#CBD5E1] rounded-md text-sm font-medium text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Add Subject
                  </button>
                </form>

                {/* Show custom added subjects */}
                {subjects.some((s) => !(COMMON_SUBJECTS as readonly string[]).includes(s)) && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {subjects
                      .filter((s) => !(COMMON_SUBJECTS as readonly string[]).includes(s))
                      .map((custom) => (
                        <button
                          key={custom}
                          type="button"
                          onClick={() => toggleSubject(custom)}
                          aria-label={`Remove ${custom}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0F4C81] text-white text-xs font-medium rounded-md hover:bg-[#0B3A63] cursor-pointer"
                        >
                          {custom}
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      ))}
                  </div>
                )}

                {showStep1Errors && step1Validation.errors.subjects && (
                  <p role="alert" className="mt-3 text-xs text-[#DC2626] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {step1Validation.errors.subjects}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-[#0F172A] mb-1">
                  Step 2. Previous Examination Marks
                </h2>
                <p className="text-sm text-[#475569]">
                  Enter your real marks separately for each subject. Decimal marks (for example, 42.5) are supported.
                  All fields begin blank and percentages remain hidden until entries are valid.
                </p>
              </div>

              <div className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
                {examRecords.map((record, idx) => {
                  const res = marksCalculation.subjectResults[record.subjectName];
                  const subjErrors = res?.errors ?? {};
                  const showErr = showStep2Errors || record.maxMarks.trim() !== '' || record.obtainedMarks.trim() !== '';
                  const pct = res?.percentage ?? null;
                  const band = pct !== null ? getPerformanceBand(pct) : null;

                  return (
                    <div key={record.subjectName} className="py-6 first:pt-5 last:pb-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                        <h3 className="text-base font-semibold text-[#0F172A]">
                          {idx + 1}. {record.subjectName}
                        </h3>
                        <div className="text-xs font-mono tabular-nums text-[#475569]">
                          <span>Subject Percentage: </span>
                          <strong
                            className={
                              band?.tone === 'nominal'
                                ? 'text-[#059669]'
                                : band?.tone === 'focus'
                                ? 'text-[#D97706]'
                                : band?.tone === 'alert'
                                ? 'text-[#DC2626]'
                                : 'text-[#64748B]'
                            }
                          >
                            {formatPercentage(pct)}
                          </strong>
                          {band && (
                            <span className="ml-2 font-sans font-medium text-[#475569]">
                              · {band.label}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label
                            htmlFor={`exam-${idx}`}
                            className="block text-xs font-medium text-[#334155] mb-1.5"
                          >
                            Exam Name
                          </label>
                          <select
                            id={`exam-${idx}`}
                            value={record.examName}
                            onChange={(e) => updateExamRecord(record.subjectName, 'examName', e.target.value)}
                            className="w-full h-11 px-3 bg-white border border-[#CBD5E1] rounded-md text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
                          >
                            <option value="">Select exam</option>
                            {EXAM_TYPES.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                          {showStep2Errors && subjErrors.examName && (
                            <p role="alert" className="mt-1.5 text-xs text-[#DC2626]">
                              {subjErrors.examName}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor={`max-${idx}`}
                            className="block text-xs font-medium text-[#334155] mb-1.5"
                          >
                            Total Maximum Marks
                          </label>
                          <input
                            id={`max-${idx}`}
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            value={record.maxMarks}
                            onChange={(e) => updateExamRecord(record.subjectName, 'maxMarks', e.target.value)}
                            placeholder="Student enters total"
                            className={`w-full h-11 px-3 bg-white border rounded-md text-sm font-mono tabular-nums text-[#0F172A] placeholder:font-sans placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 ${
                              showErr && subjErrors.maxMarks && record.maxMarks.trim() !== ''
                                ? 'border-[#DC2626]'
                                : 'border-[#CBD5E1] focus:border-[#0F4C81]'
                            }`}
                          />
                          {(showStep2Errors || record.maxMarks.trim() !== '') && subjErrors.maxMarks && (
                            <p role="alert" className="mt-1.5 text-xs text-[#DC2626]">
                              {subjErrors.maxMarks}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor={`obt-${idx}`}
                            className="block text-xs font-medium text-[#334155] mb-1.5"
                          >
                            Marks Obtained
                          </label>
                          <input
                            id={`obt-${idx}`}
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            value={record.obtainedMarks}
                            onChange={(e) =>
                              updateExamRecord(record.subjectName, 'obtainedMarks', e.target.value)
                            }
                            placeholder="Student enters marks"
                            className={`w-full h-11 px-3 bg-white border rounded-md text-sm font-mono tabular-nums text-[#0F172A] placeholder:font-sans placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 ${
                              showErr && subjErrors.obtainedMarks && record.obtainedMarks.trim() !== ''
                                ? 'border-[#DC2626]'
                                : 'border-[#CBD5E1] focus:border-[#0F4C81]'
                            }`}
                          />
                          {(showStep2Errors || record.obtainedMarks.trim() !== '') &&
                            subjErrors.obtainedMarks && (
                              <p role="alert" className="mt-1.5 text-xs text-[#DC2626]">
                                {subjErrors.obtainedMarks}
                              </p>
                            )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Overall Live Calculation Strip */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="flex items-start gap-2.5">
                  <Calculator className="w-4 h-4 text-[#0F4C81] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-[#0F172A]">Overall Percentage</p>
                    <p className="text-xs text-[#64748B]">
                      {marksCalculation.isValid
                        ? `(Total Obtained ${formatMarks(marksCalculation.totalObtainedMarks!)} / Total Max ${formatMarks(marksCalculation.totalMaxMarks!)}) × 100`
                        : 'Calculated automatically only after every subject has valid exam details and marks.'}
                    </p>
                  </div>
                </div>
                <div className="font-mono text-2xl font-semibold tabular-nums text-[#0F172A] shrink-0">
                  {formatPercentage(marksCalculation.overallPercentage)}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Calculated Summary Verification */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-[#0F172A] mb-1">
                  Step 3. Verify Calculated Percentages
                </h2>
                <p className="text-sm text-[#475569]">
                  Confirm every calculated subject percentage and overall score below before answering
                  your study questions.
                </p>
              </div>

              <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                    <tr className="text-xs font-semibold text-[#475569]">
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4">Exam</th>
                      <th className="py-3 px-4 text-right">Obtained</th>
                      <th className="py-3 px-4 text-right">Total Max</th>
                      <th className="py-3 px-4 text-right">Percentage</th>
                      <th className="py-3 px-4">Standing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-sm">
                    {marksCalculation.validatedRecords.map((rec) => {
                      const band = getPerformanceBand(rec.percentage);
                      return (
                        <tr key={rec.subjectName}>
                          <td className="py-3 px-4 font-medium text-[#0F172A]">{rec.subjectName}</td>
                          <td className="py-3 px-4 text-[#475569]">{rec.examName}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-[#0F172A]">
                            {formatMarks(rec.obtainedMarks)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-[#475569]">
                            {formatMarks(rec.maxMarks)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-[#0F172A]">
                            {formatPercentage(rec.percentage)}
                          </td>
                          <td
                            className={`py-3 px-4 text-xs font-semibold ${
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
                      <td className="py-3.5 px-4" colSpan={2}>
                        Overall Total
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        {marksCalculation.totalObtainedMarks !== null
                          ? formatMarks(marksCalculation.totalObtainedMarks)
                          : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        {marksCalculation.totalMaxMarks !== null
                          ? formatMarks(marksCalculation.totalMaxMarks)
                          : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0F4C81]">
                        {formatPercentage(marksCalculation.overallPercentage)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#475569]">
                        Verified
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="text-xs text-[#64748B] font-mono leading-relaxed">
                Formula: Subject % = (Obtained Marks / Total Maximum Marks) × 100 · Overall % = (Total Obtained / Total Maximum) × 100
              </div>
            </div>
          )}

          {/* STEP 4: Additional Study Questions (Prompt Step 5) */}
          {step === 4 && (
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-semibold text-[#0F172A] mb-1">
                  Step 4. Study Strengths, Challenges & Goals
                </h2>
                <p className="text-sm text-[#475569]">
                  Help EduMind AI tailor your study schedule around the chapters and goals that matter most.
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-[#0F172A] mb-2">
                  Which subjects are difficult for you?
                </p>
                <div className="flex flex-wrap gap-2">
                  {subjects.map((subj) => {
                    const active = difficultSubjects.includes(subj);
                    return (
                      <button
                        key={subj}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleDifficult(subj)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]'
                            : 'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#0F4C81]'
                        }`}
                      >
                        {subj}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-[#0F172A] mb-2">
                  Which subjects are your strongest?
                </p>
                <div className="flex flex-wrap gap-2">
                  {subjects.map((subj) => {
                    const active = strongestSubjects.includes(subj);
                    return (
                      <button
                        key={subj}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleStrongest(subj)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                            : 'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#0F4C81]'
                        }`}
                      >
                        {subj}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="difficult-chapters"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Which chapters do you find difficult?
                </label>
                <textarea
                  id="difficult-chapters"
                  rows={3}
                  maxLength={1500}
                  value={difficultChapters}
                  onChange={(e) => setDifficultChapters(e.target.value)}
                  placeholder="List specific chapters or topics you want more practice on (optional)"
                  className="w-full px-3 py-2.5 bg-white border border-[#CBD5E1] rounded-md text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
                />
                {showStep4Errors && step5Validation.errors.difficultChapters && (
                  <p role="alert" className="mt-1.5 text-xs text-[#DC2626]">
                    {step5Validation.errors.difficultChapters}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="daily-hours" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                    How many hours can you study daily?
                  </label>
                  <input
                    id="daily-hours"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={dailyStudyHours}
                    onChange={(e) => setDailyStudyHours(e.target.value)}
                    placeholder="Enter daily hours"
                    className="w-full h-11 px-3 bg-white border border-[#CBD5E1] rounded-md text-sm font-mono tabular-nums text-[#0F172A] placeholder:font-sans placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
                  />
                  {showStep4Errors && step5Validation.errors.dailyStudyHours && (
                    <p role="alert" className="mt-1.5 text-xs text-[#DC2626]">
                      {step5Validation.errors.dailyStudyHours}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="target-pct" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                    What is your target percentage?
                  </label>
                  <input
                    id="target-pct"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={targetPercentage}
                    onChange={(e) => setTargetPercentage(e.target.value)}
                    placeholder="Enter target %"
                    className="w-full h-11 px-3 bg-white border border-[#CBD5E1] rounded-md text-sm font-mono tabular-nums text-[#0F172A] placeholder:font-sans placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
                  />
                  {showStep4Errors && step5Validation.errors.targetPercentage && (
                    <p role="alert" className="mt-1.5 text-xs text-[#DC2626]">
                      {step5Validation.errors.targetPercentage}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Final Review & Generate AI Analysis Trigger (Prompt Step 6) */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-[#0F172A] mb-1">
                  Step 5. Confirm & Generate AI Academic Analysis
                </h2>
                <p className="text-sm text-[#475569]">
                  {isPracticeMode
                    ? 'Submitting sends your verified entries above to the AI analyzer for this session only (not saved to a cloud account).'
                    : 'Submitting saves your real marks privately and generates your personalized AI Academic Analysis.'}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#E2E8F0] rounded-md divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0] bg-[#F8FAFC]">
                <div className="p-4">
                  <p className="text-xs text-[#64748B] mb-1">Class · Board</p>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {className} · {board}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#64748B] mb-1">Session</p>
                  <p className="text-sm font-semibold text-[#0F172A] font-mono tabular-nums">
                    {session}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#64748B] mb-1">Overall Score</p>
                  <p className="text-sm font-semibold text-[#0F4C81] font-mono tabular-nums">
                    {formatPercentage(marksCalculation.overallPercentage)}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#64748B] mb-1">Target · Daily Hours</p>
                  <p className="text-sm font-semibold text-[#0F172A] font-mono tabular-nums">
                    {targetPercentage}% · {dailyStudyHours}h
                  </p>
                </div>
              </div>

              <div className="border-t border-b border-[#E2E8F0] py-4 space-y-2 text-sm">
                <p>
                  <span className="text-[#64748B]">Difficult subjects:</span>{' '}
                  <span className="text-[#0F172A]">
                    {difficultSubjects.length ? difficultSubjects.join(', ') : 'None selected'}
                  </span>
                </p>
                <p>
                  <span className="text-[#64748B]">Strongest subjects:</span>{' '}
                  <span className="text-[#0F172A]">
                    {strongestSubjects.length ? strongestSubjects.join(', ') : 'None selected'}
                  </span>
                </p>
                <p>
                  <span className="text-[#64748B]">Difficult chapters:</span>{' '}
                  <span className="text-[#0F172A]">
                    {difficultChapters.trim() || 'None specified'}
                  </span>
                </p>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-sm text-[#991B1B]"
                >
                  {submitError}
                </div>
              )}
            </div>
          )}

          {/* Footer Navigation Controls */}
          <div className="mt-8 pt-6 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 1 || isSubmitting}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#CBD5E1] rounded-md text-sm font-medium text-[#0F172A] hover:bg-[#F1F5F9] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0F4C81] text-white rounded-md text-sm font-semibold hover:bg-[#0B3A63] transition-colors cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0F4C81] text-white rounded-md text-sm font-semibold hover:bg-[#0B3A63] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Generating Analysis...' : 'Submit & Generate AI Analysis'}
              </button>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
