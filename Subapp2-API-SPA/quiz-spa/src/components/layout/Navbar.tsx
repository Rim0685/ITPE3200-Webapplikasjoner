import { Link, useNavigate, useLocation } from "react-router-dom";
import { isSessionValid } from "../../services/authService";

function Navbar() {
    const navigate = useNavigate();

    // Updates the navigation when the route changes.
    useLocation();

    const isLoggedIn = isSessionValid();

    // Clears the saved session and opens the login page.
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("expiresAt");

        navigate("/login", { replace: true });
    };

    return (
        <nav className="nav" aria-label="Main navigation">
            <Link className="logo" to="/">
                quizapp
            </Link>

            <div className="nav-links">
                <Link to="/">Home</Link>
                <Link to="/quizzes">Quizzes</Link>
                <Link to="/flashcards">Flashcards</Link>
                <Link to="/decks">Decks</Link>
                <Link to="/notes">Study notes</Link>

                {isLoggedIn ? (
                    <>
                        <Link to="/profile">Profile</Link>

                        <button
                            type="button"
                            className="btn btn-light"
                            onClick={handleLogout}
                        >
                            Log out
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/register">Register</Link>
                        <Link to="/login">Log in</Link>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;