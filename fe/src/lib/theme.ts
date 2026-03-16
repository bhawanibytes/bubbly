import { useSyncExternalStore } from "react";

export type Theme = "system" | "light" | "dark";

const listeners = new Set<() => void>();

const readTheme = () => (localStorage.getItem("theme") ?? "system") as Theme;

export function setTheme(theme: Theme) {
    if (theme === "system") {
        localStorage.removeItem("theme");
        delete document.documentElement.dataset.theme;
    } else {
        localStorage.setItem("theme", theme);
        document.documentElement.dataset.theme = theme;
    }
    listeners.forEach((listener) => listener());
}

export const useTheme = () =>
    useSyncExternalStore<Theme>(
        (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        readTheme,
        () => "system"
    );
