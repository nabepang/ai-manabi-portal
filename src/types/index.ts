export type AppMode = 'top' | 'admin' | 'student';

export type AdminTab = 'staff' | 'cards' | 'assignments' | 'docs' | 'settings';

export interface QuizQuestion {
  id: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

export interface StaffCourse {
  id: string;
  title: string;
  category: string;
  durationMinutes: number;
  keyPoints: string[];
  quiz: QuizQuestion[];
}

export interface StaffMember {
  id: string;
  name: string;
  department: string;
  role: string;
  consentToShare: boolean;
  completedCourseIds: string[];
  quizPassedCourseIds: string[];
  certificateNumber: string | null;
  lastStudyDate: string;
}

export interface StudentCard {
  seatNumber: number;
  passcode: string;
}

export interface Classroom {
  id: string;
  name: string;
  academicYear: string;
  classCode: string;
  studentCount: number;
  cards: StudentCard[];
  createdAt: string;
}

export interface Assignment {
  id: string;
  classId: string;
  title: string;
  targetType: 'lesson' | 'prompt';
  targetId: string;
  dueDate: string;
  comment: string;
  teacherVerified: boolean;
  createdAt: string;
}

export interface StudentReflection {
  id: string;
  date: string;
  activityTitle: string;
  reflectionText: string;
}

export interface StudentProgress {
  classId: string;
  seatNumber: number;
  completedLessonIds: string[];
  quizScores: Record<string, number>;
  promptBuildCount: number;
  completedAssignmentIds: string[];
  reflections: StudentReflection[];
  lastStudyDate: string | null;
}

export interface StudentLessonSlide {
  title: string;
  content: string;
  highlight: string;
}

export interface StudentLesson {
  id: string;
  category: '基礎' | '安全' | '活用' | '探究';
  title: string;
  durationMinutes: number;
  slides: StudentLessonSlide[];
  quiz: QuizQuestion[];
}

export interface PromptSixElements {
  purpose: string;
  request: string;
  role: string;
  material: string;
  constraints: string;
  outputFormat: string;
}

export interface ThinkingPromptTemplate {
  id: string;
  scene: '調べ学習' | '文章見直し' | '発表・プレゼン' | '探究・ルール' | 'やさしい整理';
  title: string;
  summary: string;
  elements: PromptSixElements;
  teacherVerified: boolean;
  updatedAt: string;
}

export interface AISettings {
  mode: 'demo' | 'api';
  provider: 'gemini' | 'openai';
  apiKey: string;
  model: string;
  saveKeyToLocal: boolean;
}

export interface SchoolDocConfig {
  organizationName: string;
  leaderName: string;
  contactPerson: string;
  issueDate: string;
  retentionDays: number;
}

export interface PortalState {
  staffMembers: StaffMember[];
  classrooms: Classroom[];
  assignments: Assignment[];
  studentProgressList: StudentProgress[];
  promptTemplates: ThinkingPromptTemplate[];
  showRanking: boolean;
  aiSettings: AISettings;
  docConfig: SchoolDocConfig;
}

export interface StudentSession {
  classId: string;
  classCode: string;
  className: string;
  academicYear: string;
  seatNumber: number;
}
