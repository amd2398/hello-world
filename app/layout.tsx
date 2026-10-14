
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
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

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
            style={{ colorScheme: "dark" }}
        >
        <body className="min-h-screen !bg-black !text-white">
        <nav className="border-b border-gray-800 !bg-black">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
                <Link
                    href="/"
                    className="cursor-pointer text-2xl font-black tracking-tight !text-white transition hover:opacity-70"
                >
                    MemeAI
                </Link>

                <div className="flex items-center gap-3">
                    <Link
                        href="/generate"
                        className="cursor-pointer rounded-xl px-5 py-3 text-base font-bold !text-gray-300 transition hover:bg-gray-900 hover:!text-white"
                    >
                        Generate
                    </Link>

                    <Link
                        href="/feed"
                        className="cursor-pointer rounded-xl px-5 py-3 text-base font-bold !text-gray-300 transition hover:bg-gray-900 hover:!text-white"
                    >
                        Feed
                    </Link>

                    <Link
                        href="/profile"
                        className="cursor-pointer rounded-xl border border-gray-700 px-5 py-3 text-base font-bold !text-white transition hover:border-gray-400 hover:bg-gray-900"
                    >
                        Profile
                    </Link>
                </div>
            </div>
        </nav>

        <main>{children}</main>
        </body>
        </html>
    );
}
