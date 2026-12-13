
"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

function subscribe(callback: () => void) {
    window.addEventListener("theme-change", callback);
    window.addEventListener("storage", callback);

    return () => {
        window.removeEventListener("theme-change", callback);
        window.removeEventListener("storage", callback);
    };
}

function getTheme(): Theme {
    return localStorage.getItem("theme") === "light"
        ? "light"
        : "dark";
}

function getServerTheme(): Theme {
    return "dark";
}

export default function ThemeToggle() {
    const theme = useSyncExternalStore(
        subscribe,
        getTheme,
        getServerTheme
    );

    const toggleTheme = () => {
        const nextTheme = theme === "dark" ? "light" : "dark";

        document.documentElement.dataset.theme = nextTheme;
        localStorage.setItem("theme", nextTheme);

        window.dispatchEvent(new Event("theme-change"));
    };

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="cursor-pointer rounded-xl border border-gray-700 px-5 py-3 text-base font-bold transition hover:opacity-70"
        >
            {theme === "dark" ? "☀ Light Mode" : "☾ Dark Mode"}
        </button>
    );
}
