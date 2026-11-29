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
            Poengsum:{' '}
            {result.score ?? result.Score ?? 'Ikke oppgitt'}
            {' / '}
            {result.maxScore ?? result.MaxScore ?? 'Ikke oppgitt'}
          </h2>

          <p>
            {result.feedback ??
              result.Feedback ??
              'Takk for din innsending!'}
          </p>

          {questionResults.length > 0 && (
            <>
              <h3>Detaljer per spørsmål:</h3>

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
                      Spørsmål {questionId ?? index + 1}:{' '}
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
          Ingen resultatdata funnet. Gå tilbake til oversikten
          og gjennomfør quizen på nytt.
        </p>
      )}

      <p>
        <Link to="/quizzes" className="btn btn-light">
          Tilbake til oversikten
        </Link>
      </p>
    </div>
  );
};