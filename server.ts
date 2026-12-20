import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const port = Number(process.env.PORT) || 3000;

const server = express();
server.use(express.json({ limit: '256kb' }));

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_GEMINI_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function roundTwoDecimals(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function cleanString(value: unknown, limit: number): string {
  return typeof value === 'string' ? value.trim().slice(0, limit) : '';
}

function cleanStringList(value: unknown, maxCount: number, itemLimit: number): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed) out.push(trimmed.slice(0, itemLimit));
    }
    if (out.length >= maxCount) break;
  }
  return out;
}

const VALID_EXAMS = new Set(['Half Yearly', 'Annual', 'Unit Test']);

interface RawRecord {
  subjectName?: unknown;
  examName?: unknown;
  maxMarks?: unknown;
  obtainedMarks?: unknown;
}

interface VerifiedRecord {
  subjectName: string;
  examName: string;
  maxMarks: number;
  obtainedMarks: number;
  percentage: number;
}

function parseProfilePayload(body: Record<string, unknown>) {
  const className = cleanString(body.className, 60);
  const board = cleanString(body.board, 60);
  const session = cleanString(body.session, 40);
  const difficultChapters = cleanString(body.difficultChapters, 1500);
  const difficultSubjects = cleanStringList(body.difficultSubjects, 20, 60);
  const strongestSubjects = cleanStringList(body.strongestSubjects, 20, 60);
  const dailyStudyHours = Number(body.dailyStudyHours);
  const targetPercentage = Number(body.targetPercentage);

  if (!className || !board || !session) {
    return { error: 'Please provide class, board, and academic session.' };
  }
  if (!Number.isFinite(dailyStudyHours) || dailyStudyHours < 0.5 || dailyStudyHours > 18) {
    return { error: 'Daily study hours must be between 0.5 and 18.' };
  }
  if (!Number.isFinite(targetPercentage) || targetPercentage < 1 || targetPercentage > 100) {
    return { error: 'Target percentage must be between 1 and 100.' };
  }
  if (!Array.isArray(body.examRecords) || body.examRecords.length === 0 || body.examRecords.length > 20) {
    return { error: 'Include between 1 and 20 subject examination entries.' };
  }

  let totalMax = 0;
  let totalObtained = 0;
  const examRecords: VerifiedRecord[] = [];

  for (const entry of body.examRecords as RawRecord[]) {
    const subjectName = cleanString(entry?.subjectName, 60);
    const examName = cleanString(entry?.examName, 40);
    const maxMarks = Number(entry?.maxMarks);
    const obtainedMarks = Number(entry?.obtainedMarks);

    if (!subjectName || !VALID_EXAMS.has(examName)) {
      return { error: `Please select a valid exam name for ${subjectName || 'each subject'}.` };
    }
    if (!Number.isFinite(maxMarks) || maxMarks <= 0 || maxMarks > 10000) {
      return { error: `Total marks for ${subjectName} must be greater than zero.` };
    }
    if (!Number.isFinite(obtainedMarks) || obtainedMarks < 0 || obtainedMarks > maxMarks) {
      return { error: `Obtained marks for ${subjectName} cannot be negative or exceed ${maxMarks}.` };
    }

    totalMax += maxMarks;
    totalObtained += obtainedMarks;
    examRecords.push({
      subjectName,
      examName,
      maxMarks: roundTwoDecimals(maxMarks),
      obtainedMarks: roundTwoDecimals(obtainedMarks),
      percentage: roundTwoDecimals((obtainedMarks / maxMarks) * 100),
    });
  }

  return {
    data: {
      className,
      board,
      session,
      examRecords,
      totalMaxMarks: roundTwoDecimals(totalMax),
      totalObtainedMarks: roundTwoDecimals(totalObtained),
      overallPercentage: roundTwoDecimals((totalObtained / totalMax) * 100),
      difficultSubjects,
      strongestSubjects,
      difficultChapters,
      dailyStudyHours: roundTwoDecimals(dailyStudyHours),
      targetPercentage: roundTwoDecimals(targetPercentage),
    },
  };
}

function handleApiFailure(error: unknown): { status: number; message: string } {
  const detail = error instanceof Error ? error.message : String(error);
  if (detail.includes('MISSING_GEMINI_KEY')) {
    return {
      status: 503,
      message: 'Gemini API key is not configured. Open Settings > Secrets to verify GEMINI_API_KEY.',
    };
  }
  if (detail.includes('API_KEY_INVALID') || detail.includes('PERMISSION_DENIED') || detail.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API key check failed. Please verify the key in Settings > Secrets.',
    };
  }
  if (detail.includes('RESOURCE_EXHAUSTED') || detail.includes('429')) {
    return {
      status: 429,
      message: 'Request quota reached right now. Please wait briefly and try again.',
    };
  }
  return {
    status: 502,
    message: `AI request failed: ${detail.slice(0, 200)}`,
  };
}

server.post('/api/analyze', async (req: Request, res: Response) => {
  try {
    const result = parseProfilePayload(req.body ?? {});
    if ('error' in result) {
      res.status(400).json({ error: result.error });
      return;
    }

    const p = result.data;
    const ai = createGeminiClient();
    const subjectLines = p.examRecords
      .map((r) => `${r.subjectName} [${r.examName}]: ${r.obtainedMarks}/${r.maxMarks} (${r.percentage.toFixed(2)}%)`)
      .join('\n');

    const promptText = [
      `Evaluate this student's verified marks and create a practical improvement roadmap.`,
      `Class: ${p.className} | Board: ${p.board} | Session: ${p.session}`,
      `Overall: ${p.totalObtainedMarks}/${p.totalMaxMarks} (${p.overallPercentage.toFixed(2)}%)`,
      `Target: ${p.targetPercentage.toFixed(2)}% | Daily Hours: ${p.dailyStudyHours}`,
      `Difficult Subjects: ${p.difficultSubjects.join(', ') || 'Not specified'}`,
      `Strongest Subjects: ${p.strongestSubjects.join(', ') || 'Not specified'}`,
      `Difficult Chapters: ${p.difficultChapters || 'Not specified'}`,
      `Verified Marks:\n${subjectLines}`,
      `Use only the exact marks given above. Include one subjectPlans entry per subject listed. Provide a 7-day weeklySchedule matching ${p.dailyStudyHours} hours/day and 4 to 6 concrete actionSteps.`,
    ].join('\n\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are an academic mentor for EduMind AI. Reference strictly the verified exam scores provided by the student and never invent marks.',
      input: promptText,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            strengths: { type: 'array', items: { type: 'string' } },
            weakAreas: { type: 'array', items: { type: 'string' } },
            subjectPlans: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  subject: { type: 'string' },
                  currentPercentage: { type: 'number' },
                  priority: {
                    type: 'string',
                    enum: ['High Priority', 'Steady Focus', 'Maintain Strength'],
                  },
                  targetGain: { type: 'string' },
                  strategy: { type: 'string' },
                  weeklyHours: { type: 'number' },
                },
                required: ['subject', 'currentPercentage', 'priority', 'targetGain', 'strategy', 'weeklyHours'],
              },
            },
            weeklySchedule: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  day: { type: 'string' },
                  focusSubjects: { type: 'string' },
                  durationHours: { type: 'number' },
                  task: { type: 'string' },
                },
                required: ['day', 'focusSubjects', 'durationHours', 'task'],
              },
            },
            actionSteps: { type: 'array', items: { type: 'string' } },
          },
          required: ['summary', 'strengths', 'weakAreas', 'subjectPlans', 'weeklySchedule', 'actionSteps'],
        },
      },
    });

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      res.status(502).json({ error: 'Received an empty response from the AI analyzer.' });
      return;
    }

    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    const pctBySubject = new Map(p.examRecords.map((r) => [r.subjectName.toLowerCase(), r.percentage]));

    const rawSubjectPlans = Array.isArray(parsed.subjectPlans) ? parsed.subjectPlans : [];
    const subjectPlans = rawSubjectPlans.slice(0, 20).map((item) => {
      const obj = item as Record<string, unknown>;
      const subj = cleanString(obj.subject, 60);
      const exactPct = pctBySubject.get(subj.toLowerCase()) ?? Number(obj.currentPercentage) ?? 0;
      const priority =
        obj.priority === 'High Priority' ||
        obj.priority === 'Steady Focus' ||
        obj.priority === 'Maintain Strength'
          ? obj.priority
          : exactPct < 65
          ? 'High Priority'
          : exactPct < 82
          ? 'Steady Focus'
          : 'Maintain Strength';
      return {
        subject: subj,
        currentPercentage: roundTwoDecimals(exactPct),
        priority,
        targetGain: cleanString(obj.targetGain, 40) || 'Steady progress',
        strategy: cleanString(obj.strategy, 400),
        weeklyHours: Math.max(0.5, Math.min(30, roundTwoDecimals(Number(obj.weeklyHours) || 2))),
      };
    });

    const rawWeekly = Array.isArray(parsed.weeklySchedule) ? parsed.weeklySchedule : [];
    const weeklySchedule = rawWeekly.slice(0, 14).map((item) => {
      const obj = item as Record<string, unknown>;
      return {
        day: cleanString(obj.day, 20),
        focusSubjects: cleanString(obj.focusSubjects, 120),
        durationHours: Math.max(0.5, Math.min(18, roundTwoDecimals(Number(obj.durationHours) || p.dailyStudyHours))),
        task: cleanString(obj.task, 300),
      };
    });

    res.json({
      overallPercentage: p.overallPercentage,
      targetPercentage: p.targetPercentage,
      summary: cleanString(parsed.summary, 2800),
      strengths: cleanStringList(parsed.strengths, 12, 300),
      weakAreas: cleanStringList(parsed.weakAreas, 12, 300),
      subjectPlans,
      weeklySchedule,
      actionSteps: cleanStringList(parsed.actionSteps, 15, 350),
    });
  } catch (error) {
    const mapped = handleApiFailure(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

server.post('/api/tutor', async (req: Request, res: Response) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const question = cleanString(body.question, 1500);
    const subject = cleanString(body.subject, 80) || 'General Study';
    const className = cleanString(body.className, 60);
    const board = cleanString(body.board, 60);
    const difficultChapters = cleanString(body.difficultChapters, 800);

    if (!question) {
      res.status(400).json({ error: 'Please enter your question.' });
      return;
    }

    const ai = createGeminiClient();
    const lines = [
      className ? `Class: ${className}` : '',
      board ? `Board: ${board}` : '',
      `Subject: ${subject}`,
      difficultChapters ? `Challenging Chapters: ${difficultChapters}` : '',
      `Question: ${question}`,
    ].filter(Boolean);

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are the EduMind AI Tutor. Explain concepts clearly with step-by-step reasoning. Never invent exam scores or student records.',
      input: lines.join('\n'),
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      res.status(502).json({ error: 'Empty tutor response received. Please retry.' });
      return;
    }

    res.json({ answer: answer.slice(0, 3900) });
  } catch (error) {
    const mapped = handleApiFailure(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function boot() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    server.use(vite.middlewares);
  } else {
    const distDir = path.resolve(currentDir, 'dist');
    server.use(express.static(distDir));
    server.use((_req, res) => {
      const htmlPath = path.join(distDir, 'index.html');
      if (fs.existsSync(htmlPath)) {
        res.sendFile(htmlPath);
      } else {
        res.status(404).send('App build not found.');
      }
    });
  }

  server.listen(port, '0.0.0.0', () => {
    console.log(`EduMind AI running on port ${port}`);
  });
}

boot().catch((err) => {
  console.error('Server boot error:', err);
  process.exit(1);
});
