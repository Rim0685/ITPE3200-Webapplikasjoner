using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuizApi.DTOs;
using QuizApi.Services;

namespace QuizApi.Controllers
{
    // Attempts always belong to a user, so every endpoint requires a login.
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class QuizAttemptsController : ControllerBase
    {
        private readonly IQuizEvaluationService _evaluationService;
        private readonly ILogger<QuizAttemptsController> _logger;

        public QuizAttemptsController(IQuizEvaluationService evaluationService, ILogger<QuizAttemptsController> logger)
        {
            _evaluationService = evaluationService;
            _logger = logger;
        }

        // POST /api/quizattempts — submits answers, returns score (no correct answers)
        [HttpPost]
        public async Task<ActionResult<QuizResultDto>> Submit(SubmitQuizDto submission)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            try
            {
                var userId = GetUserId();
                var result = await _evaluationService.EvaluateAndSaveAsync(submission, userId);

                if (result == null)
                {
                    _logger.LogError("[QuizAttemptsController] Failed to evaluate submission for QuizId {QuizId}.", submission.QuizId);
                    return StatusCode(500, "Could not process quiz submission.");
                }

                return Ok(result);
            
            }

            catch (ArgumentException ex)
                {
                    _logger.LogWarning(
                        "[QuizAttemptsController] Invalid submission for QuizId {QuizId}: {Reason}",
                        submission.QuizId,
                        ex.Message);

                    return BadRequest(new { message = ex.Message });
                }
                            
            catch (Exception ex)
            {
                _logger.LogError(ex, "[QuizAttemptsController] Failed to submit quiz {QuizId}.", submission.QuizId);
                return StatusCode(500, "Could not process quiz submission.");
            }
        }

        // GET /api/quizattempts/{id}/solution — only returns data once unlocked
        [HttpGet("{id}/solution")]
        public async Task<ActionResult<QuizSolutionDto>> GetSolution(int id)
        {
            try
            {
                var userId = GetUserId();
                var solution = await _evaluationService.GetSolutionAsync(id, userId);

                if (solution == null)
                {
                    _logger.LogWarning("[QuizAttemptsController] Solution not available for QuizAttempt {Id}, UserId {UserId}.", id, userId);
                    return StatusCode(StatusCodes.Status403Forbidden, "Solution is not unlocked yet.");
                }

                return Ok(solution);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "[QuizAttemptsController] Failed to load the solution for QuizAttempt {Id}.", id);
                return StatusCode(500, "Could not load the solution.");
            }
        }

        // Reads the user's ID from the token. [Authorize] guarantees that a user exists.
        private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    }
}