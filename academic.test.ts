import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMarksAndValidate,
  canGenerateAnalysis,
  createBlankExamRecord,
  formatPercentage,
  getPerformanceBand,
  normalizeSubjectName,
  syncExamRecordsWithSubjects,
  validateStep1,
  validateStep5,
} from './academic';

test('createBlankExamRecord initializes strictly blank fields (no sample marks)', () => {
  const rec = createBlankExamRecord('Mathematics');
  assert.equal(rec.subjectName, 'Mathematics');
  assert.equal(rec.examName, '');
  assert.equal(rec.maxMarks, '');
  assert.equal(rec.obtainedMarks, '');
});

test('validateStep1 rejects missing class, board, session, or empty subjects', () => {
  const res = validateStep1({ className: '', board: '', session: '', subjects: [] });
  assert.equal(res.isValid, false);
  assert.ok(res.errors.className);
  assert.ok(res.errors.board);
  assert.ok(res.errors.session);
  assert.ok(res.errors.subjects);

  const ok = validateStep1({
    className: 'Class 10',
    board: 'CBSE',
    session: '2026-2027',
    subjects: ['Mathematics', 'Science'],
  });
  assert.equal(ok.isValid, true);
});

test('calculateMarksAndValidate computes subject and overall percentages with decimals', () => {
  const res = calculateMarksAndValidate([
    { subjectName: 'Mathematics', examName: 'Half Yearly', maxMarks: '100', obtainedMarks: '87.5' },
    { subjectName: 'Science', examName: 'Half Yearly', maxMarks: '80', obtainedMarks: '72' },
    { subjectName: 'English', examName: 'Unit Test', maxMarks: '50', obtainedMarks: '42.5' },
  ]);
  assert.equal(res.isValid, true);
  assert.equal(res.subjectResults['Mathematics'].percentage, 87.5);
  assert.equal(res.subjectResults['Science'].percentage, 90);
  assert.equal(res.subjectResults['English'].percentage, 85);
  assert.equal(res.totalObtainedMarks, 202);
  assert.equal(res.totalMaxMarks, 230);
  assert.equal(res.overallPercentage, 87.83);
});

test('calculateMarksAndValidate refuses calculation when obtained > total', () => {
  const res = calculateMarksAndValidate([
    { subjectName: 'Mathematics', examName: 'Annual', maxMarks: '100', obtainedMarks: '105' },
  ]);
  assert.equal(res.isValid, false);
  assert.equal(res.hasAnyError, true);
  assert.equal(res.subjectResults['Mathematics'].percentage, null);
  assert.equal(res.overallPercentage, null);
  assert.equal(res.subjectResults['Mathematics'].errors.obtainedMarks, 'Obtained marks cannot exceed total marks.');
});

test('calculateMarksAndValidate rejects negative marks and zero total marks', () => {
  const res = calculateMarksAndValidate([
    { subjectName: 'Physics', examName: 'Half Yearly', maxMarks: '0', obtainedMarks: '0' },
    { subjectName: 'Chemistry', examName: 'Half Yearly', maxMarks: '100', obtainedMarks: '-4' },
  ]);
  assert.equal(res.isValid, false);
  assert.equal(res.overallPercentage, null);
  assert.equal(res.subjectResults['Physics'].errors.maxMarks, 'Total marks must be greater than zero.');
  assert.equal(res.subjectResults['Chemistry'].errors.obtainedMarks, 'Obtained marks cannot be negative.');
});

test('calculateMarksAndValidate keeps overall null when any subject is blank', () => {
  const res = calculateMarksAndValidate([
    { subjectName: 'Mathematics', examName: 'Half Yearly', maxMarks: '100', obtainedMarks: '80' },
    createBlankExamRecord('Science'),
  ]);
  assert.equal(res.isValid, false);
  assert.equal(res.subjectResults['Mathematics'].percentage, 80);
  assert.equal(res.subjectResults['Science'].percentage, null);
  assert.equal(res.overallPercentage, null);
});

test('syncExamRecordsWithSubjects preserves existing entries and leaves new subjects blank', () => {
  const synced = syncExamRecordsWithSubjects(
    ['Mathematics', 'English'],
    [{ subjectName: 'Mathematics', examName: 'Annual', maxMarks: '100', obtainedMarks: '91' }]
  );
  assert.equal(synced.length, 2);
  assert.equal(synced[0].obtainedMarks, '91');
  assert.equal(synced[1].obtainedMarks, '');
  assert.equal(synced[1].maxMarks, '');
});

test('validateStep5 enforces realistic study hours and target percentage range', () => {
  assert.equal(
    validateStep5({ dailyStudyHours: '0', targetPercentage: '105', difficultChapters: '' }).isValid,
    false
  );
  assert.equal(
    validateStep5({ dailyStudyHours: '3.5', targetPercentage: '92', difficultChapters: 'Trigonometry' }).isValid,
    true
  );
});

test('canGenerateAnalysis blocks incomplete or missing profiles', () => {
  assert.equal(canGenerateAnalysis(null), false);
  assert.equal(canGenerateAnalysis({ className: 'Class 10', examRecords: [] }), false);
  assert.equal(
    canGenerateAnalysis({
      className: 'Class 10',
      board: 'CBSE',
      session: '2026-2027',
      examRecords: [{ subjectName: 'Math', examName: 'Half Yearly', maxMarks: 100, obtainedMarks: 82, percentage: 82 }],
      totalMaxMarks: 100,
      totalObtainedMarks: 82,
      overallPercentage: 82,
      dailyStudyHours: 3,
      targetPercentage: 90,
    }),
    true
  );
});

test('helpers format percentages, classify bands, and normalize subject names', () => {
  assert.equal(formatPercentage(null), '—');
  assert.equal(formatPercentage(87.5), '87.50%');
  assert.equal(getPerformanceBand(85).label, 'Strong');
  assert.equal(getPerformanceBand(68).label, 'Developing');
  assert.equal(getPerformanceBand(45).label, 'Needs Attention');
  assert.equal(normalizeSubjectName('  Computer   Science  '), 'Computer Science');
});
