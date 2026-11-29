import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { isSessionValid } from "../../services/authService";

function Navbar() {
    const navigate = useNavigate();

    // Updates the navigation when the route changes.
    useLocation();

    // Checks whether the stored session is still valid
    const isLoggedIn = isSessionValid();

    // Clears the saved session and opens the login page.
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("expiresAt");

        navigate("/login", { replace: true });
    };

    return (
        <nav className="nav" aria-label="Main navigation">
            {/* Link navigates without reloading the SPA */}
            <Link className="logo" to="/">
                quizapp
            </Link>

            {/* NavLink adds the class "active" and aria-current="page" to the link of the current page */}
            <div className="nav-links">
                <NavLink to="/" end>Home</NavLink>
                <NavLink to="/quizzes">Quizzes</NavLink>
                <NavLink to="/flashcards">Flashcards</NavLink>
                <NavLink to="/decks">Decks</NavLink>
                <NavLink to="/notes">Study notes</NavLink>

                {isLoggedIn ? (
                    <>
                        <NavLink to="/profile">Profile</NavLink>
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
                        <NavLink to="/register">Register</NavLink>
                        <NavLink to="/login">Log in</NavLink>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;