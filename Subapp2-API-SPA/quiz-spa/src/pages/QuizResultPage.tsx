import React from 'react';
import { useLocation, useParams, Link } from 'react-router-dom';
import type { QuizResult } from '../types/quiz';

interface ResultLocationState {
  result?: QuizResult;
}

// Shows whole numbers without decimals, e.g. 3 or 2.33.
function formatPoints(value?: number): string {
  if (value === undefined) {
    return 'Not available';
  }

  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export const QuizResultPage: React.FC = () => {
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const state = location.state as ResultLocationState | null;
  const result = state?.result;

  const questionResults =
    result?.questionResults ?? result?.QuestionResults ?? [];

  const attemptId = result?.quizAttemptId;
  const solutionUnlocked = result?.isSolutionUnlocked ?? false;

  return (
    <div className="container">
      <h1>Quiz Results</h1>

      {result ? (
        <div className="card">
          <h2>
            Score:{' '}
            {formatPoints(result.score ?? result.Score)}
            {' / '}
            {formatPoints(result.maxScore ?? result.MaxScore)}
          </h2>

          <p>
            {result.feedback ??
              result.Feedback ??
              'Thank you for your submission!'}
          </p>

          {result.attemptCount !== undefined && (
            <p className="muted">
              Saved attempts for this quiz: {result.attemptCount}
            </p>
          )}

          {questionResults.length > 0 && (
            <>
              <h3>Details per question:</h3>

              <ul>
                {questionResults.map((question, index) => {
                  const questionId =
                    question.questionId ?? question.QuestionId;

                  const isCorrect =
                    question.wasFullyCorrect ??
                    question.WasFullyCorrect ??
                    false;

                  return (
                    <li key={questionId ?? index}>
                      Question {questionId ?? index + 1}:{' '}
                      <strong>
                        {isCorrect ? 'Correct' : 'Wrong'}
                      </strong>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {solutionUnlocked && attemptId !== undefined ? (
            <p>
              <Link
                to={`/quiz/${id}/solution?attemptId=${attemptId}`}
                className="btn btn-dark"
              >
                View solution
              </Link>
            </p>
          ) : (
            <p className="muted">
              The solution unlocks after two completed attempts
              or a perfect score on your first attempt.
            </p>
          )}
        </div>
      ) : (
        <p className="muted">
          No result data found. Go back to the overview
          and take the quiz again.
        </p>
      )}

      <p>
        <Link to="/quizzes" className="btn btn-light">
          Back to the overview
        </Link>
      </p>
    </div>
  );
};