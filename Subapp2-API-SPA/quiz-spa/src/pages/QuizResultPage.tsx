import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import type { QuizResult } from '../types/quiz';

interface ResultLocationState {
  result?: QuizResult;
}

export const QuizResultPage: React.FC = () => {
  const location = useLocation();
  const state = location.state as ResultLocationState | null;
  const result = state?.result;

  const questionResults =
    result?.questionResults ?? result?.QuestionResults ?? [];

  return (
    <div className="container">
      <h1>Quiz Resultater</h1>

      {result ? (
        <div className="card">
          <h2>
            Score:{' '}
            {result.score ?? result.Score ?? 'Not available'}
            {' / '}
            {result.maxScore ?? result.MaxScore ?? 'Not available'}
          </h2>

          <p>
            {result.feedback ??
              result.Feedback ??
              'Thank you for your submission!'}
          </p>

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
                        {isCorrect ? 'Riktig' : 'Feil'}
                      </strong>
                    </li>
                  );
                })}
              </ul>
            </>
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