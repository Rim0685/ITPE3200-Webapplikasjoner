// Base URL for the local ASP.NET Core API.
export const API_BASE_URL = "http://localhost:5268";

export async function apiRequest(
    endpoint: string,
    options: RequestInit = {}
): Promise<Response> {
    const token = localStorage.getItem("token");
    const headers = new Headers(options.headers);

    const isAuthRequest =
        endpoint.split("?")[0] === "/api/auth/login" ||
        endpoint.split("?")[0] === "/api/auth/register";

    if (token && !isAuthRequest) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    if (options.body) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    // Clears a rejected session without removing a newer login.
    if (
        response.status === 401 &&
        !isAuthRequest &&
        token &&
        localStorage.getItem("token") === token
    ) {
        localStorage.removeItem("token");
        localStorage.removeItem("expiresAt");

        if (window.location.pathname !== "/login") {
            window.location.replace("/login?expired=1");
        }
    }

    return response;
}