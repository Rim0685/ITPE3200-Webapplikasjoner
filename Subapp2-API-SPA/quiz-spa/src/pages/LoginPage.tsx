import { useState } from "react";
import type { SyntheticEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { login } from "../services/authService";

function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const sessionExpired = searchParams.get("expired") === "1";

    // Stores the token and its expiration time after login.
    const handleSubmit = async (
        event: SyntheticEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (loading) {
            return;
        }

        setError("");
        setLoading(true);

        try {
            const data = await login(email, password);
            const expiration = Date.parse(data.expiresAt);

            if (
                !data.token ||
                !Number.isFinite(expiration) ||
                expiration <= Date.now()
            ) {
                throw new Error("Invalid login response.");
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("expiresAt", data.expiresAt);

            navigate("/", { replace: true });
        } catch {
            setError(
                "Could not log in. Check your email and password and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-container">
            <h1>Login</h1>

            {sessionExpired && (
                <p role="status">
                    Your session has expired. Please log in again.
                </p>
            )}

            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="email">Email</label>
                    <input
                        id="email"
                        type="email"
                        autoComplete="username"
                        value={email}
                        onChange={event => setEmail(event.target.value)}
                        disabled={loading}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={event => setPassword(event.target.value)}
                        disabled={loading}
                        required
                    />
                </div>

                {error && <p role="alert">{error}</p>}

                {loading && <p role="status">Logging in...</p>}

                <button
                    type="submit"
                    className="btn btn-dark"
                    disabled={loading}
                >
                    {loading ? "Logging in..." : "Login"}
                </button>
            </form>
        </div>
    );
}

export default LoginPage;