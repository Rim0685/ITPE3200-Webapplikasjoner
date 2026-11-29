using QuizApi.DAL;
using QuizApi.DTOs;
using QuizApi.Models;

namespace QuizApi.Services
{
    // Each question is worth one point.
    // Correct options give partial credit, but any wrong option gives zero.
    // Solutions unlock after two attempts or a perfect first attempt.
    public class QuizEvaluationService : IQuizEvaluationService
    {
        private readonly IQuizRepository _quizRepository;
        private readonly IQuizAttemptRepository _quizAttemptRepository;
        private readonly ILogger<QuizEvaluationService> _logger;

        public QuizEvaluationService(
            IQuizRepository quizRepository,
            IQuizAttemptRepository quizAttemptRepository,
            ILogger<QuizEvaluationService> logger)
        {
            _quizRepository = quizRepository;
            _quizAttemptRepository = quizAttemptRepository;
            _logger = logger;
        }

        public async Task<QuizResultDto?> EvaluateAndSaveAsync(
            SubmitQuizDto submission,
            string userId)
        {
            var quiz = await _quizRepository.GetByIdAsync(
                submission.QuizId);

            if (quiz == null)
            {
                _logger.LogWarning(
                    "[QuizEvaluationService] Quiz {QuizId} not found during submission.",
                    submission.QuizId);

                return null;
            }

            // Rejects invalid submissions before saving an attempt.
            if (submission.Answers == null || submission.Answers.Count == 0)
            {
                throw new ArgumentException(
                    "At least one answer must be submitted.");
            }

            bool hasDuplicateQuestions = submission.Answers
                .Select(answer => answer.QuestionId)
                .Distinct()
                .Count() != submission.Answers.Count;

            if (hasDuplicateQuestions)
            {
                throw new ArgumentException(
                    "Each question may only appear once.");
            }

            foreach (var answer in submission.Answers)
            {
                var question = quiz.QuizQuestions
                    .Select(quizQuestion => quizQuestion.Question)
                    .FirstOrDefault(question =>
                        question != null &&
                        question.QuestionId == answer.QuestionId);

                if (question == null)
                {
                    throw new ArgumentException(
                        "A submitted question does not belong to this quiz.");
                }

                var selectedIds = answer.SelectedAnswerOptionIds;

                if (selectedIds == null)
                {
                    throw new ArgumentException(
                        "The selected answer option list is required.");
                }

                bool hasDuplicateOptions =
                    selectedIds.Distinct().Count() != selectedIds.Count;

                if (hasDuplicateOptions)
                {
                    throw new ArgumentException(
                        "Each answer option may only be selected once.");
                }

                bool hasInvalidOptions = selectedIds.Any(id =>
                    !question.AnswerOptions.Any(option =>
                        option.AnswerOptionId == id));

                if (hasInvalidOptions)
                {
                    throw new ArgumentException(
                        "A selected answer option does not belong to its question.");
                }
            }

            try
            {
                var attempt = new QuizAttempt
                {
                    QuizId = quiz.QuizId,
                    UserId = userId,
                    CompletedAt = DateTime.UtcNow
                };

                decimal totalScore = 0;
                decimal maxScore = quiz.QuizQuestions.Count;

                var questionResults = new List<QuestionResultDto>();

                foreach (var quizQuestion in quiz.QuizQuestions)
                {
                    var question = quizQuestion.Question;

                    if (question == null)
                    {
                        continue;
                    }

                    var submittedAnswer = submission.Answers
                        .FirstOrDefault(answer =>
                            answer.QuestionId == question.QuestionId);

                    var selectedIds =
                        submittedAnswer?.SelectedAnswerOptionIds
                        ?? new List<int>();

                    var correctOptions = question.AnswerOptions
                        .Where(option => option.IsCorrect)
                        .ToList();

                    var selectedOptions = question.AnswerOptions
                        .Where(option =>
                            selectedIds.Contains(option.AnswerOptionId))
                        .ToList();

                    bool wrongSelected = selectedOptions
                        .Any(option => !option.IsCorrect);

                    int correctCount = correctOptions.Count;

                    int correctSelectedCount = selectedOptions
                        .Count(option => option.IsCorrect);

                    decimal awarded = 0;

                    if (!wrongSelected && correctCount > 0)
                    {
                        // Full credit is exactly one, avoiding rounding errors.
                        awarded = correctSelectedCount == correctCount
                            ? 1m
                            : (decimal)correctSelectedCount / correctCount;
                    }

                    bool wasFullyCorrect =
                        !wrongSelected &&
                        correctCount > 0 &&
                        correctSelectedCount == correctCount;

                    totalScore += awarded;

                    // The repository attaches these as existing answer options.
                    var selectedStubs = selectedOptions
                        .Select(option => new AnswerOption
                        {
                            AnswerOptionId = option.AnswerOptionId
                        })
                        .ToList();

                    attempt.AttemptAnswers.Add(new AttemptAnswer
                    {
                        QuestionId = question.QuestionId,
                        SelectedOptions = selectedStubs,
                        AwardedPoints = awarded
                    });

                    questionResults.Add(new QuestionResultDto
                    {
                        QuestionId = question.QuestionId,
                        WasFullyCorrect = wasFullyCorrect,
                        AwardedPoints = awarded
                    });
                }

                attempt.Score = totalScore;
                attempt.MaxScore = maxScore;

                bool saved = await _quizAttemptRepository.CreateAsync(
                    attempt);

                if (!saved)
                {
                    _logger.LogError(
                        "[QuizEvaluationService] Failed to save an attempt for QuizId {QuizId}, UserId {UserId}.",
                        quiz.QuizId,
                        userId);

                    return null;
                }

                int attemptCount = await _quizAttemptRepository.CountAsync(
                    quiz.QuizId,
                    userId);

                bool perfectFirstAttempt =
                    attemptCount == 1 &&
                    maxScore > 0 &&
                    totalScore == maxScore;

                bool unlocked =
                    attemptCount >= 2 || perfectFirstAttempt;

                return new QuizResultDto
                {
                    QuizAttemptId = attempt.QuizAttemptId,
                    Score = totalScore,
                    MaxScore = maxScore,
                    AttemptCount = attemptCount,
                    IsSolutionUnlocked = unlocked,
                    QuestionResults = questionResults
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "[QuizEvaluationService] Failed to evaluate QuizId {QuizId} for UserId {UserId}.",
                    submission.QuizId,
                    userId);

                return null;
            }
        }

        public async Task<QuizSolutionDto?> GetSolutionAsync(
            int quizAttemptId,
            string userId)
        {
            var attempt = await _quizAttemptRepository.GetByIdAsync(
                quizAttemptId,
                userId);

            if (attempt == null)
            {
                _logger.LogWarning(
                    "[QuizEvaluationService] QuizAttempt {Id} not found for UserId {UserId}.",
                    quizAttemptId,
                    userId);

                return null;
            }

            int attemptCount = await _quizAttemptRepository.CountAsync(
                attempt.QuizId,
                userId);

            bool perfectFirstAttempt =
                attemptCount == 1 &&
                attempt.MaxScore > 0 &&
                attempt.Score == attempt.MaxScore;

            bool unlocked =
                attemptCount >= 2 || perfectFirstAttempt;

            if (!unlocked)
            {
                _logger.LogWarning(
                    "[QuizEvaluationService] Solution is locked for QuizAttempt {Id}, UserId {UserId}.",
                    quizAttemptId,
                    userId);

                return null;
            }

            var questions = attempt.AttemptAnswers
                .Select(answer => new QuestionSolutionDto
                {
                    QuestionId = answer.QuestionId,
                    Text = answer.Question?.Text ?? string.Empty,
                    Explanation =
                        answer.Question?.Explanation ?? string.Empty,

                    SelectedAnswerOptionIds = answer.SelectedOptions
                        .Select(option => option.AnswerOptionId)
                        .ToList(),

                    CorrectAnswerOptionIds = answer.Question?.AnswerOptions
                        .Where(option => option.IsCorrect)
                        .Select(option => option.AnswerOptionId)
                        .ToList() ?? new List<int>(),

                    WasFullyCorrect = answer.AwardedPoints == 1m
                })
                .ToList();

            return new QuizSolutionDto
            {
                QuizAttemptId = attempt.QuizAttemptId,
                Questions = questions
            };
        }
    }
}