import LoginButton from "./login-button";
import { createClient } from "@/lib/supabase-server";
import ProfileForm from "./profile-form";
import Link from "next/link";

export default async function Home() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    // Not logged in
    if (!user) {
        return (
            <main className="min-h-[calc(100vh-90px)] px-6 py-24">
                <div className="mx-auto max-w-5xl text-center">
                    <p className="mb-5 text-lg font-bold uppercase tracking-[0.3em] text-gray-500">
                        AI Meme Generator
                    </p>

                    <h1 className="text-6xl font-black tracking-tight sm:text-7xl md:text-8xl">
                        Turn your photos
                        <br />
                        into memes.
                    </h1>

                    <p className="mx-auto mt-8 max-w-2xl text-xl leading-relaxed text-gray-400 md:text-2xl">
                        Upload a photo, give the AI some context, and let MemeAI
                        come up with the caption.
                    </p>

                    <div className="mt-10 flex justify-center">
                        <div className="rounded-2xl border border-gray-700 p-2">
                            <LoginButton />
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    // Get logged-in user's profile
    const { data: profile } = await supabase
        .from("profiles")
        .select("first_name, last_name")
        .eq("id", user.id)
        .single();

    const firstName = profile?.first_name;

    return (
        <main className="min-h-[calc(100vh-90px)] px-6 py-20">
            <div className="mx-auto max-w-5xl">

                {/* Hero */}
                <section className="py-12 text-center">
                    <p className="mb-5 text-lg font-bold uppercase tracking-[0.3em] text-gray-500">
                        AI Meme Generator
                    </p>

                    <h1 className="text-6xl font-black tracking-tight sm:text-7xl md:text-8xl">
                        {firstName ? `Hey ${firstName}.` : "Welcome."}
                    </h1>

                    <p className="mx-auto mt-7 max-w-2xl text-xl leading-relaxed text-gray-400 md:text-2xl">
                        Turn your photos into AI-generated memes and see what
                        everyone else is cooking.
                    </p>

                    <div className="mt-10 flex flex-wrap justify-center gap-4">
                        <Link
                            href="/generate"
                            className="rounded-2xl bg-white px-8 py-5 text-lg font-black text-black transition hover:scale-105 hover:opacity-90"
                        >
                            Generate a Meme →
                        </Link>

                        <Link
                            href="/feed"
                            className="rounded-2xl border border-gray-700 px-8 py-5 text-lg font-black transition hover:border-gray-400 hover:bg-gray-900"
                        >
                            Explore Feed
                        </Link>
                    </div>
                </section>

                {/* Account card */}
                <section className="mx-auto mt-12 max-w-3xl rounded-3xl border border-gray-800 p-8">
                    <div className="flex flex-wrap items-center justify-between gap-6">
                        <div>
                            <p className="text-sm font-bold uppercase tracking-widest text-gray-500">
                                Your Account
                            </p>

                            <p className="mt-2 text-xl font-semibold">
                                {user.email}
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <Link
                                href="/profile"
                                className="rounded-xl border border-gray-700 px-5 py-3 font-bold transition hover:bg-gray-900"
                            >
                                Profile
                            </Link>

                            <Link
                                href="/dashboard"
                                className="rounded-xl border border-gray-700 px-5 py-3 font-bold transition hover:bg-gray-900"
                            >
                                Dashboard
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Only appears if profile is incomplete */}
                {(!profile?.first_name || !profile?.last_name) && (
                    <section className="mx-auto mt-8 max-w-3xl rounded-3xl border border-gray-800 p-8">
                        <h2 className="text-2xl font-black">
                            Finish your profile
                        </h2>

                        <p className="mb-6 mt-2 text-gray-400">
                            Add your first and last name to complete your account.
                        </p>

                        <ProfileForm userId={user.id} />
                    </section>
                )}
            </div>
        </main>
    );
}