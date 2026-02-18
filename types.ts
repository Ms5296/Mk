
export enum TimerType {
  NONE = 'NONE',
  AUTO = 'AUTO',
  MANUAL = 'MANUAL'
}

export interface ExamConfig {
  studentName: string;
  numQuestions: number;
  numOptions: 2 | 4 | 5;
  marksPerCorrect: number;
  negativeMarks: number;
  timerType: TimerType;
  manualTimeLimit?: number; // in seconds
}

export interface ExamSession {
  config: ExamConfig;
  startTime: number;
  userAnswers: Record<number, string | null>;
  correctAnswers: Record<number, string>;
}

export interface ExamResult {
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  score: number;
  maxScore: number;
  percentage: number;
  isPassed: boolean;
  timeTaken: number;
}
