import { Link } from "react-router";

function NotFound() {
    return (
        <main>
            <h1>404 - Page Not Found</h1>
            <p>The page you're looking for does not exist.</p>

            <Link to="/">Go back to Issues</Link>
        </main>
    );
}

export default NotFound;