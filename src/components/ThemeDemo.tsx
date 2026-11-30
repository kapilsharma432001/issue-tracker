import { createContext, useContext, useState } from "react";

type Theme = "light" | "dark";

const ThemeContext = createContext<Theme>("light");

function ThemeButton(){
    const theme = useContext(ThemeContext);

    return <button>Current theme: {theme}</button>
}

function Toolbar(){
    return <ThemeButton />
}


export default function ThemeDemo() {
    const [theme, setTheme] = useState<Theme>("light");

    function toggleTheme(){
        setTheme(theme === "light" ? "dark" : "light");
    }

    return (
        <ThemeContext.Provider value={theme}>
            <button onClick={toggleTheme}>Switch Theme</button>
            <Toolbar />
        </ThemeContext.Provider>
    )
}