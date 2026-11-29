import { Link } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import type { Quiz } from '../types/quiz';
import { quizService } from '../services/quizService';
import { QuizFilters } from '../components/quiz/QuizFilters';

export const QuizListPage: React.FC = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadInitialQuizzes = async () => {
      try {
        const data = await quizService.getQuizzes();

        if (!active) {
          return;
        }

        setQuizzes(data);

        const availableTopics = data
          .map(quiz => quiz.topic)
          .filter((topic): topic is string => Boolean(topic));

        setTopics([...new Set(availableTopics)].sort());
      } catch {
        if (active) {
          setError('Could not load the quizzes.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadInitialQuizzes();

    return () => {
      active = false;
    };
  }, []);

  const loadQuizzes = async (search?: string, topic?: string) => {
    setLoading(true);
    setError(null);

    try {
      const data = await quizService.getQuizzes(search, topic);
      setQuizzes(data);
    } catch {
      setError('Could not load the quizzes.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Quizzes</h1>
      <p className="muted">Pick a quiz and answer the questions.</p>

      <QuizFilters
        topics={topics}
        onSearch={(term, topic) => loadQuizzes(term, topic)}
      />

      {loading ? (
        <p role="status">Loading quizzes...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : quizzes.length === 0 ? (
        <p className="muted">
          No quizzes found. Try changing your search or filters.
        </p>
      ) : (
        <div className="grid">
          {quizzes.map(quiz => (
            <div className="card" key={quiz.id}>
              <h3>{quiz.title}</h3>

              {quiz.description && (
                <p className="muted">{quiz.description}</p>
              )}

              <p>
                <span className="pill">
                  Attempts: {quiz.attemptsCount ?? 0}
                </span>{' '}
                <span className="pill">
                  Last result:{' '}
                  {quiz.lastResult != null
                    ? `${quiz.lastResult} points`
                    : 'No attempts'}
                </span>
              </p>

              <Link
                to={`/quiz/${quiz.id}`}
                className="btn btn-dark"
              >
                Start quiz
              </Link>

              {quiz.isSolutionAvailable && quiz.lastAttemptId != null && (
                <Link
                  to={`/quiz/${quiz.id}/solution?attemptId=${quiz.lastAttemptId}`}
                  className="btn btn-light"
                >
                  View solution
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};