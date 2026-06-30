import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "./providers";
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
  title: {
    default: "Pokedex Inteligente",
    template: "%s | Pokedex Inteligente",
  },
  description:
    "Pokedex moderna com inteligencia artificial para responder duvidas sobre cada Pokemon.",
  applicationName: "Pokedex Inteligente",
  authors: [{ name: "Carlos Andrade" }],
  keywords: ["pokedex", "pokemon", "ai", "llm", "nextjs"],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    title: "Pokedex Inteligente",
    description: "Pokedex moderna com IA para responder duvidas sobre cada Pokemon.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
