"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

type VoteType = "up" | "down";

type VoteButtonsProps = {
    memeId: number;
    userId: string | null;
    initialUpvotes: number;
    initialDownvotes: number;
    initialVote: VoteType | null;
};

export default function VoteButtons({
                                        memeId,
                                        userId,
                                        initialUpvotes,
                                        initialDownvotes,
                                        initialVote,
                                    }: VoteButtonsProps) {
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    const [upvotes, setUpvotes] = useState(initialUpvotes);
    const [downvotes, setDownvotes] = useState(initialDownvotes);
    const [userVote, setUserVote] = useState<VoteType | null>(initialVote);
    const [loading, setLoading] = useState(false);

    async function handleVote(newVote: VoteType) {
        if (loading) return;

        if (!userId) {
            alert("You must be logged in to vote.");
            return;
        }

        setLoading(true);

        try {
            // If they click the same vote again, remove their vote
            if (userVote === newVote) {
                const { error } = await supabase
                    .from("votes")
                    .delete()
                    .eq("meme_id", memeId)
                    .eq("user_id", userId);

                if (error) throw error;

                if (newVote === "up") {
                    setUpvotes((current) => current - 1);
                } else {
                    setDownvotes((current) => current - 1);
                }

                setUserVote(null);
                return;
            }

            // If they already voted the opposite way,
            // update that existing vote
            if (userVote !== null) {
                const { error } = await supabase
                    .from("votes")
                    .update({
                        vote: newVote,
                    })
                    .eq("meme_id", memeId)
                    .eq("user_id", userId);

                if (error) throw error;

                if (userVote === "up") {
                    setUpvotes((current) => current - 1);
                    setDownvotes((current) => current + 1);
                } else {
                    setDownvotes((current) => current - 1);
                    setUpvotes((current) => current + 1);
                }

                setUserVote(newVote);
                return;
            }

            // Otherwise this is the user's first vote
            const { error } = await supabase
                .from("votes")
                .insert({
                    meme_id: memeId,
                    user_id: userId,
                    vote: newVote,
                });

            if (error) throw error;

            if (newVote === "up") {
                setUpvotes((current) => current + 1);
            } else {
                setDownvotes((current) => current + 1);
            }

            setUserVote(newVote);
        } catch (error) {
            console.error("Error voting:", error);
            alert("Something went wrong while voting.");
        } finally {
            setLoading(false);
        }
    }

    const score = upvotes - downvotes;

    return (
        <div className="mt-8 flex items-center gap-5 border-t border-gray-700 pt-7">
            <button
                onClick={() => handleVote("up")}
                disabled={loading}
                className={`flex items-center gap-3 rounded-2xl border px-6 py-4 text-lg font-bold transition-all ${
                    userVote === "up"
                        ? "border-white bg-white text-black"
                        : "border-gray-700 bg-transparent text-white hover:border-gray-400 hover:bg-gray-900"
                } disabled:opacity-50`}
            >
                <span className="text-2xl">↑</span>
                Upvote
                <span className="rounded-full bg-gray-800 px-3 py-1 text-sm text-white">
                    {upvotes}
                </span>
            </button>

            <div className="min-w-20 text-center">
                <p className="text-3xl font-black">
                    {score}
                </p>

                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                    Score
                </p>
            </div>

            <button
                onClick={() => handleVote("down")}
                disabled={loading}
                className={`flex items-center gap-3 rounded-2xl border px-6 py-4 text-lg font-bold transition-all ${
                    userVote === "down"
                        ? "border-white bg-white text-black"
                        : "border-gray-700 bg-transparent text-white hover:border-gray-400 hover:bg-gray-900"
                } disabled:opacity-50`}
            >
                <span className="text-2xl">↓</span>
                Downvote
                <span className="rounded-full bg-gray-800 px-3 py-1 text-sm text-white">
                    {downvotes}
                </span>
            </button>
        </div>
    );
}