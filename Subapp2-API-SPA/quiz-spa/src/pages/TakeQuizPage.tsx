import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Quiz, QuizSubmission } from '../types/quiz';
import { quizService } from '../services/quizService';
import { QuestionCard } from '../components/quiz/QuestionCard';

export const TakeQuizPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<
    Record<number, number[]>
  >({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(
    null
  );

  useEffect(() => {
    let active = true;

    async function fetchQuiz() {
      const quizId = Number(id);

      if (!Number.isInteger(quizId) || quizId <= 0) {
        if (active) {
          setError('Invalid quiz ID.');
          setLoading(false);
        }

        return;
      }

      try {
        const data = await quizService.getQuizById(quizId);

        if (active) {
          setQuiz(data);
          setAnswers({});
          setError(null);
        }
      } catch {
        if (active) {
          setError('Could not load the quiz.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void fetchQuiz();

    return () => {
      active = false;
    };
  }, [id]);

  const handleAnswerChange = (
    questionId: number,
    optionId: number
  ) => {
    const question = quiz?.questions?.find(
      item => item.id === questionId
    );

    if (!question) {
      return;
    }

    setAnswers(previous => {
      const current = previous[questionId] ?? [];

      if (question.isMultipleChoice) {
        const updated = current.includes(optionId)
          ? current.filter(item => item !== optionId)
          : [...current, optionId];

        return { ...previous, [questionId]: updated };
      }

      return { ...previous, [questionId]: [optionId] };
    });
  };

  const handleSubmit = async () => {
    if (!quiz || submitting) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const submission: QuizSubmission = {
        quizId: quiz.id,
        answers,
      };

      const result = await quizService.submitQuiz(
        quiz.id,
        submission
      );

      navigate(`/quiz/${quiz.id}/result`, {
        state: { result },
      });
    } catch {
      setSubmitError('Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="quiz-page-container" role="status">
        Loading quiz...
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-page-container">
        <p role="alert">{error}</p>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="quiz-page-container">
        <p className="muted">Quiz not found.</p>
      </div>
    );
  }

  const questions = quiz.questions ?? [];

  return (
    <div className="quiz-page-container">
      <h1>{quiz.title}</h1>
      <p className="muted">{quiz.description}</p>

      {questions.length === 0 ? (
        <p className="muted">This quiz has no questions yet.</p>
      ) : (
        <>
          <fieldset
            disabled={submitting}
            style={{ border: 0, padding: 0, margin: 0 }}
          >
            <legend className="muted">Quiz questions</legend>

            {questions.map(question => (
              <QuestionCard
                key={question.id}
                question={question}
                selectedAnswers={answers[question.id] ?? []}
                onAnswerChange={handleAnswerChange}
              />
            ))}
          </fieldset>

          {submitError && (
            <p role="alert">{submitError}</p>
          )}

          {submitting && (
            <p role="status">Submitting answers...</p>
          )}

          <button
            type="button"
            className="btn btn-dark"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit answers'}
          </button>
        </>
      )}
    </div>
  );
};