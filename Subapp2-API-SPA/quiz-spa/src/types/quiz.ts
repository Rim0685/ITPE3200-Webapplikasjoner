export interface AnswerOption {
  id: number;
  text: string;
  imageUrl?: string;
  isCorrect?: boolean;
}

export interface Question {
  id: number;
  quizId: number;
  text: string;
  isMultipleChoice: boolean;
  answerOptions: AnswerOption[];
  imageUrl?: string | null;
}

export interface Quiz {
  id: number;
  title: string;
  topic?: string;
  description: string;
  isSolutionAvailable: boolean;
  lastResult?: number;
  attemptsCount?: number;
  lastAttemptId?: number;
  questions?: Question[];
}

export interface QuizSubmission {
  quizId: number;
  answers: { [questionId: number]: number[] };
}

export interface QuestionResult {
  questionId?: number;
  QuestionId?: number;
  wasFullyCorrect?: boolean;
  WasFullyCorrect?: boolean;
}

export interface QuizResult {
  quizAttemptId?: number;
  attemptCount?: number;
  isSolutionUnlocked?: boolean;
  score?: number;
  Score?: number;
  maxScore?: number;
  MaxScore?: number;
  feedback?: string;
  Feedback?: string;
  questionResults?: QuestionResult[];
  QuestionResults?: QuestionResult[];
}

export interface QuizAttemptSummary {
  quizAttemptId: number;
  quizTitle: string;
  score: number;
  maxScore: number;
  completedAt: string;
}