import type {
  Quiz,
  QuizResult,
  QuizSubmission,
} from '../types/quiz';
import { API_BASE_URL, apiRequest } from './apiClient';
import { toError } from './errorHelper';

interface ApiQuizSummary {
  quizId: number;
  title: string;
  topic?: string;
  description: string;
  attemptCount: number;
  lastScore: number | null;
  lastAttemptId: number | null;
  isSolutionUnlocked: boolean;
}

interface ApiAnswerOption {
  answerOptionId: number;
  text?: string | null;
  answerText?: string | null;
  imageUrl?: string | null;
  ImageUrl?: string | null;
}

interface ApiQuestion {
  questionId: number;
  text?: string | null;
  questionText?: string | null;
  allowMultipleAnswers: boolean;
  imageUrl?: string | null;
  ImageUrl?: string | null;
  answerOptions: ApiAnswerOption[];
}

interface ApiQuiz {
  quizId: number;
  title: string;
  topic?: string;
  description: string;
  isSolutionUnlocked?: boolean;
  questions: ApiQuestion[];
}

// Converts relative image paths to full API URLs.
function getImageUrl(
  imageUrl?: string | null
): string | undefined {
  if (!imageUrl) {
    return undefined;
  }

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  const path = imageUrl.startsWith('/')
    ? imageUrl
    : `/${imageUrl}`;

  const imagePath = path.startsWith('/images/')
    ? path
    : `/images${path}`;

  return `${API_BASE_URL}${imagePath}`;
}

export const quizService = {
  async getQuizzes(
    search?: string,
    topic?: string
  ): Promise<Quiz[]> {
    const params = new URLSearchParams();

    if (search) {
      params.set('search', search);
    }

    if (topic) {
      params.set('topic', topic);
    }

    const response = await apiRequest(
      `/api/quizzes?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error('Could not load the quizzes.');
    }

    const data: ApiQuizSummary[] = await response.json();

    return data.map(quiz => ({
      id: quiz.quizId,
      title: quiz.title,
      topic: quiz.topic,
      description: quiz.description,
      attemptsCount: quiz.attemptCount,
      lastResult: quiz.lastScore ?? undefined,
      lastAttemptId: quiz.lastAttemptId ?? undefined,
      isSolutionAvailable: quiz.isSolutionUnlocked,
    }));
  },

  async getSolution(attemptId: number) {
    const response = await apiRequest(
      `/api/quizattempts/${attemptId}/solution`
    );

    if (!response.ok) {
      throw new Error(
        response.status === 403
          ? 'The solution is not available for this attempt.'
          : 'Could not load the solution.'
      );
    }

    return response.json();
  },

  async getQuizById(id: number): Promise<Quiz> {
    const response = await apiRequest(
      `/api/quizzes/${id}/take`
    );

    if (!response.ok) {
      throw new Error('Could not load the quiz.');
    }

    const data: ApiQuiz = await response.json();

    return {
      id: data.quizId,
      title: data.title,
      topic: data.topic,
      description: data.description,
      isSolutionAvailable: data.isSolutionUnlocked ?? false,
      questions: data.questions.map(question => ({
        id: question.questionId,
        quizId: data.quizId,
        text: question.text ?? question.questionText ?? '',
        isMultipleChoice: question.allowMultipleAnswers,
        imageUrl: getImageUrl(
          question.imageUrl ?? question.ImageUrl
        ),
        answerOptions: question.answerOptions.map(option => ({
          id: option.answerOptionId,
          text: option.text ?? option.answerText ?? '',
          imageUrl: getImageUrl(
            option.imageUrl ?? option.ImageUrl
          ),
        })),
      })),
    };
  },

  async submitQuiz(
    quizId: number,
    submission: QuizSubmission
  ): Promise<QuizResult> {
    const payload = {
      QuizId: quizId,
      Answers: Object.entries(submission.answers).map(
        ([questionId, selectedIds]) => ({
          QuestionId: Number(questionId),
          SelectedAnswerOptionIds: selectedIds,
        })
      ),
    };

    const response = await apiRequest('/api/quizattempts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      // Shows the API's reason when there is one
      throw await toError(
        response,
        'Submission failed. Please try again.'
      );
    }

    const result: QuizResult = await response.json();

    return result;
  },
};