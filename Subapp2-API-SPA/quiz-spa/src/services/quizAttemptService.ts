import { apiRequest } from "./apiClient";
import type { QuizAttemptSummary } from "../types/quiz";

// GET /api/quizattempts
export async function getQuizAttempts(): Promise<QuizAttemptSummary[]> {
    const response = await apiRequest("/api/quizattempts");

    if (!response.ok) {
        throw new Error("Could not load the quiz results.");
    }

    return response.json();
}

// DELETE /api/quizattempts/{id}
export async function deleteQuizAttempt(id: number): Promise<void> {
    const response = await apiRequest(`/api/quizattempts/${id}`, {
        method: "DELETE",
    });

    if (!response.ok) {
        throw new Error("Could not delete the quiz result.");
    }
}