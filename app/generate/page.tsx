"use client";

import { ChangeEvent, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

export default function GeneratePage() {
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    const [prompt, setPrompt] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState("");
    const [caption, setCaption] = useState("");
    const [loading, setLoading] = useState(false);

    function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        setImage(file);
        setPreview(URL.createObjectURL(file));
        setCaption("");
    }

    async function generateCaption() {
        if (!image) {
            alert("Please upload an image.");
            return;
        }

        if (!prompt.trim()) {
            alert("Please enter some context.");
            return;
        }

        setLoading(true);
        setCaption("");

        try {
            // Make sure the user is logged in
            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (!user) {
                alert("You must be logged in to generate a meme.");
                return;
            }

            // 1. Send image + prompt to Gemini
            const formData = new FormData();

            formData.append("image", image);
            formData.append("prompt", prompt);

            const response = await fetch("/api/generate-caption", {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to generate caption");
            }

            const generatedCaption = data.caption;

            setCaption(generatedCaption);

            // 2. Upload the image to Supabase Storage
            const fileExtension = image.name.split(".").pop();
            const fileName = `${user.id}/${crypto.randomUUID()}.${fileExtension}`;

            const { error: uploadError } = await supabase.storage
                .from("meme-images")
                .upload(fileName, image);

            if (uploadError) {
                throw uploadError;
            }

            // 3. Get the public URL for the uploaded image
            const { data: publicUrlData } = supabase.storage
                .from("meme-images")
                .getPublicUrl(fileName);

            const imageUrl = publicUrlData.publicUrl;

            // 4. Save the generation in the memes table
            const { error: insertError } = await supabase
                .from("memes")
                .insert({
                    user_id: user.id,
                    image_url: imageUrl,
                    prompt: prompt,
                    caption: generatedCaption,
                });

            if (insertError) {
                throw insertError;
            }

            console.log("Meme saved successfully!");
        } catch (error) {
            console.error("Error creating meme:", error);
            alert("Something went wrong creating the meme.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen px-6 py-16">
            <div className="mx-auto max-w-3xl">
                <div className="mb-12 text-center">
                    <h1 className="text-6xl font-black tracking-tight">
                        Generate a Meme
                    </h1>

                    <p className="mt-4 text-xl text-gray-400">
                        Upload a photo, give the AI some context, and let it cook.
                    </p>
                </div>

                <div className="rounded-3xl border border-gray-700 p-8 shadow-xl">
                    <div className="mb-8">
                        <h2 className="mb-3 text-2xl font-bold">
                            1. Upload your image
                        </h2>

                        <label className="flex min-h-40 cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-gray-600 p-8 text-center transition hover:border-gray-400">
                            <div>
                                <p className="text-xl font-semibold">
                                    {image ? image.name : "Choose an image"}
                                </p>

                                {!image && (
                                    <p className="mt-2 text-gray-400">
                                        Click here to upload a photo
                                    </p>
                                )}
                            </div>

                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="hidden"
                            />
                        </label>
                    </div>

                    {preview && (
                        <div className="mb-8">
                            <img
                                src={preview}
                                alt="Meme preview"
                                className="mx-auto max-h-[500px] rounded-2xl object-contain"
                            />
                        </div>
                    )}

                    <div className="mb-8">
                        <h2 className="mb-3 text-2xl font-bold">
                            2. Give the AI some context
                        </h2>

                        <textarea
                            value={prompt}
                            onChange={(event) => setPrompt(event.target.value)}
                            placeholder="e.g. Columbia student trying to survive midterms..."
                            className="w-full resize-none rounded-2xl border border-gray-600 bg-transparent p-5 text-xl outline-none focus:border-gray-300"
                            rows={4}
                        />
                    </div>

                    <button
                        onClick={generateCaption}
                        disabled={loading}
                        className="w-full rounded-2xl bg-white px-6 py-5 text-xl font-bold text-black transition hover:opacity-90 disabled:opacity-50"
                    >
                        {loading ? "Generating..." : "Generate Caption"}
                    </button>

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