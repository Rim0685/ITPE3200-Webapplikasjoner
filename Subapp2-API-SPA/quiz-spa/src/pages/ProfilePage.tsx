import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    deleteAccount,
    getProfile,
    updateProfile,
} from "../services/profileService";
import {
    deleteQuizAttempt,
    getQuizAttempts,
} from "../services/quizAttemptService";
import { getFlashcards } from "../services/flashcardService";
import { getStudyNotes } from "../services/studyNoteService";
import type { QuizAttemptSummary } from "../types/quiz";
import type { Flashcard } from "../types/flashcards";
import type { StudyNote } from "../types/studyNotes";
import { formatDateTime } from "../components/studynotes/formatDate";

// How many flashcards and notes are listed here. The rest are on their own pages.
const PREVIEW_LIMIT = 5;

// Shows whole numbers without decimals, e.g. 3 or 2.5.
function formatPoints(value: number): string {
    return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function ProfilePage() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [aboutMe, setAboutMe] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    // Overview of the user's own content
    const [attempts, setAttempts] = useState<QuizAttemptSummary[]>([]);
    const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
    const [notes, setNotes] = useState<StudyNote[]>([]);
    const [overviewError, setOverviewError] = useState<string | null>(null);

    // Delete account state
    const [showDelete, setShowDelete] = useState(false);
    const [password, setPassword] = useState("");
    const [deleteError, setDeleteError] = useState<string | null>(null);

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const profile = await getProfile();
                setEmail(profile.email);
                setFirstName(profile.firstName);
                setLastName(profile.lastName);
                setAboutMe(profile.aboutMe ?? "");
            } catch {
                setError("Could not load the profile.");
            } finally {
                setLoading(false);
            }
        };

        const loadOverview = async () => {
            try {
                const [attemptList, cardList, noteList] = await Promise.all([
                    getQuizAttempts(),
                    getFlashcards(),
                    getStudyNotes(),
                ]);
                setAttempts(attemptList);
                setFlashcards(cardList);
                setNotes(noteList);
            } catch {
                setOverviewError(
                    "Could not load your quiz results, flashcards and study notes."
                );
            }
        };

        loadProfile();
        loadOverview();
    }, []);

    const handleSave = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        if (!firstName.trim() || !lastName.trim()) {
            setError("First name and last name are required.");
            return;
        }

        try {
            const profile = await updateProfile(firstName, lastName, aboutMe);
            setFirstName(profile.firstName);
            setLastName(profile.lastName);
            setAboutMe(profile.aboutMe ?? "");
            setMessage("Your profile was saved.");
        } catch {
            setError("Could not save the profile.");
        }
    };

    const handleDeleteAttempt = async (id: number) => {
        setOverviewError(null);
        setMessage(null);

        try {
            await deleteQuizAttempt(id);
            setAttempts((current) =>
                current.filter((a) => a.quizAttemptId !== id)
            );
            setMessage("The quiz result was deleted.");
        } catch {
            setOverviewError("Could not delete the quiz result.");
        }
    };

    const handleDelete = async (e: FormEvent) => {
        e.preventDefault();
        setDeleteError(null);

        try {
            await deleteAccount(password);
            // The account is gone, so the session is no longer valid
            localStorage.removeItem("token");
            localStorage.removeItem("expiresAt");
            navigate("/register");
        } catch (err) {
            setDeleteError(
                err instanceof Error ? err.message : "Could not delete the account."
            );
        }
    };

    if (loading) {
        return <div className="container" role="status">Loading profile...</div>;
    }

    return (
        <div className="container">
            <h1>Profile</h1>

            <div className="card">
                <h2>Profile information</h2>

                <form onSubmit={handleSave}>
                    <label htmlFor="email">Email</label>
                    <input id="email" type="email" value={email} disabled />

                    <label htmlFor="firstName">First name</label>
                    <input
                        id="firstName"
                        type="text"
                        value={firstName}
                        maxLength={100}
                        onChange={(e) => setFirstName(e.target.value)}
                    />

                    <label htmlFor="lastName">Last name</label>
                    <input
                        id="lastName"
                        type="text"
                        value={lastName}
                        maxLength={100}
                        onChange={(e) => setLastName(e.target.value)}
                    />

                    <label htmlFor="aboutMe">About me</label>
                    <textarea
                        id="aboutMe"
                        rows={4}
                        maxLength={500}
                        value={aboutMe}
                        onChange={(e) => setAboutMe(e.target.value)}
                    />

                    {error && <p role="alert">{error}</p>}
                    {message && <p role="status">{message}</p>}

                    <button type="submit" className="btn btn-dark">
                        Save profile
                    </button>
                </form>
            </div>

            {overviewError && <p role="alert">{overviewError}</p>}

            <div className="card">
                <h2>My quiz results</h2>

                {attempts.length === 0 ? (
                    <p>You have no saved quiz results.</p>
                ) : (
                    <>
                        <p>Deleting a result also removes the answers saved for that attempt.</p>

                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th scope="col">Quiz</th>
                                    <th scope="col">Score</th>
                                    <th scope="col">Date</th>
                                    <th scope="col">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attempts.map((attempt) => (
                                    <tr key={attempt.quizAttemptId}>
                                        <td>{attempt.quizTitle}</td>
                                        <td>
                                            {formatPoints(attempt.score)} out of{" "}
                                            {formatPoints(attempt.maxScore)}
                                        </td>
                                        <td>{formatDateTime(attempt.completedAt)}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="btn btn-light"
                                                aria-label={`Delete result for ${attempt.quizTitle}`}
                                                onClick={() =>
                                                    handleDeleteAttempt(attempt.quizAttemptId)
                                                }
                                            >
                                                Delete result
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )}
            </div>

            <div className="card">
                <h2>My flashcards</h2>

                {/* Creating, editing and deleting is done on the flashcards page */}
                <Link to="/flashcards" className="btn btn-dark">
                    Manage flashcards
                </Link>

                {flashcards.length === 0 ? (
                    <p>You have not created any flashcards yet.</p>
                ) : (
                    <>
                        <ul>
                            {flashcards.slice(0, PREVIEW_LIMIT).map((card) => (
                                <li key={card.flashcardId}>{card.front}</li>
                            ))}
                        </ul>

                        {flashcards.length > PREVIEW_LIMIT && (
                            <p className="muted">
                                Showing {PREVIEW_LIMIT} of {flashcards.length} flashcards.
                            </p>
                        )}
                    </>
                )}
            </div>

            <div className="card">
                <h2>My study notes</h2>

                {/* Creating, editing and deleting is done on the study notes page */}
                <Link to="/notes" className="btn btn-dark">
                    Manage study notes
                </Link>

                {notes.length === 0 ? (
                    <p>You have not created any study notes yet.</p>
                ) : (
                    <>
                        <ul>
                            {notes.slice(0, PREVIEW_LIMIT).map((note) => (
                                <li key={note.studyNoteId}>
                                    <Link to={`/notes/${note.studyNoteId}`}>{note.title}</Link>
                                    <span className="muted">
                                        {" "}– {formatDateTime(note.createdAt)}
                                    </span>
                                </li>
                            ))}
                        </ul>

                        {notes.length > PREVIEW_LIMIT && (
                            <p className="muted">
                                Showing {PREVIEW_LIMIT} of {notes.length} study notes.
                            </p>
                        )}
                    </>
                )}
            </div>

            <div className="card">
                <h2>Delete account</h2>
                <p>
                    This permanently deletes your account, quiz results, flashcards,
                    decks and study notes. This cannot be undone.
                </p>

                {!showDelete ? (
                    <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => setShowDelete(true)}
                    >
                        Delete my account
                    </button>
                ) : (
                    <form onSubmit={handleDelete}>
                        <label htmlFor="password">Confirm with your password</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            autoComplete="current-password"
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        {deleteError && <p role="alert">{deleteError}</p>}

                        <button type="submit" className="btn btn-danger">
                            Delete permanently
                        </button>
                        <button
                            type="button"
                            className="btn btn-light"
                            onClick={() => {
                                setShowDelete(false);
                                setPassword("");
                                setDeleteError(null);
                            }}
                        >
                            Cancel
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default ProfilePage;