import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  AcademicAnalysisData,
  AcademicProfileData,
  StudentRecord,
  TutorMessageData,
  ValidatedExamRecord,
} from '../types/academic';

const PROFILE_DOC_ID = 'current';
const ANALYSIS_DOC_ID = 'latest';

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  return Date.now();
}

export async function ensureStudentAccount(params: {
  uid: string;
  email: string;
  displayName: string;
}): Promise<StudentRecord> {
  const path = `students/${params.uid}`;
  const ref = doc(db, 'students', params.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: String(data.uid),
        email: String(data.email),
        displayName: String(data.displayName || params.displayName || 'Student'),
        hasCompletedOnboarding: Boolean(data.hasCompletedOnboarding),
        createdAtMs: toMillis(data.createdAt),
        updatedAtMs: toMillis(data.updatedAt),
      };
    }

    const safeName = (params.displayName.trim() || params.email.split('@')[0] || 'Student').slice(0, 120);
    await setDoc(ref, {
      uid: params.uid,
      email: params.email.trim().slice(0, 254),
      displayName: safeName,
      hasCompletedOnboarding: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const created = await getDoc(ref);
    const data = created.data();
    return {
      uid: params.uid,
      email: params.email,
      displayName: safeName,
      hasCompletedOnboarding: false,
      createdAtMs: toMillis(data?.createdAt),
      updatedAtMs: toMillis(data?.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadStudentWorkspace(uid: string): Promise<{
  profile: AcademicProfileData | null;
  analysis: AcademicAnalysisData | null;
  messages: TutorMessageData[];
}> {
  const profilePath = `students/${uid}/academicProfiles/${PROFILE_DOC_ID}`;
  const analysisPath = `students/${uid}/academicAnalyses/${ANALYSIS_DOC_ID}`;
  const messagesPath = `students/${uid}/tutorMessages`;

  let profile: AcademicProfileData | null = null;
  let analysis: AcademicAnalysisData | null = null;
  let messages: TutorMessageData[] = [];

  try {
    const pSnap = await getDoc(doc(db, 'students', uid, 'academicProfiles', PROFILE_DOC_ID));
    if (pSnap.exists()) {
      const d = pSnap.data();
      profile = {
        ownerId: String(d.ownerId),
        className: String(d.className),
        board: String(d.board),
        session: String(d.session),
        subjects: Array.isArray(d.subjects) ? d.subjects.map(String) : [],
        examRecords: Array.isArray(d.examRecords) ? (d.examRecords as ValidatedExamRecord[]) : [],
        totalMaxMarks: Number(d.totalMaxMarks),
        totalObtainedMarks: Number(d.totalObtainedMarks),
        overallPercentage: Number(d.overallPercentage),
        difficultSubjects: Array.isArray(d.difficultSubjects) ? d.difficultSubjects.map(String) : [],
        strongestSubjects: Array.isArray(d.strongestSubjects) ? d.strongestSubjects.map(String) : [],
        difficultChapters: String(d.difficultChapters ?? ''),
        dailyStudyHours: Number(d.dailyStudyHours),
        targetPercentage: Number(d.targetPercentage),
        analysisStatus:
          d.analysisStatus === 'ready' || d.analysisStatus === 'stale' ? d.analysisStatus : 'pending',
        createdAtMs: toMillis(d.createdAt),
        updatedAtMs: toMillis(d.updatedAt),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  try {
    const aSnap = await getDoc(doc(db, 'students', uid, 'academicAnalyses', ANALYSIS_DOC_ID));
    if (aSnap.exists()) {
      const d = aSnap.data();
      analysis = {
        ownerId: String(d.ownerId),
        profileUpdatedAtMs: Number(d.profileUpdatedAtMs || 0),
        overallPercentage: Number(d.overallPercentage || 0),
        targetPercentage: Number(d.targetPercentage || 0),
        summary: String(d.summary || ''),
        strengths: Array.isArray(d.strengths) ? d.strengths.map(String) : [],
        weakAreas: Array.isArray(d.weakAreas) ? d.weakAreas.map(String) : [],
        subjectPlans: Array.isArray(d.subjectPlans) ? d.subjectPlans : [],
        weeklySchedule: Array.isArray(d.weeklySchedule) ? d.weeklySchedule : [],
        actionSteps: Array.isArray(d.actionSteps) ? d.actionSteps.map(String) : [],
        generatedAtMs: toMillis(d.generatedAt),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, analysisPath);
  }

  try {
    const q = query(
      collection(db, 'students', uid, 'tutorMessages'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'asc'),
      limit(50)
    );
    const mSnap = await getDocs(q);
    messages = mSnap.docs.map((item) => {
      const d = item.data();
      return {
        id: item.id,
        ownerId: String(d.ownerId),
        role: d.role === 'tutor' ? 'tutor' : 'student',
        content: String(d.content || ''),
        subject: String(d.subject || 'General Study'),
        createdAtMs: toMillis(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, messagesPath);
  }

  return { profile, analysis, messages };
}

export async function saveAcademicProfile(
  uid: string,
  payload: {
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
    analysisStatus: 'pending' | 'ready' | 'stale';
  }
): Promise<AcademicProfileData> {
  const path = `students/${uid}/academicProfiles/${PROFILE_DOC_ID}`;
  const ref = doc(db, 'students', uid, 'academicProfiles', PROFILE_DOC_ID);
  const studentRef = doc(db, 'students', uid);

  const sanitized = {
    className: payload.className.trim().slice(0, 60),
    board: payload.board.trim().slice(0, 60),
    session: payload.session.trim().slice(0, 40),
    subjects: payload.subjects.map((s) => s.trim().slice(0, 60)).slice(0, 20),
    examRecords: payload.examRecords.slice(0, 20).map((r) => ({
      subjectName: r.subjectName.trim().slice(0, 60),
      examName: r.examName,
      maxMarks: r.maxMarks,
      obtainedMarks: r.obtainedMarks,
      percentage: r.percentage,
    })),
    totalMaxMarks: payload.totalMaxMarks,
    totalObtainedMarks: payload.totalObtainedMarks,
    overallPercentage: payload.overallPercentage,
    difficultSubjects: payload.difficultSubjects.map((s) => s.trim().slice(0, 60)).slice(0, 20),
    strongestSubjects: payload.strongestSubjects.map((s) => s.trim().slice(0, 60)).slice(0, 20),
    difficultChapters: payload.difficultChapters.trim().slice(0, 1500),
    dailyStudyHours: payload.dailyStudyHours,
    targetPercentage: payload.targetPercentage,
    analysisStatus: payload.analysisStatus,
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await updateDoc(studentRef, {
      hasCompletedOnboarding: true,
      updatedAt: serverTimestamp(),
    });

    const refreshed = await getDoc(ref);
    const d = refreshed.data();
    return {
      ownerId: uid,
      ...sanitized,
      createdAtMs: toMillis(d?.createdAt),
      updatedAtMs: toMillis(d?.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAcademicAnalysis(
  uid: string,
  profileUpdatedAtMs: number,
  analysis: Omit<AcademicAnalysisData, 'ownerId' | 'profileUpdatedAtMs' | 'generatedAtMs'>
): Promise<AcademicAnalysisData> {
  const path = `students/${uid}/academicAnalyses/${ANALYSIS_DOC_ID}`;
  const ref = doc(db, 'students', uid, 'academicAnalyses', ANALYSIS_DOC_ID);
  const profileRef = doc(db, 'students', uid, 'academicProfiles', PROFILE_DOC_ID);

  const sanitized = {
    profileUpdatedAtMs,
    overallPercentage: analysis.overallPercentage,
    targetPercentage: analysis.targetPercentage,
    summary: analysis.summary.trim().slice(0, 3000),
    strengths: analysis.strengths.map((s) => s.trim().slice(0, 300)).slice(0, 12),
    weakAreas: analysis.weakAreas.map((s) => s.trim().slice(0, 300)).slice(0, 12),
    subjectPlans: analysis.subjectPlans.slice(0, 20),
    weeklySchedule: analysis.weeklySchedule.slice(0, 14),
    actionSteps: analysis.actionSteps.map((s) => s.trim().slice(0, 350)).slice(0, 15),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        ...sanitized,
        generatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        ...sanitized,
        generatedAt: serverTimestamp(),
      });
    }

    await updateDoc(profileRef, {
      analysisStatus: 'ready',
      updatedAt: serverTimestamp(),
    });

    const refreshed = await getDoc(ref);
    return {
      ownerId: uid,
      ...sanitized,
      generatedAtMs: toMillis(refreshed.data()?.generatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function addTutorMessage(
  uid: string,
  entry: { role: 'student' | 'tutor'; content: string; subject: string }
): Promise<TutorMessageData> {
  const colRef = collection(db, 'students', uid, 'tutorMessages');
  const newRef = doc(colRef);
  const path = `students/${uid}/tutorMessages/${newRef.id}`;

  const clean = {
    ownerId: uid,
    role: entry.role,
    content: entry.content.trim().slice(0, 4000),
    subject: (entry.subject.trim() || 'General Study').slice(0, 80),
  };

  try {
    await setDoc(newRef, {
      ...clean,
      createdAt: serverTimestamp(),
    });
    return {
      id: newRef.id,
      ...clean,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAcademicProfileData(uid: string): Promise<void> {
  const path = `students/${uid}/academicProfiles/${PROFILE_DOC_ID}`;
  try {
    await deleteDoc(doc(db, 'students', uid, 'academicProfiles', PROFILE_DOC_ID));
    await deleteDoc(doc(db, 'students', uid, 'academicAnalyses', ANALYSIS_DOC_ID));
    await updateDoc(doc(db, 'students', uid), {
      hasCompletedOnboarding: false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
