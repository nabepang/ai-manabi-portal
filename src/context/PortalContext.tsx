import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_DOC_CONFIG,
  INITIAL_PORTAL_STATE,
  STAFF_COURSES,
} from '../data/initialData';
import type {
  AISettings,
  Assignment,
  Classroom,
  PortalState,
  SchoolDocConfig,
  StaffMember,
  StudentProgress,
  StudentSession,
  ThinkingPromptTemplate,
} from '../types';
import { generateClassCode, generateFriendlyPasscode } from '../utils/passcodeAndQr';

const STORAGE_KEY = 'ai_manabi_portal_v1';
const SESSION_KEY = 'ai_manabi_student_session_v1';
const API_KEY_SESSION_KEY = 'ai_manabi_api_key_session_v1';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadInitialState(): PortalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return INITIAL_PORTAL_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<PortalState>;
    const sessionApiKey = sessionStorage.getItem(API_KEY_SESSION_KEY) || '';
    const mergedAiSettings: AISettings = {
      ...INITIAL_PORTAL_STATE.aiSettings,
      ...(parsed.aiSettings ?? {}),
      apiKey:
        parsed.aiSettings?.saveKeyToLocal && parsed.aiSettings?.apiKey
          ? parsed.aiSettings.apiKey
          : sessionApiKey,
    };

    return {
      staffMembers: parsed.staffMembers ?? INITIAL_PORTAL_STATE.staffMembers,
      classrooms: parsed.classrooms ?? INITIAL_PORTAL_STATE.classrooms,
      assignments: parsed.assignments ?? INITIAL_PORTAL_STATE.assignments,
      studentProgressList:
        parsed.studentProgressList ?? INITIAL_PORTAL_STATE.studentProgressList,
      promptTemplates:
        parsed.promptTemplates ?? INITIAL_PORTAL_STATE.promptTemplates,
      showRanking:
        typeof parsed.showRanking === 'boolean'
          ? parsed.showRanking
          : INITIAL_PORTAL_STATE.showRanking,
      aiSettings: mergedAiSettings,
      docConfig: { ...DEFAULT_DOC_CONFIG, ...(parsed.docConfig ?? {}) },
    };
  } catch {
    return INITIAL_PORTAL_STATE;
  }
}

function loadInitialStudentSession(): StudentSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as StudentSession) : null;
  } catch {
    return null;
  }
}

export function isDateExpired(dateStr: string | null, retentionDays: number): boolean {
  if (!dateStr) return false;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return false;
  const diffDays = (Date.now() - target.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays > retentionDays;
}

export function computeRetentionDeadline(
  dateStr: string | null,
  retentionDays: number
): string | null {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  target.setDate(target.getDate() + retentionDays);
  return target.toISOString().slice(0, 10);
}

interface PortalContextValue {
  state: PortalState;
  studentSession: StudentSession | null;
  addStaffMember: (name: string, department: string, role: string) => void;
  toggleStaffConsent: (staffId: string) => void;
  recordStaffQuizResult: (staffId: string, courseId: string, passed: boolean) => void;
  createClassroom: (name: string, academicYear: string, studentCount: number) => Classroom;
  regenerateClassPasscodes: (classId: string, seatNumber?: number) => void;
  addAssignment: (input: Omit<Assignment, 'id' | 'createdAt'>) => void;
  deleteAssignment: (assignmentId: string) => void;
  toggleShowRanking: () => void;
  updatePromptTemplate: (template: ThinkingPromptTemplate) => void;
  updateAISettings: (next: AISettings) => void;
  updateDocConfig: (next: SchoolDocConfig) => void;
  loginStudent: (
    classCode: string,
    seatNumber: number,
    passcode: string
  ) => { ok: boolean; error?: string };
  logoutStudent: () => void;
  recordStudentLessonResult: (
    lessonId: string,
    scorePercent: number,
    passed: boolean
  ) => void;
  recordPromptBuilderActivity: (
    activityTitle: string,
    reflectionText: string
  ) => void;
  deleteClassData: (classId: string) => void;
  purgeExpiredData: () => number;
  clearAllData: () => void;
  resetToDemoData: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PortalState>(loadInitialState);
  const [studentSession, setStudentSession] = useState<StudentSession | null>(
    loadInitialStudentSession
  );

  // localStorageへ自動保存（APIキーは設定に応じてlocalStorageまたはsessionStorageへ分離）
  useEffect(() => {
    try {
      const stateToPersist: PortalState = {
        ...state,
        aiSettings: {
          ...state.aiSettings,
          apiKey: state.aiSettings.saveKeyToLocal ? state.aiSettings.apiKey : '',
        },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToPersist));
      if (state.aiSettings.apiKey) {
        sessionStorage.setItem(API_KEY_SESSION_KEY, state.aiSettings.apiKey);
      } else {
        sessionStorage.removeItem(API_KEY_SESSION_KEY);
      }
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // 別タブで生徒・教職員が操作した際も同期
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        setState(loadInitialState());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addStaffMember = (name: string, department: string, role: string) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    const newStaff: StaffMember = {
      id: `st-${Date.now()}`,
      name: cleanName,
      department: department.trim() || '教育・支援部',
      role: role.trim() || '教職員・支援員',
      consentToShare: true,
      completedCourseIds: [],
      quizPassedCourseIds: [],
      certificateNumber: null,
      lastStudyDate: todayIso(),
    };
    setState((prev) => ({
      ...prev,
      staffMembers: [...prev.staffMembers, newStaff],
    }));
  };

  const toggleStaffConsent = (staffId: string) => {
    setState((prev) => ({
      ...prev,
      staffMembers: prev.staffMembers.map((s) =>
        s.id === staffId ? { ...s, consentToShare: !s.consentToShare } : s
      ),
    }));
  };

  const recordStaffQuizResult = (
    staffId: string,
    courseId: string,
    passed: boolean
  ) => {
    setState((prev) => ({
      ...prev,
      staffMembers: prev.staffMembers.map((s) => {
        if (s.id !== staffId) return s;
        const completed = Array.from(new Set([...s.completedCourseIds, courseId]));
        const passedList = passed
          ? Array.from(new Set([...s.quizPassedCourseIds, courseId]))
          : s.quizPassedCourseIds;
        const allPassed = STAFF_COURSES.every((c) => passedList.includes(c.id));
        const cert =
          s.certificateNumber ??
          (allPassed
            ? `CERT-${new Date().getFullYear()}-${String(
                100 + Math.floor(Math.random() * 899)
              )}`
            : null);

        return {
          ...s,
          completedCourseIds: completed,
          quizPassedCourseIds: passedList,
          certificateNumber: cert,
          lastStudyDate: todayIso(),
        };
      }),
    }));
  };

  const createClassroom = (
    name: string,
    academicYear: string,
    studentCount: number
  ): Classroom => {
    const count = Math.max(1, Math.min(50, studentCount));
    const existingCodes = new Set(state.classrooms.map((c) => c.classCode));
    let classCode = generateClassCode(name);
    while (existingCodes.has(classCode)) {
      classCode = generateClassCode();
    }

    const cards = Array.from({ length: count }, (_, idx) => ({
      seatNumber: idx + 1,
      passcode: generateFriendlyPasscode(),
    }));

    const classroom: Classroom = {
      id: `cls-${Date.now()}`,
      name: name.trim() || '新しいクラス',
      academicYear: academicYear.trim() || '2026',
      classCode,
      studentCount: count,
      cards,
      createdAt: todayIso(),
    };

    setState((prev) => ({
      ...prev,
      classrooms: [classroom, ...prev.classrooms],
    }));

    return classroom;
  };

  const regenerateClassPasscodes = (classId: string, seatNumber?: number) => {
    setState((prev) => ({
      ...prev,
      classrooms: prev.classrooms.map((cls) => {
        if (cls.id !== classId) return cls;
        return {
          ...cls,
          cards: cls.cards.map((card) =>
            seatNumber === undefined || card.seatNumber === seatNumber
              ? { ...card, passcode: generateFriendlyPasscode() }
              : card
          ),
        };
      }),
    }));
  };

  const addAssignment = (input: Omit<Assignment, 'id' | 'createdAt'>) => {
    const item: Assignment = {
      ...input,
      id: `asg-${Date.now()}`,
      createdAt: todayIso(),
    };
    setState((prev) => ({
      ...prev,
      assignments: [item, ...prev.assignments],
    }));
  };

  const deleteAssignment = (assignmentId: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== assignmentId),
    }));
  };

  const toggleShowRanking = () => {
    setState((prev) => ({ ...prev, showRanking: !prev.showRanking }));
  };

  const updatePromptTemplate = (template: ThinkingPromptTemplate) => {
    setState((prev) => ({
      ...prev,
      promptTemplates: prev.promptTemplates.map((t) =>
        t.id === template.id ? { ...template, updatedAt: todayIso() } : t
      ),
    }));
  };

  const updateAISettings = (next: AISettings) => {
    setState((prev) => ({ ...prev, aiSettings: next }));
  };

  const updateDocConfig = (next: SchoolDocConfig) => {
    setState((prev) => ({ ...prev, docConfig: next }));
  };

  const loginStudent = (
    classCodeInput: string,
    seatNumber: number,
    passcodeInput: string
  ): { ok: boolean; error?: string } => {
    const normalizedCode = classCodeInput.trim().toUpperCase();
    const normalizedPass = passcodeInput.trim();

    const classroom = state.classrooms.find(
      (c) => c.classCode.toUpperCase() === normalizedCode
    );
    if (!classroom) {
      return {
        ok: false,
        error: 'クラスコードが見つかりません。カードに書かれたコードを確かめてください。',
      };
    }

    const card = classroom.cards.find((c) => c.seatNumber === seatNumber);
    if (!card) {
      return {
        ok: false,
        error: '出席番号が見つかりません。カードの番号を確かめてください。',
      };
    }

    if (card.passcode !== normalizedPass) {
      return {
        ok: false,
        error: '合言葉がちがいます。ひらがなと「-（ハイフン）数字」をそのまま入力してください。',
      };
    }

    const session: StudentSession = {
      classId: classroom.id,
      classCode: classroom.classCode,
      className: classroom.name,
      academicYear: classroom.academicYear,
      seatNumber,
    };
    setStudentSession(session);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { ok: true };
  };

  const logoutStudent = () => {
    setStudentSession(null);
    sessionStorage.removeItem(SESSION_KEY);
  };

  const recordStudentLessonResult = (
    lessonId: string,
    scorePercent: number,
    passed: boolean
  ) => {
    if (!studentSession) return;
    const { classId, seatNumber } = studentSession;

    setState((prev) => {
      const matchingAssignmentIds = prev.assignments
        .filter(
          (a) =>
            a.classId === classId &&
            a.targetType === 'lesson' &&
            a.targetId === lessonId
        )
        .map((a) => a.id);

      const existing = prev.studentProgressList.find(
        (p) => p.classId === classId && p.seatNumber === seatNumber
      );

      const base: StudentProgress = existing ?? {
        classId,
        seatNumber,
        completedLessonIds: [],
        quizScores: {},
        promptBuildCount: 0,
        completedAssignmentIds: [],
        reflections: [],
        lastStudyDate: null,
      };

      const prevBest = base.quizScores[lessonId] ?? 0;
      const updated: StudentProgress = {
        ...base,
        completedLessonIds: passed
          ? Array.from(new Set([...base.completedLessonIds, lessonId]))
          : base.completedLessonIds,
        quizScores: {
          ...base.quizScores,
          [lessonId]: Math.max(prevBest, scorePercent),
        },
        completedAssignmentIds: passed
          ? Array.from(
              new Set([...base.completedAssignmentIds, ...matchingAssignmentIds])
            )
          : base.completedAssignmentIds,
        lastStudyDate: todayIso(),
      };

      const others = prev.studentProgressList.filter(
        (p) => !(p.classId === classId && p.seatNumber === seatNumber)
      );
      return {
        ...prev,
        studentProgressList: [...others, updated],
      };
    });
  };

  const recordPromptBuilderActivity = (
    activityTitle: string,
    reflectionText: string
  ) => {
    if (!studentSession) return;
    const { classId, seatNumber } = studentSession;

    setState((prev) => {
      const promptAssignments = prev.assignments
        .filter((a) => a.classId === classId && a.targetType === 'prompt')
        .map((a) => a.id);

      const existing = prev.studentProgressList.find(
        (p) => p.classId === classId && p.seatNumber === seatNumber
      );

      const base: StudentProgress = existing ?? {
        classId,
        seatNumber,
        completedLessonIds: [],
        quizScores: {},
        promptBuildCount: 0,
        completedAssignmentIds: [],
        reflections: [],
        lastStudyDate: null,
      };

      const cleanReflection = reflectionText.trim();
      const updated: StudentProgress = {
        ...base,
        promptBuildCount: base.promptBuildCount + 1,
        completedAssignmentIds: Array.from(
          new Set([...base.completedAssignmentIds, ...promptAssignments])
        ),
        reflections: cleanReflection
          ? [
              {
                id: `ref-${Date.now()}`,
                date: todayIso(),
                activityTitle,
                reflectionText: cleanReflection,
              },
              ...base.reflections,
            ]
          : base.reflections,
        lastStudyDate: todayIso(),
      };

      const others = prev.studentProgressList.filter(
        (p) => !(p.classId === classId && p.seatNumber === seatNumber)
      );
      return {
        ...prev,
        studentProgressList: [...others, updated],
      };
    });
  };

  const deleteClassData = (classId: string) => {
    setState((prev) => ({
      ...prev,
      classrooms: prev.classrooms.filter((c) => c.id !== classId),
      assignments: prev.assignments.filter((a) => a.classId !== classId),
      studentProgressList: prev.studentProgressList.filter(
        (p) => p.classId !== classId
      ),
    }));
    if (studentSession?.classId === classId) {
      logoutStudent();
    }
  };

  const purgeExpiredData = (): number => {
    const retentionDays = state.docConfig.retentionDays;
    let removedCount = 0;
    setState((prev) => {
      const kept = prev.studentProgressList.filter((p) => {
        const expired = isDateExpired(p.lastStudyDate, retentionDays);
        if (expired) removedCount += 1;
        return !expired;
      });
      return {
        ...prev,
        studentProgressList: kept,
      };
    });
    return removedCount;
  };

  const clearAllData = () => {
    const emptyState: PortalState = {
      staffMembers: [],
      classrooms: [],
      assignments: [],
      studentProgressList: [],
      promptTemplates: INITIAL_PORTAL_STATE.promptTemplates,
      showRanking: false,
      aiSettings: {
        ...INITIAL_PORTAL_STATE.aiSettings,
        mode: state.aiSettings.mode,
        provider: state.aiSettings.provider,
        model: state.aiSettings.model,
        apiKey: '',
        saveKeyToLocal: false,
      },
      docConfig: DEFAULT_DOC_CONFIG,
    };
    setState(emptyState);
    logoutStudent();
    sessionStorage.removeItem(API_KEY_SESSION_KEY);
  };

  const resetToDemoData = () => {
    setState(INITIAL_PORTAL_STATE);
    logoutStudent();
  };

  const value = useMemo<PortalContextValue>(
    () => ({
      state,
      studentSession,
      addStaffMember,
      toggleStaffConsent,
      recordStaffQuizResult,
      createClassroom,
      regenerateClassPasscodes,
      addAssignment,
      deleteAssignment,
      toggleShowRanking,
      updatePromptTemplate,
      updateAISettings,
      updateDocConfig,
      loginStudent,
      logoutStudent,
      recordStudentLessonResult,
      recordPromptBuilderActivity,
      deleteClassData,
      purgeExpiredData,
      clearAllData,
      resetToDemoData,
    }),
    [state, studentSession]
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used within PortalProvider');
  }
  return ctx;
}
