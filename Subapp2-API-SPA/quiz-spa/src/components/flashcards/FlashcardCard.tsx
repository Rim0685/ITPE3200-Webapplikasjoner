import { useState } from "react";
import FlashcardEditForm from "./FlashcardEditForm";
import type { Flashcard, FlashcardDeck } from "../../types/flashcards";
import { deleteFlashcard } from "../../services/flashcardService";

interface FlashcardCardProps {
    flashcard: Flashcard;
    decks: FlashcardDeck[];
    onFlashcardUpdated: () => void;
}

function FlashcardCard({ 
    flashcard,
    decks,
    onFlashcardUpdated
}:  FlashcardCardProps) {
    // Controls whether the edit form is visible
    const [isEditing, setIsEditing] = useState(false);
    // Shows a message when deleting fails
    const [error, setError] = useState("");

    // Handles deleting a flashcard
    const handleDelete = async () => {

        // Ask for confirmation before deleting the flashcard
        const confirmed = window.confirm(
            "Are you sure you want to delete this flashcard?"
        );

        if (!confirmed) {
            return;
        }

        setError("");

        try {
            // Delete the flashcard through the API
            await deleteFlashcard(flashcard.flashcardId);

            // Refresh the flashcard list after deletion
            onFlashcardUpdated();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Could not delete the flashcard."
            );
        }
    };

    // Finds the name of the deck this flashcard belongs to
    const deckName = decks.find(
        (deck) => deck.flashcardDeckId === flashcard.deckId
    )?.name;

    return (
        <div className="card">
            <span className="pill">{deckName ?? "No deck"}</span>
            <h2>{flashcard.front}</h2>
            <p>{flashcard.back}</p>

            <button
                type="button"
                className="btn btn-light"
                onClick={() => setIsEditing(!isEditing)}
            >
                {isEditing ? "Cancel" : "Edit"}
            </button>

            <button
                type="button"
                className="btn btn-danger"
                onClick={handleDelete}
            >
                Delete
            </button>

            {error && <p role="alert">{error}</p>}

            {/* Show the edit form when the user clicks edit */}
            {isEditing && (
                <FlashcardEditForm
                    flashcardId={flashcard.flashcardId}
                    initialFront={flashcard.front}
                    initialBack={flashcard.back}
                    initialDeckId={flashcard.deckId}
                    decks={decks}
                    onFlashcardUpdated={() => {
                        // Close the form and refresh the flashcard list
                        setIsEditing(false);
                        onFlashcardUpdated();
                    }}
                />
            )}
        </div>
    );
}

export default FlashcardCard;