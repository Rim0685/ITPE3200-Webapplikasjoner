import { apiRequest } from "./apiClient";
import { toError } from "./errorHelper";
import type { Profile } from "../types/profile";

// GET /api/profile
export async function getProfile(): Promise<Profile> {
    const response = await apiRequest("/api/profile");

    if (!response.ok) {
        throw new Error("Could not load the profile.");
    }

    return response.json();
}

// PUT /api/profile
export async function updateProfile(
    firstName: string,
    lastName: string,
    aboutMe: string
): Promise<Profile> {
    const response = await apiRequest("/api/profile", {
        method: "PUT",
        body: JSON.stringify({ firstName, lastName, aboutMe }),
    });

    if (!response.ok) {
        throw new Error("Could not save the profile.");
    }

    return response.json();
}

// DELETE /api/profile (the password is sent in the body)
export async function deleteAccount(password: string): Promise<void> {
    const response = await apiRequest("/api/profile", {
        method: "DELETE",
        body: JSON.stringify({ password }),
    });

    // The API explains the problem, e.g. "The password is incorrect."
    // or "Too many wrong passwords. Try again in 5 minutes."
    if (!response.ok) {
        throw await toError(response, "Could not delete the account.");
    }
}