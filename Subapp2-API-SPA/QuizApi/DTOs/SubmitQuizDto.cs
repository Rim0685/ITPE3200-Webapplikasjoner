using System.ComponentModel.DataAnnotations;

namespace QuizApi.DTOs
{
    public class SubmitQuizDto
    {
        [Range(1, int.MaxValue)]
        public int QuizId { get; set; }

        [Required]
        [MinLength(1, ErrorMessage = "At least one answer must be submitted.")]
        public List<SubmittedAnswerDto> Answers { get; set; } = new();
    }

    public class SubmittedAnswerDto
    {
        [Range(1, int.MaxValue)]
        public int QuestionId { get; set; }

        [Required]
        public List<int> SelectedAnswerOptionIds { get; set; } = new();
    }
}