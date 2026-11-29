import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { FlashcardDeck } from "../types/flashcards";
import { getDeck, getDecks } from "../services/flashcardDeckService";
import FlashcardCard from "../components/flashcards/FlashcardCard";
import FlashcardForm from "../components/flashcards/FlashcardForm";
import FlashcardStudy from "../components/flashcards/FlashcardStudy";

function FlashcardDeckDetailPage() {
    // The deck's ID comes from the URL, e.g. /decks/3
    const { deckId } = useParams();
    const id = Number(deckId);

    const [deck, setDeck] = useState<FlashcardDeck | null>(null);
    const [decks, setDecks] = useState<FlashcardDeck[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [isStudying, setIsStudying] = useState(false);

    useEffect(() => {
        async function loadInitialDeck() {
            try {
                const [deckData, allDecks] = await Promise.all([
                    getDeck(id),
                    getDecks(),
                ]);

                setDeck(deckData);
                setDecks(allDecks);
            } catch {
                setError("Could not load the deck.");
            } finally {
                setLoading(false);
            }
        }

        loadInitialDeck();
    }, [id]);

    // Fetches the deck and all decks again after a card is added or changed
    const refreshDeck = async () => {
        try {
            const [deckData, allDecks] = await Promise.all([
                getDeck(id),
                getDecks(),
            ]);

            setDeck(deckData);
            setDecks(allDecks);
        } catch {
            setError("Could not refresh the deck.");
        }
    };

    if (loading) {
        return <p>Loading deck...</p>;
    }

    if (error || !deck) {
        return <p>{error || "The deck was not found."}</p>;
    }

    // Study mode: one card at a time, only from this deck
    if (isStudying) {
        return (
            <div className="container">
                <h1>Study <span className="highlight">{deck.name}</span></h1>
                <FlashcardStudy
                    flashcards={deck.flashcards}
                    closeLabel="Back to deck"
                    onClose={() => setIsStudying(false)}
                />
            </div>
        );
    }

    const cardCount = deck.flashcards.length;

    return (
        <div className="container">
            <h1><span className="highlight">{deck.name}</span></h1>
            {deck.description && <p className="muted">{deck.description}</p>}
            <p className="muted">
                {cardCount} {cardCount === 1 ? "card" : "cards"}
            </p>

            <p>
                <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? "Cancel" : "+ Add card"}
                </button>
                {cardCount > 0 && (
                    <button
                        type="button"
                        className="btn btn-dark"
                        onClick={() => setIsStudying(true)}
                    >
                        Study deck
                    </button>
                )}
            </p>

            {/* New cards created here are placed in this deck */}
            {showForm && (
                <FlashcardForm
                    decks={decks}
                    defaultDeckId={deck.flashcardDeckId}
                    onFlashcardCreated={async () => {
                        await refreshDeck();
                        setShowForm(false);
                    }}
                />
            )}

            {cardCount === 0 ? (
                <p className="muted">This deck has no cards yet. Add your first one!</p>
            ) : (
                <div className="grid">
                    {deck.flashcards.map((flashcard) => (
                        <FlashcardCard
                            key={flashcard.flashcardId}
                            flashcard={flashcard}
                            decks={decks}
                            onFlashcardUpdated={refreshDeck}
                        />
                    ))}
                </div>
            )}

            <p><Link to="/decks">← Back to decks</Link></p>
        </div>
    );
}

export default FlashcardDeckDetailPage;