import { useEffect } from "react";
import { Outlet, matchPath, useLocation } from "react-router-dom";
import Navbar from "./Navbar";

// Page titles shown in the browser tab, in the same style as the MVC app.
const pageTitles = [
    { path: "/", title: "Home" },
    { path: "/login", title: "Log in" },
    { path: "/register", title: "Register" },
    { path: "/quizzes", title: "Quizzes" },
    { path: "/quiz/:id", title: "Take quiz" },
    { path: "/quiz/:id/result", title: "Quiz result" },
    { path: "/quiz/:id/solution", title: "Quiz solution" },
    { path: "/flashcards", title: "Flashcards" },
    { path: "/decks", title: "Decks" },
    { path: "/decks/:deckId", title: "Deck" },
    { path: "/notes", title: "My study notes" },
    { path: "/notes/:id", title: "Study note" },
    { path: "/profile", title: "Profile" },
];

function Layout() {
    const { pathname } = useLocation();

    // Updates the tab title when the route changes
    useEffect(() => {
        const page = pageTitles.find((p) => matchPath(p.path, pathname));
        document.title = page ? `${page.title} – Quizapp` : "Quizapp";
    }, [pathname]);

    return (
        <>
            {/* shared navigation displayed on all pages using this layout */}
            <Navbar />
            <main>
                {/* The component for the current route is rendered here */}
                <Outlet />
            </main>
        </>
    );
}

export default Layout;