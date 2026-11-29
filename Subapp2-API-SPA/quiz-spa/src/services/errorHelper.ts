// Turns a failed API response into an Error with the most useful message.
// The API sends plain text (e.g. "You can have at most 20 flashcards..."),
// validation errors as { errors: { Field: ["message"] } } and some
// errors as { message: "..." }.
export async function toError(
    response: Response,
    fallback: string
): Promise<Error> {
    const text = await response.text();

    if (!text) {
        return new Error(fallback);
    }

    if (text.startsWith("{")) {
        try {
            const problem = JSON.parse(text);
            const messages = Object.values(problem.errors ?? {}).flat();

            if (messages.length > 0) {
                return new Error(messages.join(" "));
            }

            if (typeof problem.message === "string") {
                return new Error(problem.message);
            }
        } catch {
            // Falls back to the general message below
        }

        return new Error(fallback);
    }

    return new Error(text);
}