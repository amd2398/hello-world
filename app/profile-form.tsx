
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";

type ProfileFormProps = {
    userId: string;
    initialFirstName?: string;
    initialLastName?: string;
    initialAvatarUrl?: string | null;
};

export default function ProfileForm({
                                        userId,
                                        initialFirstName = "",
                                        initialLastName = "",
                                        initialAvatarUrl = null,
                                    }: ProfileFormProps) {
    const [firstName, setFirstName] = useState(initialFirstName);
    const [lastName, setLastName] = useState(initialLastName);
    const [photo, setPhoto] = useState<File | null>(null);
    const [savedAvatarUrl, setSavedAvatarUrl] = useState(
        initialAvatarUrl
    );
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState<
        "success" | "error" | ""
    >("");

    const router = useRouter();

    useEffect(() => {
        if (!photo) {
            setPreviewUrl(null);
            return;
        }

        const url = URL.createObjectURL(photo);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [photo]);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (saving) return;

        setSaving(true);
        setMessage("");
        setMessageType("");

        try {
            const supabase = createBrowserClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
            );

            let avatarUrl: string | null = null;

            if (photo) {
                const fileExtension =
                    photo.name.split(".").pop()?.toLowerCase() || "png";

                const fileName =
                    `${userId}-${Date.now()}.${fileExtension}`;

                const { error: uploadError } = await supabase.storage
                    .from("avatars")
                    .upload(fileName, photo, {
                        contentType: photo.type,
                    });

                if (uploadError) {
                    throw new Error(uploadError.message);
                }

                const { data } = supabase.storage
                    .from("avatars")
                    .getPublicUrl(fileName);

                avatarUrl = data.publicUrl;
            }

            const updates: {
                first_name: string;
                last_name: string;
                avatar_url?: string;
            } = {
                first_name: firstName.trim(),
                last_name: lastName.trim(),
            };

            if (avatarUrl) {
                updates.avatar_url = avatarUrl;
            }

            const { data: updatedProfile, error } = await supabase
                .from("profiles")
                .update(updates)
                .eq("id", userId)
                .select("id")
                .single();

            if (error) {
                throw new Error(error.message);
            }

            if (!updatedProfile) {
                throw new Error("Profile could not be updated.");
            }

            if (avatarUrl) {
                setSavedAvatarUrl(avatarUrl);
                setPhoto(null);
            }

            setMessage("Profile saved successfully!");
            setMessageType("success");
            router.refresh();
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again."
            );
            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    const displayedImage = previewUrl || savedAvatarUrl;

    return (
        <form
            onSubmit={handleSubmit}
            className="mx-auto w-full max-w-2xl rounded-3xl border border-gray-800 bg-zinc-950 p-6 shadow-2xl sm:p-10"
        >
            <div className="mb-8">
                <h2 className="text-3xl font-extrabold tracking-tight text-white">
                    Edit your profile
                </h2>
                <p className="mt-2 text-base text-gray-400">
                    Personalize your MemeAI account.
                </p>
            </div>

            <div className="mb-9 flex flex-col items-center gap-4">
                <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-2 border-gray-700 bg-zinc-900">
                    {displayedImage ? (
                        <img
                            src={displayedImage}
                            alt="Profile picture preview"
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <span className="text-5xl font-bold text-gray-500">
              {firstName.trim().charAt(0).toUpperCase() || "?"}
            </span>
                    )}
                </div>

                <label
                    htmlFor="profile-photo"
                    className="cursor-pointer rounded-xl border border-gray-600 px-6 py-3 text-sm font-semibold text-white transition hover:border-white hover:bg-zinc-800"
                >
                    Choose Profile Photo
                </label>

                <input
                    id="profile-photo"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    disabled={saving}
                    onChange={(e) => {
                        setPhoto(e.target.files?.[0] ?? null);
                        setMessage("");
                        setMessageType("");
                    }}
                />

                {photo ? (
                    <p className="max-w-full break-all text-center text-sm text-gray-400">
                        Selected: {photo.name}
                    </p>
                ) : (
                    <p className="text-center text-sm text-gray-500">
                        Upload a photo to personalize your profile.
                    </p>
                )}
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="first-name"
                        className="mb-2 block text-sm font-semibold text-gray-300"
                    >
                        First Name
                    </label>
                    <input
                        id="first-name"
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => {
                            setFirstName(e.target.value);
                            setMessage("");
                            setMessageType("");
                        }}
                        placeholder="Enter your first name"
                        className="w-full rounded-xl border border-gray-700 bg-zinc-900 px-4 py-3 text-base text-white outline-none transition placeholder:text-gray-500 focus:border-white"
                    />
                </div>

                <div>
                    <label
                        htmlFor="last-name"
                        className="mb-2 block text-sm font-semibold text-gray-300"
                    >
                        Last Name
                    </label>
                    <input
                        id="last-name"
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => {
                            setLastName(e.target.value);
                            setMessage("");
                            setMessageType("");
                        }}
                        placeholder="Enter your last name"
                        className="w-full rounded-xl border border-gray-700 bg-zinc-900 px-4 py-3 text-base text-white outline-none transition placeholder:text-gray-500 focus:border-white"
                    />
                </div>
            </div>


            <button
                type="submit"
                disabled={saving}
                className="mt-8 flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-white px-6 py-4 text-base font-bold text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {saving && (
                    <svg
                        className="h-5 w-5 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                    >
                        <circle
                            cx="12"
                            cy="12"
                            r="9"
                            stroke="currentColor"
                            strokeWidth="3"
                            className="opacity-20"
                        />
                        <path
                            d="M12 3a9 9 0 0 1 9 9"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                        />
                    </svg>
                )}

                {saving ? "Saving your profile..." : "Save Profile"}
            </button>



            {message && (
                <div
                    role={messageType === "error" ? "alert" : "status"}
                    aria-live="polite"
                    className={`mt-5 rounded-xl border p-5 ${
                        messageType === "success"
                            ? "border-green-800 bg-green-950/40"
                            : "border-red-800 bg-red-950/40"
                    }`}
                >
                    <div className="flex items-start gap-3">
      <span
          className={`text-2xl ${
              messageType === "success"
                  ? "text-green-400"
                  : "text-red-400"
          }`}
          aria-hidden="true"
      >
        {messageType === "success" ? "✓" : "!"}
      </span>

                        <div>
                            <p
                                className={`font-bold ${
                                    messageType === "success"
                                        ? "text-green-300"
                                        : "text-red-300"
                                }`}
                            >
                                {messageType === "success"
                                    ? "Profile saved successfully!"
                                    : "Unable to save profile"}
                            </p>

                            <p className="mt-1 text-sm text-gray-300">
                                {messageType === "success"
                                    ? "Your profile changes have been saved."
                                    : message}
                            </p>
                        </div>
                    </div>
                </div>
            )}

        </form>
    );
}
