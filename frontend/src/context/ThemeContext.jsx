import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "./AuthContext";

const ThemeContext = createContext(null);

const DEFAULT_PREFERENCES = {
  theme: "light",
  accent: "#2563eb",
};

function getStorageKey(user) {
  const userId =
    user?.id ||
    user?.user_id ||
    user?.username ||
    user?.email ||
    "default";

  return `app-settings-${userId}`;
}

function applyTheme(preferences) {
  const root = document.documentElement;

  root.dataset.theme = preferences.theme;
  root.style.colorScheme = preferences.theme;
  root.style.setProperty("--app-accent", preferences.accent);

  const hex = preferences.accent.replace("#", "");

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  root.style.setProperty("--app-accent-rgb", `${r}, ${g}, ${b}`);
  root.style.setProperty(
    "--app-accent-soft",
    `rgba(${r}, ${g}, ${b}, 0.10)`
  );
}

export function ThemeProvider({ children }) {
  const { user, loading } = useAuth();

  const storageKey = getStorageKey(user);

  const [preferences, setPreferences] = useState(
    DEFAULT_PREFERENCES
  );

  useEffect(() => {
    if (loading) return;

    let savedPreferences = DEFAULT_PREFERENCES;

    try {
      const saved = localStorage.getItem(storageKey);

      if (saved) {
        const parsed = JSON.parse(saved);

        savedPreferences = {
          theme: parsed.theme === "dark" ? "dark" : "light",
          accent:
            typeof parsed.accent === "string" &&
            /^#[0-9A-Fa-f]{6}$/.test(parsed.accent)
              ? parsed.accent
              : DEFAULT_PREFERENCES.accent,
        };
      }
    } catch (error) {
      console.error("Unable to load theme preferences:", error);
    }

    setPreferences(savedPreferences);
    applyTheme(savedPreferences);
  }, [storageKey, loading]);

  const updatePreferences = useCallback(
    (updates) => {
      setPreferences((previous) => {
        const updated = {
          ...previous,
          ...updates,
        };

        applyTheme(updated);

        try {
          localStorage.setItem(storageKey, JSON.stringify(updated));
        } catch (error) {
          console.error("Unable to save theme preferences:", error);
        }

        return updated;
      });
    },
    [storageKey]
  );

  const setTheme = useCallback(
    (theme) => {
      if (theme !== "light" && theme !== "dark") return;
      updatePreferences({ theme });
    },
    [updatePreferences]
  );

  const setAccentColor = useCallback(
    (accent) => {
      if (!/^#[0-9A-Fa-f]{6}$/.test(accent)) return;
      updatePreferences({ accent });
    },
    [updatePreferences]
  );

  const value = useMemo(
    () => ({
      theme: preferences.theme,
      accent: preferences.accent,
      setTheme,
      setAccentColor,
      updatePreferences,
    }),
    [preferences, setTheme, setAccentColor, updatePreferences]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
