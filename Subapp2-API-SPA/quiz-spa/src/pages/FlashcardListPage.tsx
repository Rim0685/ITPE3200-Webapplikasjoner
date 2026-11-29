import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Flashcard, FlashcardDeck } from "../types/flashcards";
import { getFlashcards } from "../services/flashcardService";
import { getDecks } from "../services/flashcardDeckService";
import FlashcardCard from "../components/flashcards/FlashcardCard";
import FlashcardForm from "../components/flashcards/FlashcardForm";
import FlashcardStudy from "../components/flashcards/FlashcardStudy";

function FlashcardListPage() {
    const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [decks, setDecks] = useState<FlashcardDeck[]>([]);
    const [isStudying, setIsStudying] = useState(false);
    // The form for a new flashcard is hidden until the user clicks the button
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        async function loadFlashcards() {
            try {
                const [data, deckData] = await Promise.all([
                    getFlashcards(),
                    getDecks(),
                ]);
                setFlashcards(data);
                setDecks(deckData);
            } catch {
                setError("Could not load flashcards.");
            } finally {
                setLoading(false);
            }
        }

        loadFlashcards();
    }, []);

    // Fetch the updated flashcard list after creating, editing or deleting a flashcard
    const refreshFlashcards = async () => {
        try {
            const [data, deckData] = await Promise.all([
                getFlashcards(),
                getDecks(),
            ]);
            setFlashcards(data);
            setDecks(deckData);
        } catch {
            setError("Could not refresh flashcards.");
        }
    };

    if (loading) {
        return <p>Loading flashcards...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (isStudying) {
        return (
            <div className="container">
                <h1>Study all flashcards</h1>
                <FlashcardStudy
                    flashcards={flashcards}
                    onClose={() => setIsStudying(false)}
                />
            </div>
        );
    }

    return (
        <div className="container">
            <h1>My Flashcards</h1>

            <p>
                <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? "Cancel" : "+ New flashcard"}
                </button>
                <Link to="/decks" className="btn btn-light">
                    My decks
                </Link>
                <button
                    type="button"
                    className="btn btn-dark"
                    onClick={() => setIsStudying(true)}
                    disabled={flashcards.length === 0}
                >
                    Study all
                </button>
            </p>

            {/* Form for creating a new flashcard, shown after clicking "+ New flashcard" */}
            {showForm && (
                <FlashcardForm
                    decks={decks}
                    onFlashcardCreated={async () => {
                        await refreshFlashcards();
                        setShowForm(false);
                    }}
                />
            )}

            {flashcards.length === 0 ? (
                <p className="muted">
                    You have no flashcards yet. Create your first one!
                </p>
            ) : (
                <div className="grid">
                    {flashcards.map((flashcard) => (
                        <FlashcardCard
                            key={flashcard.flashcardId}
                            flashcard={flashcard}
                            decks={decks}
                            onFlashcardUpdated={refreshFlashcards}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default FlashcardListPage;