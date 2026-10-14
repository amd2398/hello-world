
import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import ProfileForm from "../profile-form";

export default async function ProfilePage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("first_name, last_name, avatar_url")
        .eq("id", user.id)
        .single();

    return (
        <main className="min-h-screen bg-black px-6 py-16 text-white">
            <div className="mx-auto max-w-2xl">

                {/* Page heading */}
                <div className="mb-10 text-center">
                    <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-gray-500">
                        Account Settings
                    </p>

                    <h1 className="text-5xl font-black tracking-tight sm:text-6xl">
                        Your Profile
                    </h1>

                    <p className="mt-4 text-lg text-gray-400">
                        Make your MemeAI account your own.
                    </p>

                    {/* Signed-in email */}
                    <div className="mt-6 inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-gray-800 bg-zinc-950 px-5 py-3">
            <span className="text-sm text-gray-400">
              Signed in as
            </span>
                        <span className="break-all text-sm font-semibold text-white">
              {user.email}
            </span>
                    </div>
                </div>

                {/* Profile editing form */}
                <ProfileForm
                    userId={user.id}
                    initialFirstName={profile?.first_name ?? ""}
                    initialLastName={profile?.last_name ?? ""}
                    initialAvatarUrl={profile?.avatar_url ?? null}
                />

            </div>
        </main>
    );
}
