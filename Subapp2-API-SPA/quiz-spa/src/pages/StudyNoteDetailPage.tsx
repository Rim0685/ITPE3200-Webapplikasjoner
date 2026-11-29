import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { StudyNote } from "../types/studyNotes";
import {
    deleteStudyNote,
    getStudyNote,
    updateStudyNote
} from "../services/studyNoteService";
import StudyNoteForm from "../components/studynotes/StudyNoteForm";
import ConfirmDeleteDialog from "../components/studynotes/ConfirmDeleteDialog";
import { formatDateTime } from "../components/studynotes/formatDate";

// Shows one study note in full, so the user can read and practise from it.
// The page matches the details page in the MVC app.
function StudyNoteDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const noteId = Number(id);

    const [note, setNote] = useState<StudyNote | null>(null);
    const [editing, setEditing] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        async function loadNote() {
            if (!Number.isInteger(noteId)) {
                setError("Invalid study note.");
                setLoading(false);
                return;
            }

            try {
                setNote(await getStudyNote(noteId));
            } catch (err) {
                setError(err instanceof Error ? err.message : "Could not load the study note.");
            } finally {
                setLoading(false);
            }
        }

        loadNote();
    }, [noteId]);

    const handleConfirmDelete = async () => {
        try {
            await deleteStudyNote(noteId);
            navigate("/notes");
        } catch (err) {
            setActionError(err instanceof Error ? err.message : "Could not delete the note");
            setConfirmingDelete(false);
        }
    };

    if (loading) {
        return <p className="container">Loading study note...</p>;
    }

    if (error || !note) {
        return (
            <div className="container">
                <p role="alert">{error || "The study note was not found."}</p>
                <Link to="/notes" className="btn btn-light">
                    Back to study notes
                </Link>
            </div>
        );
    }

    return (
        <div className="container">
            <h1>{note.title}</h1>

            {actionError && <p role="alert">{actionError}</p>}

            {editing ? (
                <div className="card">
                    <h2>Edit study note</h2>
                    <StudyNoteForm
                        initialTitle={note.title}
                        initialContent={note.content}
                        submitLabel="Save changes"
                        onCancel={() => setEditing(false)}
                        onSubmit={async (title, content) => {
                            await updateStudyNote(note.studyNoteId, title, content);
                            setNote(await getStudyNote(note.studyNoteId));
                            setEditing(false);
                        }}
                    />
                </div>
            ) : (
                <>
                    <div className="card">
                        <p>Created: {formatDateTime(note.createdAt)}</p>
                        {/* pre-wrap in CSS keeps the line breaks the user typed */}
                        <div className="note-full-content">{note.content}</div>
                    </div>

                    <div>
                        <button
                            type="button"
                            className="btn btn-dark"
                            onClick={() => setEditing(true)}
                        >
                            Edit
                        </button>
                        <button
                            type="button"
                            className="btn btn-light"
                            onClick={() => setConfirmingDelete(true)}
                        >
                            Delete
                        </button>
                        <Link to="/notes" className="btn btn-light">
                            Back to study notes
                        </Link>
                    </div>
                </>
            )}

            <ConfirmDeleteDialog
                noteTitle={confirmingDelete ? note.title : null}
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmingDelete(false)}
            />
        </div>
    );
}

export default StudyNoteDetailPage;