namespace QuizApi.DTOs
{
    // One row in the user's list of completed quiz attempts.
    public class QuizAttemptSummaryDto
    {
        public int QuizAttemptId { get; set; }
        public string QuizTitle { get; set; } = string.Empty;
        public decimal Score { get; set; }
        public decimal MaxScore { get; set; }
        public DateTime CompletedAt { get; set; }
    }
}