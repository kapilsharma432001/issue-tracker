import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import About from "./pages/About.tsx";
import { BrowserRouter, Link, Route, Routes } from "react-router";
import IssueDetails from "./pages/IssueDetails.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
        <nav>
          <Link to="/">Issues</Link>
          {" | "}
          <Link to="/about">About</Link>
        </nav>

        <Routes>
          <Route path="/" element={<App/>} />
          <Route path="/about" element={<About/>} />
          <Route path = "/issues/:id" element={<IssueDetails/>} />
        </Routes>
    </BrowserRouter>
  </StrictMode>,
);
