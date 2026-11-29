import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import type { StudyNote } from "../types/studyNotes";
import {
    createStudyNote,
    deleteStudyNote,
    getStudyNotes,
    updateStudyNote
} from "../services/studyNoteService";
import StudyNoteForm from "../components/studynotes/StudyNoteForm";
import ConfirmDeleteDialog from "../components/studynotes/ConfirmDeleteDialog";
import { formatDateTime } from "../components/studynotes/formatDate";

// Page where the logged-in user can create, search, edit and delete their study notes.
// The layout matches the study note page in the MVC app.
function StudyNoteListPage() {
    const [notes, setNotes] = useState<StudyNote[]>([]);
    const [creating, setCreating] = useState(false);
    // The note being edited, or null when no note is in edit mode
    const [editingId, setEditingId] = useState<number | null>(null);
    // The note waiting for delete confirmation, or null when the dialog is closed
    const [noteToDelete, setNoteToDelete] = useState<StudyNote | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // What the user has typed, and the filters that are actually applied
    const [searchInput, setSearchInput] = useState("");
    const [fromInput, setFromInput] = useState("");
    const [filters, setFilters] = useState({ text: "", from: "" });

    const loadNotes = async () => {
        try {
            setNotes(await getStudyNotes());
            setError("");
        } catch {
            setError("Could not load study notes.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        async function loadInitialNotes() {
            try {
                setNotes(await getStudyNotes());
            } catch {
                setError("Could not load study notes.");
            } finally {
                setLoading(false);
            }
        }

        loadInitialNotes();
    }, []);

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        setFilters({ text: searchInput.trim().toLowerCase(), from: fromInput });
    };

    const handleClear = () => {
        setSearchInput("");
        setFromInput("");
        setFilters({ text: "", from: "" });
    };

    // Search filters the notes already loaded, so it needs no extra API call.
    // createdAt starts with yyyy-MM-dd, so it can be compared with the date field.
    const visibleNotes = notes.filter((note) => {
        const matchesText =
            !filters.text ||
            note.title.toLowerCase().includes(filters.text) ||
            note.content.toLowerCase().includes(filters.text);
        const matchesDate = !filters.from || note.createdAt.slice(0, 10) >= filters.from;

        return matchesText && matchesDate;
    });

    const handleConfirmDelete = async () => {
        if (!noteToDelete) {
            return;
        }

        try {
            await deleteStudyNote(noteToDelete.studyNoteId);
            await loadNotes();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not delete the note");
        } finally {
            setNoteToDelete(null);
        }
    };

    if (loading) {
        return <p className="container">Loading study notes...</p>;
    }

    return (
        <div className="container">
            <h1>My study notes</h1>

            <button
                type="button"
                className="btn btn-dark"
                onClick={() => {
                    setEditingId(null);
                    setCreating(true);
                }}
            >
                Create study note
            </button>
            <Link to="/profile" className="btn btn-light">
                Back to profile
            </Link>

            {error && <p role="alert">{error}</p>}

            {creating && (
                <div className="card">
                    <h2>Create study note</h2>
                    <StudyNoteForm
                        submitLabel="Add note"
                        onCancel={() => setCreating(false)}
                        onSubmit={async (title, content) => {
                            await createStudyNote(title, content);
                            setCreating(false);
                            await loadNotes();
                        }}
                    />
                </div>
            )}

            <form className="card" onSubmit={handleSearch}>
                <div className="mb-3">
                    <label htmlFor="noteSearch">Search</label>
                    <input
                        id="noteSearch"
                        type="text"
                        placeholder="Search title or content"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                    />
                </div>

                <div className="mb-3">
                    <label htmlFor="noteFrom">Created from</label>
                    <input
                        id="noteFrom"
                        type="date"
                        value={fromInput}
                        onChange={(e) => setFromInput(e.target.value)}
                    />
                </div>

                <p>
                    <button type="submit" className="btn btn-dark">
                        Search
                    </button>
                    <button type="button" className="btn btn-light" onClick={handleClear}>
                        Clear filters
                    </button>
                </p>
            </form>

            {visibleNotes.length === 0 && (
                <p>No study notes found. Create a note or change your filters.</p>
            )}

            {visibleNotes.map((note) =>
                editingId === note.studyNoteId ? (
                    <article className="card" key={note.studyNoteId}>
                        <h2>Edit study note</h2>
                        <StudyNoteForm
                            initialTitle={note.title}
                            initialContent={note.content}
                            submitLabel="Save changes"
                            onCancel={() => setEditingId(null)}
                            onSubmit={async (title, content) => {
                                await updateStudyNote(note.studyNoteId, title, content);
                                setEditingId(null);
                                await loadNotes();
                            }}
                        />
                    </article>
                ) : (
                    <article className="card" key={note.studyNoteId}>
                        <h2>
                            <Link to={`/notes/${note.studyNoteId}`}>{note.title}</Link>
                        </h2>
                        <p>Created: {formatDateTime(note.createdAt)}</p>
                        <p className="note-preview">{note.content}</p>

                        <button
                            type="button"
                            className="btn btn-light"
                            onClick={() => {
                                setCreating(false);
                                setEditingId(note.studyNoteId);
                            }}
                        >
                            Edit
                        </button>
                        <button
                            type="button"
                            className="btn btn-light"
                            onClick={() => setNoteToDelete(note)}
                        >
                            Delete
                        </button>
                    </article>
                )
            )}

            <ConfirmDeleteDialog
                noteTitle={noteToDelete?.title ?? null}
                onConfirm={handleConfirmDelete}
                onCancel={() => setNoteToDelete(null)}
            />
        </div>
    );
}

export default StudyNoteListPage;