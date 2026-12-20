import { StrictMode, useReducer } from "react";
import { sessionReducer, UserContext } from "./session.ts";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import About from "./pages/About.tsx";
import { BrowserRouter, Link, Route, Routes } from "react-router";
import IssueDetails from "./pages/IssueDetails.tsx";
import NotFound from "./pages/NotFound.tsx";
import Login from "./pages/Login.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";

// eslint-disable-next-line react-refresh/only-export-components -- AppRouter is local to this entry file.
function AppRouter() {
  const [session, dispatch] = useReducer(sessionReducer, { status: "guest" });

  const user = session.status === "signedIn" ? session.user : null;

  function handleLogin() {
    dispatch({
      type: "signedIn",
      user: {
        id: "123",
        email: "kapil@example.com",
      },
    });
  }

  function handleLogout() {
    dispatch({ type: "signedOut" });
  }

  return (
    <BrowserRouter>
      <UserContext.Provider value={user}>
        <nav>
          <Link to="/">Issues</Link>
          {" | "}
          <Link to="/about">About</Link>
          {" | "}

          {user ? (
            <button onClick={handleLogout}>Logout {user.email}</button>
          ): (
            <Link to="/login">Login</Link>
          )}

        </nav>

        <Routes>
          <Route
            path="/login"
            element={<Login onLogin={handleLogin} />}
          />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <App />
              </ProtectedRoute>
            }
          />
          <Route path="/about" element={<About />} />
          <Route
            path="/issues/:id"
            element={
              <ProtectedRoute>
                <IssueDetails />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </UserContext.Provider>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppRouter />
  </StrictMode>,
);
