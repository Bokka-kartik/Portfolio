import { useEffect, useState } from "react";
import { ThemeContext } from "./ThemeContext";

const getInitialTheme = () => {
  try {
    return window.localStorage.getItem("theme") === "dark" ? "dark" : "light";
  } catch {
    return null;
  }
};

const ThemeProvider = ({ children }) => {
  const [preference, setPreference] = useState(getInitialTheme);
  const theme = preference ?? "light";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    // An unreadable preference may still be writable. Don't overwrite it on load.
    if (preference === null) return;

    try {
      window.localStorage.setItem("theme", theme);
    } catch {
      // Keep the session theme even when the browser blocks persistence.
    }
  }, [preference, theme]);

  const toggleTheme = () => {
    setPreference((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
