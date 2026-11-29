import { useState } from "react";
import type { Flashcard } from "../../types/flashcards";

interface FlashcardStudyProps {
    flashcards: Flashcard[];
    onClose: () => void;
    // Text on the back button, e.g. "Back to deck"
    closeLabel?: string;
}

function FlashcardStudy({
    flashcards,
    onClose,
    closeLabel = "Back to list"
}: FlashcardStudyProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showAnswer, setShowAnswer] = useState(false);

    if (flashcards.length === 0) {
        return (
            <div>
                <p>No flashcards to study.</p>
                <button className="btn btn-light" onClick={onClose}>
                    {closeLabel}
                </button>
            </div>
        );
    }

    const currentCard = flashcards[currentIndex];

    // Move to the next flashcard
    function nextCard() {
        if (currentIndex < flashcards.length - 1) {
            setCurrentIndex(currentIndex + 1);
            setShowAnswer(false);
        }
    }

    // Move to the previous flashcard
    function previousCard() {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
            setShowAnswer(false);
        }
    }

    // Restart the study session
    function restartStudy() {
        setCurrentIndex(0);
        setShowAnswer(false);
    }

    return (
        <div className="flashcard-study center">
            <p className="muted">
                Card {currentIndex + 1} of {flashcards.length}
            </p>

            <div className="card study-card">
                <span className="pill">
                    {showAnswer ? "Answer" : "Question"}
                </span>

                <h2 className="study-question">
                    {showAnswer ? currentCard.back : currentCard.front}
                </h2>

                <button
                    className="btn btn-light"
                    onClick={() => setShowAnswer(!showAnswer)}
                >
                    {showAnswer ? "Show question" : "Show answer"}
                </button>
            </div>

            <button
                className="btn btn-light"
                onClick={previousCard}
                disabled={currentIndex === 0}
            >
                ← Previous
            </button>

            {currentIndex === flashcards.length - 1 ? (
                <button className="btn btn-dark" onClick={restartStudy}>
                    Restart
                </button>
            ) : (
                <button className="btn btn-dark" onClick={nextCard}>
                    Next →
                </button>
            )}

            <p>
                <button className="btn btn-light" onClick={onClose}>
                    {closeLabel}
                </button>
            </p>
        </div>
    );
}

export default FlashcardStudy;