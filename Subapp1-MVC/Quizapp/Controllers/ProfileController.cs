// Displays and updates the authenticated user's profile.

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Quizapp.DAL;
using Quizapp.Models;
using Quizapp.ViewModels;

namespace Quizapp.Controllers
{
    [Authorize]
    public class ProfileController : Controller
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly SignInManager<ApplicationUser> _signInManager;
        private readonly IQuizRepository _quizRepository;
        private readonly IStudyNoteRepository _studyNoteRepository;
        private readonly IFlashcardRepository _flashcardRepository;
        private readonly ILogger<ProfileController> _logger;

        public ProfileController(
            UserManager<ApplicationUser> userManager,
            SignInManager<ApplicationUser> signInManager,
            IQuizRepository quizRepository,
            IStudyNoteRepository studyNoteRepository,
            IFlashcardRepository flashcardRepository,
            ILogger<ProfileController> logger)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _quizRepository = quizRepository;
            _studyNoteRepository = studyNoteRepository;
            _flashcardRepository = flashcardRepository;
            _logger = logger;
        }

        // Displays the user's profile and personal content.
        [HttpGet]
        public async Task<IActionResult> Index()
        {
            try
            {
                var user = await _userManager.GetUserAsync(User);

                if (user == null)
                {
                    return Challenge();
                }

                var model = new ProfileViewModel
                {
                    Email = user.Email,
                    DisplayName = user.DisplayName,
                    FullName = user.FullName,
                    AboutMe = user.AboutMe
                };

                await LoadOverview(model, user.Id);

                return View(model);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to load the user profile.");

                return StatusCode(
                    500, "The profile could not be loaded. Please try again.");
            }
        }

        // Updates only the editable profile fields.
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Index(ProfileViewModel model)
        {
            try
            {
                var user = await _userManager.GetUserAsync(User);

                if (user == null)
                {
                    return Challenge();
                }

                if (ModelState.IsValid)
                {
                    user.DisplayName = model.DisplayName.Trim();
                    user.FullName = model.FullName?.Trim();
                    user.AboutMe = model.AboutMe?.Trim();

                    var result = await _userManager.UpdateAsync(user);

                    if (result.Succeeded)
                    {
                        _logger.LogInformation(
                            "The user profile was updated.");

                        TempData["SuccessMessage"] =
                            "Your profile has been updated.";

                        return RedirectToAction(nameof(Index));
                    }

                    foreach (var error in result.Errors)
                    {
                        ModelState.AddModelError(
                            string.Empty, error.Description);
                    }

                    _logger.LogWarning("Failed to update the user profile.");
                }

                // Reloads personal content after validation errors.
                model.Email = user.Email;
                await LoadOverview(model, user.Id);

                return View(model);
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex, "An error occurred updating the profile.");

                return StatusCode(
                    500, "The profile could not be saved. Please try again.");
            }
        }

        // Deletes a quiz attempt belonging to the authenticated user.
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteQuizAttempt(int id)
        {
            try
            {
                var user = await _userManager.GetUserAsync(User);

                if (user == null)
                {
                    return Challenge();
                }

                bool deleted = await _quizRepository.DeleteUserQuizAttempt(
                    id, user.Id);

                if (!deleted)
                {
                    return NotFound();
                }

                _logger.LogInformation(
                    "Quiz attempt {QuizAttemptId} was deleted.", id);

                TempData["SuccessMessage"] =
                    "The quiz result has been deleted.";

                return RedirectToAction(nameof(Index));
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex, "Failed to delete quiz attempt {QuizAttemptId}.", id);

                return StatusCode(
                    500, "The quiz result could not be deleted. Please try again.");
            }
        }

        // Permanently deletes the user's account and all personal content.
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteAccount(string password)
        {
            try
            {
                var user = await _userManager.GetUserAsync(User);

                if (user == null)
                {
                    return Challenge();
                }

                // The password must be confirmed before anything is deleted.
                if (string.IsNullOrWhiteSpace(password)
                    || !await _userManager.CheckPasswordAsync(user, password))
                {
                    _logger.LogWarning(
                        "Account deletion was rejected: wrong password.");

                    TempData["DeleteError"] = "The password is incorrect.";

                    return RedirectToAction(nameof(Index));
                }

                // Loads everything first, so nothing is deleted if a lookup fails.
                var attempts = await _quizRepository.GetUserQuizAttempts(user.Id);
                var cards = await _flashcardRepository.GetAll(user.Id);

                if (attempts == null || cards == null)
                {
                    return AccountDeletionFailed(
                        "The user's data could not be loaded.");
                }

                // Quiz attempts and flashcards have no cascade delete in the
                // database, so they are removed first. Decks and study notes
                // are removed by cascade when the user is deleted.
                foreach (var attempt in attempts)
                {
                    bool deleted = await _quizRepository.DeleteUserQuizAttempt(
                        attempt.QuizAttemptId, user.Id);

                    if (!deleted)
                    {
                        return AccountDeletionFailed(
                            $"Quiz attempt {attempt.QuizAttemptId} could not be deleted.");
                    }
                }

                foreach (var card in cards)
                {
                    bool deleted = await _flashcardRepository.Delete(
                        card.FlashcardId, user.Id);

                    if (!deleted)
                    {
                        return AccountDeletionFailed(
                            $"Flashcard {card.FlashcardId} could not be deleted.");
                    }
                }

                var result = await _userManager.DeleteAsync(user);

                if (!result.Succeeded)
                {
                    return AccountDeletionFailed(
                        string.Join(", ", result.Errors.Select(e => e.Description)));
                }

                await _signInManager.SignOutAsync();

                _logger.LogInformation("A user account was deleted.");

                return RedirectToAction("Index", "Home");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred deleting the account.");

                return StatusCode(
                    500, "The account could not be deleted. Please try again.");
            }
        }

        // Logs the reason and shows a general message on the profile page.
        private IActionResult AccountDeletionFailed(string reason)
        {
            _logger.LogError("The account could not be deleted: {Reason}", reason);

            TempData["DeleteError"] =
                "The account could not be deleted. Please try again.";

            return RedirectToAction(nameof(Index));
        }

        // Loads personal content through the repositories.
        private async Task LoadOverview(
            ProfileViewModel model, string userId)
        {
            var attempts = await _quizRepository.GetUserQuizAttempts(userId);

            if (attempts == null)
            {
                _logger.LogError(
                    "[ProfileController] Failed to retrieve the user's quiz attempts.");

                throw new InvalidOperationException(
                    "The quiz attempts could not be loaded.");
            }

            model.QuizAttempts = attempts
                .Select(attempt => new QuizAttemptViewModel
                {
                    QuizAttemptId = attempt.QuizAttemptId,
                    QuizTitle = attempt.Quiz?.Title ?? "Quiz",
                    Score = attempt.Score,
                    TotalQuestions = attempt.TotalQuestions,
                    CompletedAt = attempt.CompletedAt
                })
                .ToList();

            var cards = await _flashcardRepository.GetAll(userId);

            if (cards == null)
            {
                _logger.LogError(
                    "[ProfileController] Failed to retrieve the user's flashcards.");

                throw new InvalidOperationException(
                    "The flashcards could not be loaded.");
            }

            model.Flashcards = cards
                .Select(card => new FlashcardSummaryViewModel
                {
                    FlashcardId = card.FlashcardId,
                    QuestionText = card.QuestionText,
                    CreatedAt = card.CreatedAt
                })
                .ToList();

            var notes = await _studyNoteRepository.GetAll(userId);

            if (notes == null)
            {
                _logger.LogError(
                    "[ProfileController] Failed to retrieve the user's study notes.");

                throw new InvalidOperationException(
                    "The study notes could not be loaded.");
            }

            model.StudyNotes = notes
                .Select(note => new StudyNoteViewModel
                {
                    StudyNoteId = note.StudyNoteId,
                    Title = note.Title,
                    Content = note.Content,
                    CreatedAt = note.CreatedAt
                })
                .ToList();
        }
    }
}