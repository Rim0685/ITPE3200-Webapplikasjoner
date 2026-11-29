import { apiRequest } from "./apiClient";

export interface LoginResponse {
    token: string;
    email: string;
    expiresAt: string;
}

export async function login(
    email: string,
    password: string
): Promise<LoginResponse> {
    const response = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
        throw new Error("Login failed");
    }

    return response.json();
}

export async function register(
    email: string,
    password: string
): Promise<void> {
    const response = await apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
        const problem = await response.json().catch(() => null);

        // The API sends { errors: { Code: ["message", ...] } }
        const messages = Object.values(problem?.errors ?? {}).flat();

        throw new Error(
            messages.length > 0 ? messages.join(" ") : "Registration failed"
        );
    }
}

// Checks the saved session's expiration time.
export function isSessionValid(): boolean {
    const token = localStorage.getItem("token");
    const expiresAt = localStorage.getItem("expiresAt");

    if (!token || !expiresAt) {
        return false;
    }

    const expiration = Date.parse(expiresAt);

    return Number.isFinite(expiration) && expiration > Date.now();
}