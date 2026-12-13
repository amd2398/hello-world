
"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";

export default function SignOutButton() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSignOut = async () => {
        setLoading(true);
        setError("");

        try {
            const supabase = createBrowserClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
            );

            const { error } = await supabase.auth.signOut();

            if (error) throw error;

            window.location.href = "/";
        } catch {
            setError("Could not sign out. Please try again.");
            setLoading(false);
        }
    };

    return (
        <div>
            <button
                onClick={handleSignOut}
                disabled={loading}
                className="cursor-pointer rounded-xl border border-gray-700 px-5 py-3 text-base font-bold text-gray-300 transition hover:border-gray-400 hover:bg-gray-900 hover:text-white disabled:opacity-50"
            >
                {loading ? "Signing out..." : "Sign Out"}
            </button>

            {error && (
                <p className="mt-2 text-xs text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
}
