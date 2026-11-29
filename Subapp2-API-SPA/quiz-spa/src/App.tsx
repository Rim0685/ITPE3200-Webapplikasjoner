import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import { QuizListPage } from "./pages/QuizListPage";
import FlashcardListPage from "./pages/FlashcardListPage";
import FlashcardDeckListPage from "./pages/FlashcardDeckListPage";
import FlashcardDeckDetailPage from "./pages/FlashcardDeckDetailPage";
import { TakeQuizPage } from "./pages/TakeQuizPage";
import { QuizResultPage } from "./pages/QuizResultPage";
import { QuizSolutionPage } from './pages/QuizSolutionPage';
import StudyNoteListPage from "./pages/StudyNoteListPage";
import ProfilePage from "./pages/ProfilePage";
import { isSessionValid } from "./services/authService";
import StudyNoteDetailPage from "./pages/StudyNoteDetailPage";

// Redirects users when the saved session has expired.
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  return isSessionValid()
    ? children
    : <Navigate to="/login?expired=1" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Pages nested inside this route share the same layout */}
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/quizzes"
            element={
              <ProtectedRoute>
                <QuizListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quiz/:id"
            element={
              <ProtectedRoute>
                <TakeQuizPage />
              </ProtectedRoute>
            }
          />
          
          {/* Shows the result of a quiz attempt */}
          <Route
            path="/quiz/:id/result"
            element={
              <ProtectedRoute>
                <QuizResultPage />
              </ProtectedRoute>
            }
          />

          {/* The pages below require a valid session */}
          <Route
            path="/flashcards"
            element={
              <ProtectedRoute>
                <FlashcardListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/decks"
            element={
              <ProtectedRoute>
                <FlashcardDeckListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/decks/:deckId"
            element={
              <ProtectedRoute>
                <FlashcardDeckDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quiz/:id/solution"
            element={
              <ProtectedRoute>
                <QuizSolutionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notes"
            element={
              <ProtectedRoute>
                <StudyNoteListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notes/:id"
            element={
              <ProtectedRoute>
                <StudyNoteDetailPage />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;