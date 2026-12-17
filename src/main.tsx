import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import About from "./pages/About.tsx";
import { BrowserRouter, Link, Route, Routes } from "react-router";
import IssueDetails from "./pages/IssueDetails.tsx";
import NotFound from "./pages/NotFound.tsx";
import Login from "./pages/Login.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import { User } from "./types/user.ts";
import { getCurrentUser, logoutUser } from "./api/auth.ts";

// eslint-disable-next-line react-refresh/only-export-components -- AppRouter is local to this entry file.
function AppRouter(){
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [sessionError, setSessionError] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const isLoggedIn = user !== null;

  useEffect(() => {
    let ignore = false;

    async function checkSession(){
      try{
        const currentUser = await getCurrentUser();

        if(!ignore) setUser(currentUser);
      }catch{
        if(!ignore) setSessionError('Could not verify session');
      }finally {
        if(!ignore) setChecking(false);
      }
    }

    checkSession();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <BrowserRouter>
        <nav>
          <Link to="/">Issues</Link>
          {" | "}
          <Link to="/about">About</Link>
          {
            isLoggedIn ? <button onClick={() => setIsLoggedIn(false)}>Logout</button>: (
              <Link to="/login"> Login</Link>
            )
          }
        </nav>

        <Routes>
          <Route path="/login" element={<Login onLogin={() => setIsLoggedIn(true)} />}/>
          <Route path="/" element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <App/>
            </ProtectedRoute>
            } />
          <Route path="/about" element={<About/>} />
          <Route path = "/issues/:id" element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
            <IssueDetails/>
            </ProtectedRoute>
            } />
          <Route path="*" element={<NotFound/>} />
        </Routes>
    </BrowserRouter>
  )

}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppRouter/>
  </StrictMode>
);
