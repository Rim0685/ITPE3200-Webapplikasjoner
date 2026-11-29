using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuizApi.DAL;
using QuizApi.DTOs;
using QuizApi.Models;

namespace QuizApi.Controllers
{
    // Requires a login by default. Browsing quizzes is opened with [AllowAnonymous].
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class QuizzesController : ControllerBase
    {
        private readonly IQuizRepository _quizRepository;
        private readonly IQuizAttemptRepository _quizAttemptRepository;
        private readonly ILogger<QuizzesController> _logger;

        public QuizzesController(
            IQuizRepository quizRepository,
            IQuizAttemptRepository quizAttemptRepository,
            ILogger<QuizzesController> logger)
        {
            _quizRepository = quizRepository;
            _quizAttemptRepository = quizAttemptRepository;
            _logger = logger;
        }

        // GET /api/quizzes?search=...&topic=...
        [AllowAnonymous]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<QuizDto>>> GetAll([FromQuery] string? search, [FromQuery] string? topic)
        {
            try
            {
                var quizzes = await _quizRepository.GetAllAsync();

                if (!string.IsNullOrWhiteSpace(search))
                {
                    quizzes = quizzes.Where(q =>
                        q.Title.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                        q.Description.Contains(search, StringComparison.OrdinalIgnoreCase));
                }

                if (!string.IsNullOrWhiteSpace(topic))
                {
                    quizzes = quizzes.Where(q => q.Topic.Equals(topic, StringComparison.OrdinalIgnoreCase));
                }

                var userId = GetUserId();
                var result = new List<QuizDto>();

                // Fetches all of the user's attempts in one query and groups them per quiz,
                // instead of querying the database once for every quiz (N+1).
                var attemptsByQuiz = (await _quizAttemptRepository.GetByUserAsync(userId))
                    .GroupBy(a => a.QuizId)
                    .ToDictionary(g => g.Key, g => g.ToList());

                foreach (var quiz in quizzes)
                {
                    var attempts = attemptsByQuiz.GetValueOrDefault(quiz.QuizId) ?? new List<QuizAttempt>();
                    var latest = attempts
                        .OrderByDescending(a => a.CompletedAt)
                        .ThenByDescending(a => a.QuizAttemptId)
                        .FirstOrDefault();
                    var attemptCount = attempts.Count;
                    bool perfectFirstAttempt = attemptCount == 1 && latest != null && latest.Score == latest.MaxScore;

                    result.Add(new QuizDto
                    {
                        QuizId = quiz.QuizId,
                        Title = quiz.Title,
                        Topic = quiz.Topic,
                        Description = quiz.Description,
                        QuestionCount = quiz.QuizQuestions.Count,
                        LastAttemptId = latest?.QuizAttemptId,
                        LastScore = latest?.Score,
                        LastMaxScore = latest?.MaxScore,
                        AttemptCount = attemptCount,
                        IsSolutionUnlocked = attemptCount >= 2 || perfectFirstAttempt
                    });
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "[QuizzesController] Failed to load quizzes.");
                return StatusCode(500, "Could not load the quizzes.");
            }
        }

        [AllowAnonymous]
        [HttpGet("{id}")]
        public async Task<ActionResult<QuizDto>> GetById(int id)
        {
            try
            {
                var quiz = await _quizRepository.GetByIdAsync(id);
                if (quiz == null)
                {
                    _logger.LogWarning("[QuizzesController] Quiz {Id} not found.", id);
                    return NotFound();
                }

                return Ok(new QuizDto
                {
                    QuizId = quiz.QuizId,
                    Title = quiz.Title,
                    Topic = quiz.Topic,
                    Description = quiz.Description,
                    QuestionCount = quiz.QuizQuestions.Count
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "[QuizzesController] Failed to load quiz {Id}.", id);
                return StatusCode(500, "Could not load the quiz.");
            }
        }

        // GET /api/quizzes/{id}/take, safe version, no correct answers.
        [HttpGet("{id}/take")]
        public async Task<ActionResult<QuizTakeDto>> GetForTaking(int id)
        {
            try
            {
                var quiz = await _quizRepository.GetByIdAsync(id);
                if (quiz == null)
                {
                    _logger.LogWarning("[QuizzesController] Quiz {Id} not found for taking.", id);
                    return NotFound();
                }

                var dto = new QuizTakeDto
                {
                    QuizId = quiz.QuizId,
                    Title = quiz.Title,
                    Questions = quiz.QuizQuestions
                        .OrderBy(qq => qq.Order)
                        .Where(qq => qq.Question != null)
                        .Select(qq => new QuestionTakeDto
                        {
                            QuestionId = qq.Question!.QuestionId,
                            Text = qq.Question.Text,
                            AllowMultipleAnswers = qq.Question.AllowMultipleAnswers,
                            ImageUrl = qq.Question.ImageUrl,
                            AnswerOptions = qq.Question.AnswerOptions.Select(o => new AnswerOptionDto
                            {
                                AnswerOptionId = o.AnswerOptionId,
                                Text = o.Text,
                                ImageUrl = o.ImageUrl
                            }).ToList()
                        }).ToList()
                };

                return Ok(dto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "[QuizzesController] Failed to load quiz {Id} for taking.", id);
                return StatusCode(500, "Could not load the quiz.");
            }
        }

        // Reads the user's ID from the token. A visitor who is not logged in
        // gets an empty ID, which matches no attempts.
        private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
    }
}