
"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

export default function GeneratePage() {
    const [supabase] = useState(() =>
        createBrowserClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
        )
    );

    const [prompt, setPrompt] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState("");
    const [caption, setCaption] = useState("");
    const [loading, setLoading] = useState(false);
    const [takingLong, setTakingLong] = useState(false);

    const [status, setStatus] = useState<
        "idle" | "generating" | "saving" | "success" | "error"
    >("idle");

    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        if (!image) {
            setPreview("");
            return;
        }

        const url = URL.createObjectURL(image);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [image]);

    useEffect(() => {
        if (status !== "generating") {
            setTakingLong(false);
            return;
        }

        const timer = setTimeout(() => {
            setTakingLong(true);
        }, 15000);

        return () => clearTimeout(timer);
    }, [status]);

    function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        setImage(file);
        setCaption("");
        setStatus("idle");
        setErrorMessage("");
    }

    async function generateCaption() {
        if (loading) return;

        if (!image) {
            setErrorMessage("Please upload an image first.");
            setStatus("error");
            return;
        }

        if (!prompt.trim()) {
            setErrorMessage("Please enter some context for your meme.");
            setStatus("error");
            return;
        }

        setLoading(true);
        setCaption("");
        setErrorMessage("");
        setStatus("generating");

        try {
            // Check authentication
            const {
                data: { user },
                error: authError,
            } = await supabase.auth.getUser();

            if (authError) {
                throw new Error(authError.message);
            }

            if (!user) {
                throw new Error(
                    "You must be signed in to generate a meme."
                );
            }

            // 1. Generate caption using Gemini
            const formData = new FormData();
            formData.append("image", image);
            formData.append("prompt", prompt.trim());

            const response = await fetch("/api/generate-caption", {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Failed to generate caption. Please retry."
                );
            }

            if (
                typeof data.caption !== "string" ||
                !data.caption.trim()
            ) {
                throw new Error("Gemini returned an empty caption.");
            }

            const generatedCaption = data.caption.trim();

            setCaption(generatedCaption);
            setStatus("saving");

            // 2. Upload image to Supabase Storage
            const fileExtension =
                image.name.split(".").pop()?.toLowerCase() || "png";

            const fileName =
                `${user.id}/${crypto.randomUUID()}.${fileExtension}`;

            const { error: uploadError } = await supabase.storage
                .from("meme-images")
                .upload(fileName, image, {
                    contentType: image.type,
                });

            if (uploadError) {
                throw new Error(
                    `Image upload failed: ${uploadError.message}`
                );
            }

            // 3. Get public URL
            const { data: publicUrlData } = supabase.storage
                .from("meme-images")
                .getPublicUrl(fileName);

            const imageUrl = publicUrlData.publicUrl;

            // 4. Save meme to database
            const { error: insertError } = await supabase
                .from("memes")
                .insert({
                    user_id: user.id,
                    image_url: imageUrl,
                    prompt: prompt.trim(),
                    caption: generatedCaption,
                });

            if (insertError) {
                throw new Error(
                    `Could not save meme: ${insertError.message}`
                );
            }

            setStatus("success");
        } catch (error) {
            console.error("Error creating meme:", error);

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again."
            );

            setStatus("error");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen bg-black px-6 py-16 text-white">
            <div className="mx-auto max-w-3xl">
                <div className="mb-12 text-center">
                    <h1 className="text-5xl font-black tracking-tight sm:text-6xl">
                        Generate a Meme
                    </h1>

                    <p className="mt-4 text-xl text-gray-400">
                        Upload a photo, give the AI some context, and let it cook.
                    </p>
                </div>

                <div className="rounded-3xl border border-gray-700 p-6 shadow-xl sm:p-8">
                    {/* Image upload */}
                    <div className="mb-8">
                        <h2 className="mb-3 text-2xl font-bold">
                            1. Upload your image
                        </h2>

                        <label className={`flex min-h-40 items-center justify-center rounded-2xl border-2 border-dashed border-gray-600 p-8 text-center transition hover:border-gray-400 ${
                            loading
                                ? "cursor-not-allowed opacity-60"
                                : "cursor-pointer"
                        }`}>
                            <div>
                                <p className="break-all text-xl font-semibold">
                                    {image ? image.name : "Choose an image"}
                                </p>

                                <p className="mt-2 text-sm text-gray-400">
                                    {image
                                        ? "Click to choose a different image"
                                        : "Click here to upload a photo"}
                                </p>
                            </div>

                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                disabled={loading}
                                className="sr-only"
                            />
                        </label>
                    </div>

                    {/* Image preview */}
                    {preview && (
                        <div className="mb-8">
                            <img
                                src={preview}
                                alt="Selected meme image preview"
                                className="mx-auto max-h-[500px] max-w-full rounded-2xl object-contain"
                            />
                        </div>
                    )}

                    {/* Context */}
                    <div className="mb-8">
                        <h2 className="mb-3 text-2xl font-bold">
                            2. Give the AI some context
                        </h2>

                        <textarea
                            value={prompt}
                            onChange={(event) => {
                                setPrompt(event.target.value);

                                if (!loading) {
                                    setStatus("idle");
                                    setErrorMessage("");
                                    setCaption("");
                                }
                            }}
                            disabled={loading}
                            placeholder="e.g. Columbia student trying to survive midterms..."
                            className="w-full resize-none rounded-2xl border border-gray-600 bg-transparent p-5 text-xl text-white outline-none transition focus:border-gray-300 disabled:opacity-60"
                            rows={4}
                        />
                    </div>

                    {/* Generate button */}
                    <button
                        type="button"
                        onClick={generateCaption}
                        disabled={loading}
                        className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-white px-6 py-5 text-xl font-bold text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        {loading && (
                            <svg
                                className="h-6 w-6 animate-spin"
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

                        {status === "generating"
                            ? "Generating your caption..."
                            : status === "saving"
                                ? "Saving your meme..."
                                : "Generate Caption"}
                    </button>

                    {/* Loading feedback */}
                    {status === "generating" && (
                        <div
                            role="status"
                            aria-live="polite"
                            className="mt-5 rounded-2xl border border-gray-700 bg-zinc-950 p-5 text-center"
                        >
                            <p className="font-semibold text-white">
                                {takingLong
                                    ? "Still working on your caption..."
                                    : "Gemini is creating your caption!"}
                            </p>

                            <p className="mt-2 text-sm text-gray-400">
                                {takingLong
                                    ? "AI generation is taking longer than usual. Thanks for waiting!"
                                    : "This may take up to a minute. Please keep this page open."}
                            </p>
                        </div>
                    )}

                    {/* Saving feedback */}
                    {status === "saving" && (
                        <div
                            role="status"
                            aria-live="polite"
                            className="mt-5 rounded-2xl border border-gray-700 bg-zinc-950 p-5 text-center"
                        >
                            <p className="font-semibold">
                                Caption generated! Saving your meme...
                            </p>
                            <p className="mt-2 text-sm text-gray-400">
                                Uploading your image and adding it to the Feed.
                            </p>
                        </div>
                    )}

                    {/* Success feedback */}
                    {status === "success" && (
                        <div
                            role="status"
                            aria-live="polite"
                            className="mt-5 rounded-2xl border border-green-800 bg-green-950/40 p-5"
                        >
                            <p className="font-semibold text-green-300">
                                Meme generated and saved successfully!
                            </p>
                            <p className="mt-2 text-sm text-green-200/80">
                                Your meme is now available in the Feed.
                            </p>
                            <a
                                href="/feed"
                                className="mt-3 inline-block cursor-pointer font-semibold text-white underline underline-offset-4 hover:text-gray-300"
                            >
                                View Feed →
                            </a>
                        </div>
                    )}

                    {/* Error feedback */}
                    {status === "error" && (
                        <div
                            role="alert"
                            className="mt-5 rounded-2xl border border-red-800 bg-red-950/40 p-5"
                        >
                            <p className="font-semibold text-red-300">
                                Something went wrong
                            </p>
                            <p className="mt-2 break-words text-sm text-red-200">
                                {errorMessage}
                            </p>
                            <p className="mt-2 text-sm text-gray-400">
                                Your image and context are still here. You can try again.
                            </p>
                        </div>
                    )}

                    {/* Generated caption */}
                    {caption && (
                        <div className="mt-10 rounded-2xl border border-gray-700 p-6">
                            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-gray-400">
                                AI Caption
                            </p>

                            <p className="text-3xl font-bold leading-snug">
                                {caption}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
