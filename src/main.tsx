import { StrictMode, useState } from "react";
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
function AppRouter(){
  const [isLoggedIn, setIsLoggedIn] = useState(false);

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
