import type { AcademicAnalysisData, AcademicProfileData } from '../types/academic';

/**
 * STRICTLY ISOLATED DEMONSTRATION DATA.
 * Displayed ONLY when a visitor explicitly clicks "Preview Sample Report".
 * Never written to Firestore and never loaded into any real student profile.
 */
export const DEMO_SHOWCASE_PROFILE: AcademicProfileData = {
  ownerId: 'demonstration-preview',
  className: 'Class 10',
  board: 'CBSE',
  session: '2026-2027',
  subjects: ['Mathematics', 'Science', 'English', 'Social Science', 'Computer Science'],
  examRecords: [
    { subjectName: 'Mathematics', examName: 'Half Yearly', maxMarks: 100, obtainedMarks: 74, percentage: 74 },
    { subjectName: 'Science', examName: 'Half Yearly', maxMarks: 80, obtainedMarks: 68, percentage: 85 },
    { subjectName: 'English', examName: 'Half Yearly', maxMarks: 100, obtainedMarks: 88, percentage: 88 },
    { subjectName: 'Social Science', examName: 'Half Yearly', maxMarks: 80, obtainedMarks: 59, percentage: 73.75 },
    { subjectName: 'Computer Science', examName: 'Half Yearly', maxMarks: 50, obtainedMarks: 46, percentage: 92 },
  ],
  totalMaxMarks: 410,
  totalObtainedMarks: 335,
  overallPercentage: 81.71,
  difficultSubjects: ['Mathematics', 'Social Science'],
  strongestSubjects: ['Computer Science', 'English'],
  difficultChapters: 'Trigonometric Identities, Quadratic Word Problems, Nationalism in Europe',
  dailyStudyHours: 3.5,
  targetPercentage: 90,
  analysisStatus: 'ready',
  createdAtMs: 0,
  updatedAtMs: 0,
};

export const DEMO_SHOWCASE_ANALYSIS: AcademicAnalysisData = {
  ownerId: 'demonstration-preview',
  profileUpdatedAtMs: 0,
  overallPercentage: 81.71,
  targetPercentage: 90,
  summary:
    'DEMONSTRATION SAMPLE ONLY: This illustrative profile totals 335 out of 410 marks (81.71%), leaving an 8.29 percentage-point gap to the 90.00% target. Raising Mathematics and Social Science while maintaining strong marks in Computer Science, English, and Science closes most of that gap within one exam cycle.',
  strengths: [
    'Computer Science stands at 92.00% (46/50), showing strong logical reasoning.',
    'English at 88.00% (88/100) provides a reliable score anchor.',
    'Science at 85.00% (68/80) demonstrates steady conceptual retention.',
  ],
  weakAreas: [
    'Mathematics (74.00%, 74/100) loses marks in multi-step proofs and word problems.',
    'Social Science (73.75%, 59/80) needs tighter recall of dates, timelines, and structured answers.',
  ],
  subjectPlans: [
    {
      subject: 'Mathematics',
      currentPercentage: 74,
      priority: 'High Priority',
      targetGain: '+12% next exam',
      strategy: 'Daily timed drills on Trigonometry proofs and Quadratic equation setups.',
      weeklyHours: 7,
    },
    {
      subject: 'Social Science',
      currentPercentage: 73.75,
      priority: 'High Priority',
      targetGain: '+11% next exam',
      strategy: 'Build one-page chapter timelines and practice 3-mark structured responses.',
      weeklyHours: 6,
    },
    {
      subject: 'Science',
      currentPercentage: 85,
      priority: 'Steady Focus',
      targetGain: '+6% next exam',
      strategy: 'Revise ray diagrams, chemical equations, and numerical units twice weekly.',
      weeklyHours: 5,
    },
    {
      subject: 'English',
      currentPercentage: 88,
      priority: 'Maintain Strength',
      targetGain: '+4% next exam',
      strategy: 'Practice concise analytical paragraphs and grammar accuracy sets.',
      weeklyHours: 3.5,
    },
    {
      subject: 'Computer Science',
      currentPercentage: 92,
      priority: 'Maintain Strength',
      targetGain: '+3% next exam',
      strategy: 'Solve one past output-tracing question set per week to keep speed sharp.',
      weeklyHours: 3,
    },
  ],
  weeklySchedule: [
    { day: 'Monday', focusSubjects: 'Mathematics · Science', durationHours: 3.5, task: 'Trigonometry identities practice and 10 numerical problems.' },
    { day: 'Tuesday', focusSubjects: 'Social Science · English', durationHours: 3.5, task: 'Nationalism in Europe timeline sheet and comprehension drill.' },
    { day: 'Wednesday', focusSubjects: 'Mathematics · Computer Science', durationHours: 3.5, task: 'Quadratic word problems and trace exercises.' },
    { day: 'Thursday', focusSubjects: 'Science · Social Science', durationHours: 3.5, task: 'Chemical reactions revision and map practice.' },
    { day: 'Friday', focusSubjects: 'Mathematics · English', durationHours: 3.5, task: 'Mixed timed worksheet and writing structure check.' },
    { day: 'Saturday', focusSubjects: 'Social Science · Science', durationHours: 3.5, task: 'Mock short-answer test and error notebook review.' },
    { day: 'Sunday', focusSubjects: 'Weekly Review', durationHours: 3.5, task: 'Re-attempt mistakes from the week and preview upcoming chapters.' },
  ],
  actionSteps: [
    'Spend the first 45 minutes of daily study on Mathematics problem solving before lighter reading.',
    'Keep a dedicated mistake log for trigonometric steps where signs or formulas slip.',
    'Convert every History chapter into a 10-bullet sequence of cause, event, and outcome.',
    'Take one timed 60-minute self-test every weekend across weak topics only.',
    'Review Computer Science and English once a week to hold high scores without over-allocating time.',
  ],
  generatedAtMs: 0,
};
