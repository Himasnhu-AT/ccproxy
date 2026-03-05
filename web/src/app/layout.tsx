import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CCProxy — Use Claude Code with Any AI Provider",
  description:
    "A high-performance proxy that lets Claude Code work seamlessly with OpenAI, Google Gemini, and Ollama. No LiteLLM dependency — just a fast, native translation layer.",
  keywords: [
    "Claude Code",
    "proxy",
    "OpenAI",
    "Gemini",
    "Ollama",
    "AI",
    "LLM",
    "TypeScript",
  ],
  openGraph: {
    title: "CCProxy — Use Claude Code with Any AI Provider",
    description:
      "A lightweight proxy that translates Anthropic API requests to OpenAI-compatible format, enabling Claude Code to work with any provider.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} antialiased`}>{children}</body>
    </html>
  );
}
