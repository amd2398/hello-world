
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import SignOutButton from "./sign-out-button";
import ThemeToggle from "./theme-toggle";
import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Meme Generator",
    description: "Generate and vote on AI-powered memes",
};

export default async function RootLayout({
                                             children,
                                         }: Readonly<{
    children: React.ReactNode;
}>) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
        <head>
            <script
                dangerouslySetInnerHTML={{
                    __html: `
                            try {
                                document.documentElement.dataset.theme =
                                    localStorage.getItem("theme") === "light"
                                        ? "light"
                                        : "dark";
                            } catch {
                                document.documentElement.dataset.theme = "dark";
                            }
                        `,
                }}
            />
        </head>

        <body className="min-h-screen bg-background text-foreground">
        <nav className="border-b border-gray-800 bg-background">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
                <Link
                    href="/"
                    className="cursor-pointer text-2xl font-black tracking-tight transition hover:opacity-70"
                >
                    MemeAI
                </Link>

                <div className="flex flex-wrap items-center gap-3">
                    {user && (
                        <>
                            <Link
                                href="/generate"
                                className="cursor-pointer rounded-xl px-5 py-3 text-base font-bold text-gray-300 transition hover:bg-gray-900 hover:text-white"
                            >
                                Generate
                            </Link>

                            <Link
                                href="/feed"
                                className="cursor-pointer rounded-xl px-5 py-3 text-base font-bold text-gray-300 transition hover:bg-gray-900 hover:text-white"
                            >
                                Feed
                            </Link>

                            <Link
                                href="/profile"
                                className="cursor-pointer rounded-xl border border-gray-700 px-5 py-3 text-base font-bold transition hover:border-gray-400 hover:bg-gray-900"
                            >
                                Profile
                            </Link>
                        </>
                    )}

                    <ThemeToggle />

                    {user && <SignOutButton />}
                </div>
            </div>
        </nav>

        {children}
        </body>
        </html>
    );
}
