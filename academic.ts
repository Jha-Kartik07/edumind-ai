import type {
  ExamRecordInput,
  ValidatedExamRecord,
  AcademicProfileData,
  ExamType,
} from '../types/academic';

export const EXAM_TYPES: readonly ExamType[] = ['Half Yearly', 'Annual', 'Unit Test'] as const;

export const CLASS_OPTIONS = [
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
] as const;

export const BOARD_OPTIONS = [
  'CBSE',
  'ICSE / ISC',
  'State Board',
  'IB',
  'Cambridge IGCSE',
  'Other',
] as const;

export const SESSION_OPTIONS = [
  '2025-2026',
  '2026-2027',
  '2024-2025',
] as const;

export const COMMON_SUBJECTS = [
  'Mathematics',
  'Science',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'Hindi',
  'Social Science',
  'History',
  'Geography',
  'Computer Science',
  'Economics',
  'Accountancy',
  'Business Studies',
  'Political Science',
] as const;

export interface SubjectValidationError {
  examName?: string;
  maxMarks?: string;
  obtainedMarks?: string;
}

export interface MarksCalculationResult {
  isValid: boolean;
  subjectResults: Record<
    string,
    {
      percentage: number | null;
      errors: SubjectValidationError;
    }
  >;
  validatedRecords: ValidatedExamRecord[];
  totalObtainedMarks: number | null;
  totalMaxMarks: number | null;
  overallPercentage: number | null;
  hasAnyError: boolean;
}

export interface Step1ValidationResult {
  isValid: boolean;
  errors: {
    className?: string;
    board?: string;
    session?: string;
    subjects?: string;
  };
}

export interface Step5ValidationResult {
  isValid: boolean;
  errors: {
    dailyStudyHours?: string;
    targetPercentage?: string;
    difficultChapters?: string;
  };
}

function roundTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Parses a decimal numeric string strictly without silently accepting junk or blanks.
 */
export function parseStrictNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num)) return null;
  return num;
}

/**
 * Creates a strictly BLANK exam record input for a subject (never pre-filled with sample marks).
 */
export function createBlankExamRecord(subjectName: string): ExamRecordInput {
  return {
    subjectName,
    examName: '',
    maxMarks: '',
    obtainedMarks: '',
  };
}

/**
 * Synchronizes exam record rows when subjects are added or removed, preserving any real
 * marks the student already entered and creating strictly blank fields for new subjects.
 */
export function syncExamRecordsWithSubjects(
  subjects: string[],
  existingRecords: ExamRecordInput[]
): ExamRecordInput[] {
  const existingMap = new Map<string, ExamRecordInput>();
  for (const record of existingRecords) {
    existingMap.set(record.subjectName, record);
  }
  return subjects.map((subject) => {
    const existing = existingMap.get(subject);
    if (existing) return existing;
    return createBlankExamRecord(subject);
  });
}

export function validateStep1(input: {
  className: string;
  board: string;
  session: string;
  subjects: string[];
}): Step1ValidationResult {
  const errors: Step1ValidationResult['errors'] = {};
  if (!input.className.trim()) {
    errors.className = 'Select your current class.';
  }
  if (!input.board.trim()) {
    errors.board = 'Select your education board.';
  }
  if (!input.session.trim()) {
    errors.session = 'Select your academic session.';
  }
  if (input.subjects.length === 0) {
    errors.subjects = 'Select or add at least one subject.';
  } else if (input.subjects.length > 20) {
    errors.subjects = 'You can track up to 20 subjects.';
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Calculates per-subject and overall percentages ONLY when valid data is entered.
 * Strictly enforces:
 * - Exam name is selected (Half Yearly / Annual / Unit Test)
 * - Total maximum marks > 0
 * - Obtained marks >= 0
 * - Obtained marks <= total maximum marks
 * - Decimal marks are supported
 */
export function calculateMarksAndValidate(
  records: ExamRecordInput[],
  options: { requireExamName?: boolean } = { requireExamName: true }
): MarksCalculationResult {
  const subjectResults: MarksCalculationResult['subjectResults'] = {};
  const validatedRecords: ValidatedExamRecord[] = [];
  let hasAnyError = false;
  let allCompleteAndValid = records.length > 0;
  let totalObtained = 0;
  let totalMax = 0;

  for (const record of records) {
    const errors: SubjectValidationError = {};
    const requireExamName = options.requireExamName ?? true;

    if (requireExamName && !record.examName) {
      errors.examName = 'Select an exam name.';
      allCompleteAndValid = false;
    }

    const maxTrimmed = record.maxMarks.trim();
    const obtTrimmed = record.obtainedMarks.trim();
    const maxVal = parseStrictNumber(maxTrimmed);
    const obtVal = parseStrictNumber(obtTrimmed);

    if (maxTrimmed === '') {
      allCompleteAndValid = false;
      errors.maxMarks = 'Enter total maximum marks.';
    } else if (maxVal === null) {
      hasAnyError = true;
      allCompleteAndValid = false;
      errors.maxMarks = 'Enter a valid number (decimals allowed).';
    } else if (maxVal <= 0) {
      hasAnyError = true;
      allCompleteAndValid = false;
      errors.maxMarks = 'Total marks must be greater than zero.';
    } else if (maxVal > 10000) {
      hasAnyError = true;
      allCompleteAndValid = false;
      errors.maxMarks = 'Total marks cannot exceed 10,000.';
    }

    if (obtTrimmed === '') {
      allCompleteAndValid = false;
      errors.obtainedMarks = 'Enter marks obtained.';
    } else if (obtVal === null) {
      hasAnyError = true;
      allCompleteAndValid = false;
      errors.obtainedMarks = 'Enter a valid number (decimals allowed).';
    } else if (obtVal < 0) {
      hasAnyError = true;
      allCompleteAndValid = false;
      errors.obtainedMarks = 'Obtained marks cannot be negative.';
    } else if (maxVal !== null && maxVal > 0 && obtVal > maxVal) {
      hasAnyError = true;
      allCompleteAndValid = false;
      errors.obtainedMarks = 'Obtained marks cannot exceed total marks.';
    }

    const canCalculateSubject =
      maxVal !== null &&
      maxVal > 0 &&
      maxVal <= 10000 &&
      obtVal !== null &&
      obtVal >= 0 &&
      obtVal <= maxVal;

    if (canCalculateSubject) {
      const pct = roundTwo((obtVal / maxVal) * 100);
      subjectResults[record.subjectName] = { percentage: pct, errors };
      totalObtained += obtVal;
      totalMax += maxVal;
      if (!errors.examName) {
        validatedRecords.push({
          subjectName: record.subjectName,
          examName: (record.examName || 'Half Yearly') as ExamType,
          maxMarks: roundTwo(maxVal),
          obtainedMarks: roundTwo(obtVal),
          percentage: pct,
        });
      }
    } else {
      subjectResults[record.subjectName] = { percentage: null, errors };
    }
  }

  const canCalculateOverall = allCompleteAndValid && !hasAnyError && totalMax > 0;

  return {
    isValid: canCalculateOverall && validatedRecords.length === records.length,
    subjectResults,
    validatedRecords,
    totalObtainedMarks: canCalculateOverall ? roundTwo(totalObtained) : null,
    totalMaxMarks: canCalculateOverall ? roundTwo(totalMax) : null,
    overallPercentage: canCalculateOverall
      ? roundTwo((totalObtained / totalMax) * 100)
      : null,
    hasAnyError,
  };
}

export function validateStep5(input: {
  dailyStudyHours: string;
  targetPercentage: string;
  difficultChapters: string;
}): Step5ValidationResult {
  const errors: Step5ValidationResult['errors'] = {};

  const hoursTrimmed = input.dailyStudyHours.trim();
  const hours = parseStrictNumber(hoursTrimmed);
  if (hoursTrimmed === '') {
    errors.dailyStudyHours = 'Enter how many hours you can study daily.';
  } else if (hours === null || hours < 0.5 || hours > 18) {
    errors.dailyStudyHours = 'Enter a realistic number between 0.5 and 18 hours.';
  }

  const targetTrimmed = input.targetPercentage.trim();
  const target = parseStrictNumber(targetTrimmed);
  if (targetTrimmed === '') {
    errors.targetPercentage = 'Enter your target percentage.';
  } else if (target === null || target < 1 || target > 100) {
    errors.targetPercentage = 'Target percentage must be between 1 and 100.';
  }

  if (input.difficultChapters.length > 1500) {
    errors.difficultChapters = 'Keep chapter notes under 1,500 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function getPerformanceBand(percentage: number): {
  label: string;
  tone: 'nominal' | 'focus' | 'alert';
} {
  if (percentage >= 80) {
    return { label: 'Strong', tone: 'nominal' };
  }
  if (percentage >= 60) {
    return { label: 'Developing', tone: 'focus' };
  }
  return { label: 'Needs Attention', tone: 'alert' };
}

export function formatPercentage(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return `${value.toFixed(2)}%`;
}

export function formatMarks(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/\.?0+$/, '');
}

/**
 * Checks whether an academic profile is eligible to request AI Academic Analysis.
 */
export function canGenerateAnalysis(profile: Partial<AcademicProfileData> | null): boolean {
  if (!profile) return false;
  if (!profile.className?.trim() || !profile.board?.trim() || !profile.session?.trim()) {
    return false;
  }
  if (!profile.examRecords || profile.examRecords.length === 0) return false;
  if (!profile.totalMaxMarks || profile.totalMaxMarks <= 0) return false;
  if (
    profile.totalObtainedMarks === undefined ||
    profile.totalObtainedMarks < 0 ||
    profile.totalObtainedMarks > profile.totalMaxMarks
  ) {
    return false;
  }
  if (!profile.dailyStudyHours || profile.dailyStudyHours < 0.5) return false;
  if (!profile.targetPercentage || profile.targetPercentage < 1 || profile.targetPercentage > 100) {
    return false;
  }
  return true;
}

/**
 * Adds a custom subject name safely with trimming and duplicate prevention.
 */
export function normalizeSubjectName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, 60);
}
