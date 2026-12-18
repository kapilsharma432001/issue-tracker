import { createContext, useContext, useState } from "react";

type Theme = "light" | "dark";

const ThemeContext = createContext<Theme>("dark");

function ThemeButton() {
  const theme = useContext(ThemeContext);

  return <button>Current theme: {theme}</button>;
}

function Toolbar() {
  return <ThemeButton />;
}

export default function ThemeDemo() {
  // theme - holds the current selection, setTheme updates it, "light" is the initial state.
  const [theme, setTheme] = useState<Theme>("light");

  function toggleTheme() {
    setTheme(theme === "light" ? "dark" : "light");
  }

  return (
    <>
      <button onClick={toggleTheme}>Switch Theme</button>
      <ThemeContext.Provider value={theme}>
        <Toolbar />
      </ThemeContext.Provider>
      <Toolbar />
    </>
  );
}
