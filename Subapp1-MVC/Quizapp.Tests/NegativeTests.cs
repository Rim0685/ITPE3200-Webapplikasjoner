using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using NSubstitute;
using Quizapp.Controllers;
using Quizapp.DAL;
using Quizapp.Models;
using Xunit;

namespace Subapp1_MVC.Tests
{
    public class NegativeTests
    {
        // Checks that a repository failure returns status code 500.
        [Fact]
        public async Task Index_WhenQuizzesIsNull_ReturnsStatusCode500()
        {
            // Arrange
            var repository = Substitute.For<IQuizRepository>();
            var logger = Substitute.For<ILogger<QuizController>>();

            repository.GetAll()
                .Returns(Task.FromResult<IEnumerable<Quiz>?>(null));

            var controller = new QuizController(repository, logger);

            // Act
            var result = await controller.Index();

            // Assert
            var error = Assert.IsType<ObjectResult>(result);
            Assert.Equal(500, error.StatusCode);
        }

        // Checks that a missing quiz cannot be displayed.
        [Fact]
        public async Task Details_WhenQuizNotFound_ReturnsNotFound()
        {
            // Arrange
            var repository = Substitute.For<IQuizRepository>();
            var logger = Substitute.For<ILogger<QuizController>>();

            repository.GetQuizById(99)
                .Returns(Task.FromResult<Quiz?>(null));

            var controller = new QuizController(repository, logger);

            // Act
            var result = await controller.Details(99);

            // Assert
            var error = Assert.IsType<NotFoundObjectResult>(result);
            Assert.Equal("The quiz was not found.", error.Value);
        }

        // Checks that a missing quiz cannot be started.
        [Fact]
        public async Task Play_WhenQuizNotFound_ReturnsNotFound()
        {
            // Arrange
            var repository = Substitute.For<IQuizRepository>();
            var logger = Substitute.For<ILogger<QuizController>>();

            repository.GetQuizById(99)
                .Returns(Task.FromResult<Quiz?>(null));

            var controller = new QuizController(repository, logger);

            // Act
            var result = await controller.Play(99);

            // Assert
            var error = Assert.IsType<NotFoundObjectResult>(result);
            Assert.Equal("The quiz was not found.", error.Value);
        }

        // Checks that an unexpected repository exception propagates.
        [Fact]
        public async Task Index_WhenRepositoryThrows_PropagatesException()
        {
            // Arrange
            var repository = Substitute.For<IQuizRepository>();
            var logger = Substitute.For<ILogger<QuizController>>();
            var exception = new Exception("Database crash");

            repository.GetAll()
                .Returns(
                    Task.FromException<IEnumerable<Quiz>?>(exception));

            var controller = new QuizController(repository, logger);

            // Act
            var result = await Assert.ThrowsAsync<Exception>(
                () => controller.Index());

            // Assert
            Assert.Same(exception, result);
        }

        // Checks that an unexpected repository exception propagates.
        [Fact]
        public async Task Details_WhenRepositoryThrows_PropagatesException()
        {
            // Arrange
            var repository = Substitute.For<IQuizRepository>();
            var logger = Substitute.For<ILogger<QuizController>>();
            var exception = new Exception("Database timeout");

            repository.GetQuizById(Arg.Any<int>())
                .Returns(Task.FromException<Quiz?>(exception));

            var controller = new QuizController(repository, logger);

            // Act
            var result = await Assert.ThrowsAsync<Exception>(
                () => controller.Details(1));

            // Assert
            Assert.Same(exception, result);
        }

        // Checks that an unexpected repository exception propagates.
        [Fact]
        public async Task Play_WhenRepositoryThrows_PropagatesException()
        {
            // Arrange
            var repository = Substitute.For<IQuizRepository>();
            var logger = Substitute.For<ILogger<QuizController>>();
            var exception = new Exception("Connection lost");

            repository.GetQuizById(Arg.Any<int>())
                .Returns(Task.FromException<Quiz?>(exception));

            var controller = new QuizController(repository, logger);

            // Act
            var result = await Assert.ThrowsAsync<Exception>(
                () => controller.Play(1));

            // Assert
            Assert.Same(exception, result);
        }
    }
}