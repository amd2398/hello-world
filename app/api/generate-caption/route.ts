import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!,
});

const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: Request) {
    try {
        const formData = await request.formData();

        const image = formData.get("image") as File | null;
        const prompt = formData.get("prompt") as string | null;

        if (!image || !prompt?.trim()) {
            return NextResponse.json(
                { error: "Image and prompt are required" },
                { status: 400 }
            );
        }

        const bytes = await image.arrayBuffer();
        const base64Image = Buffer.from(bytes).toString("base64");

        const requestData = {
            model: "gemini-3.5-flash-lite",
            contents: [
                {
                    role: "user",
                    parts: [
                        {
                            inlineData: {
                                mimeType: image.type,
                                data: base64Image,
                            },
                        },
                        {
                            text: `You are a funny meme caption writer.

Look carefully at the uploaded image and write ONE short, funny meme caption for it.

The user gave you this context:
"${prompt}"

The target audience is a chronically-online college student in New York City.

Make the caption relevant to BOTH the image and the user's context.
Keep it concise, specific, and meme-like.
Return ONLY the caption with no explanation or quotation marks.`,
                        },
                    ],
                },
            ],
        };

        let lastError: unknown;

        // Try up to 3 times if Gemini is temporarily overloaded
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                console.log(`Gemini attempt ${attempt}/3`);

                const response =
                    await ai.models.generateContent(requestData);

                const caption = response.text?.trim();

                if (!caption) {
                    throw new Error("Gemini returned an empty caption");
                }

                return NextResponse.json({ caption });
            } catch (error) {
                lastError = error;

                console.error(
                    `Gemini attempt ${attempt} failed:`,
                    error
                );

                if (attempt < 3) {
                    // Wait longer after each failed attempt:
                    // 2 seconds, then 4 seconds
                    await sleep(attempt * 2000);
                }
            }
        }

        console.error(
            "Gemini failed after all retry attempts:",
            lastError
        );

        return NextResponse.json(
            {
                error:
                    "Gemini is temporarily busy. Please try again in a moment.",
            },
            { status: 503 }
        );
    } catch (error) {
        console.error("Generate caption error:", error);

        return NextResponse.json(
            { error: "Failed to generate caption" },
            { status: 500 }
        );
    }
}