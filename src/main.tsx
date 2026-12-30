import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode, useEffect, useReducer } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import About from "./pages/About.tsx";
import { BrowserRouter, Link, Route, Routes } from "react-router";
import IssueDetails from "./pages/IssueDetails.tsx";
import NotFound from "./pages/NotFound.tsx";
import Login from "./pages/Login.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import { sessionReducer, UserContext, type User } from "./session.ts";
import { getCurrentUser, logout } from "./api/auth.ts";
import { Provider } from "react-redux";
import { store } from "./store/store";
import { useAppSelector, useAppDispatch } from "./store/hooks.ts";
import { resetFilter } from "./store/preferenceSlice.ts";

const queryClient = new QueryClient();

// eslint-disable-next-line react-refresh/only-export-components -- AppRouter is local to this entry file.
function AppRouter() {
  const [session, dispatch] = useReducer(sessionReducer, {
    status: "checking",
  });

  const reduxDispatch = useAppDispatch();
  const filter = useAppSelector(
    state => state.preferences.filter
  )

  useEffect(() => {
    let ignore = false;

    async function restoreSession() {
      try {
        const user = await getCurrentUser();

        if (ignore) return;

        if (user) {
          dispatch({ type: "signedIn", user });
        } else {
          dispatch({ type: "signedOut" });
        }
      } catch {
        if (!ignore) {
          dispatch({ type: "failed" });
        }
      }
    }

    restoreSession();

    return () => {
      ignore = true;
    };
  }, []);

  const user = session.status === "signedIn" ? session.user : null;

  function handleLogin(user: User) {
    dispatch({
      type: "signedIn",
      user: user,
    });
  }

  async function handleLogout() {
    try {
      await logout();

      queryClient.clear();
      reduxDispatch(resetFilter());
      dispatch({ type: "signedOut" });
    } catch {
      alert("Logout failed. Please try again.");
    }
  }

  if (session.status === "checking") {
    return <p>Checking your session...</p>;
  }

  if (session.status === "error") {
    return (
      <div>
        <p>Unable to verify your session...</p>

        <button onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  }
  return (
    <BrowserRouter>
      <UserContext.Provider value={user}>
        <nav>
          {user && <span>Current Filter: {filter}</span>}
          <Link to="/">Issues</Link>
          {" | "}
          <Link to="/about">About</Link>
          {" | "}

          {user ? (
            <button onClick={handleLogout}>Logout {user.email}</button>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </nav>

        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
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
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppRouter />
      </QueryClientProvider>
    </Provider>
  </StrictMode>,
);
