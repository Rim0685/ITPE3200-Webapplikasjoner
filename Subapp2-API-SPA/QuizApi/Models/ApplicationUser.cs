// The Models folder contains the application's domain entities.
// This class represents a registered user of the application.

using Microsoft.AspNetCore.Identity;

namespace QuizApi.Models
{
    // IdentityUser already provides Id, UserName, Email and PasswordHash.
    public class ApplicationUser : IdentityUser
    {
        // Stays empty until the user fills in their profile.
        public string FirstName { get; set; } = string.Empty;

        public string LastName { get; set; } = string.Empty;

        public string? AboutMe { get; set; }

        // Contains the personal flashcards owned by this user.
        public List<Flashcard> Flashcards { get; set; }
            = new List<Flashcard>();

        // Contains the flashcard decks owned by this user.
        public List<FlashcardDeck> FlashcardDecks { get; set; }
            = new List<FlashcardDeck>();

        // Contains the study notes written by this user.
        public List<StudyNote> StudyNotes { get; set; }
            = new List<StudyNote>();

        // Contains the quiz attempts completed by this user.
        public List<QuizAttempt> QuizAttempts { get; set; }
            = new List<QuizAttempt>();
    }
}
