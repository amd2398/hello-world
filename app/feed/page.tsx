import { createClient } from "@/lib/supabase-server";
import VoteButtons from "./vote-buttons";

export default async function FeedPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    const { data: memes, error } = await supabase
        .from("memes")
        .select(`
            id,
            created_at,
            user_id,
            image_url,
            prompt,
            caption,
            votes (
                id,
                user_id,
                vote
            )
        `)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error loading memes:", error);
    }

    return (
        <main className="min-h-screen px-6 py-16">
            <div className="mx-auto max-w-4xl">
                {/* Header */}
                <div className="mb-14 text-center">
                    <h1 className="text-6xl font-black tracking-tight">
                        Meme Feed
                    </h1>

                    <p className="mt-4 text-xl text-gray-400">
                        Freshly cooked by AI.
                    </p>
                </div>

                {/* No memes */}
                {!memes || memes.length === 0 ? (
                    <div className="rounded-3xl border border-gray-700 p-16 text-center">
                        <h2 className="text-2xl font-bold">
                            No memes yet.
                        </h2>

                        <p className="mt-3 text-lg text-gray-400">
                            Generate one and it will show up here.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-12">
                        {memes.map((meme) => {
                            const upvotes =
                                meme.votes?.filter(
                                    (vote) => vote.vote === "up"
                                ).length ?? 0;

                            const downvotes =
                                meme.votes?.filter(
                                    (vote) => vote.vote === "down"
                                ).length ?? 0;

                            const currentUserVote =
                                meme.votes?.find(
                                    (vote) => vote.user_id === user?.id
                                )?.vote ?? null;

                            return (
                                <article
                                    key={meme.id}
                                    className="overflow-hidden rounded-3xl border border-gray-700 shadow-xl"
                                >
                                    {/* Meme image */}
                                    <div className="flex justify-center bg-black p-6">
                                        <img
                                            src={meme.image_url}
                                            alt="Generated meme"
                                            className="max-h-[650px] w-auto rounded-xl object-contain"
                                        />
                                    </div>

                                    {/* Meme information */}
                                    <div className="p-8">
                                        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-gray-400">
                                            AI Caption
                                        </p>

                                        <h2 className="text-3xl font-bold leading-snug">
                                            {meme.caption}
                                        </h2>

                                        <div className="my-7 border-t border-gray-700" />

                                        <p className="text-sm font-bold uppercase tracking-widest text-gray-500">
                                            Context
                                        </p>

                                        <p className="mt-2 text-lg text-gray-300">
                                            {meme.prompt}
                                        </p>

                                        {/* Voting */}
                                        <div className="mt-8">
                                            <VoteButtons
                                                memeId={meme.id}
                                                userId={user?.id ?? null}
                                                initialUpvotes={upvotes}
                                                initialDownvotes={downvotes}
                                                initialVote={currentUserVote}
                                            />
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </main>
    );
}