import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { MemoryProvider } from "@/lib/store";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "Mori — My Atlas",
  description:
    "A transparent AI-companion memory system: see everything Mori believes about you, inspect its evidence, and correct it.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&family=Karla:ital,wght@0,400..800;1,400..700&family=Caveat:wght@500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <MemoryProvider>
          <Nav />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-line py-6 text-center text-xs text-ink-faint">
            <p>
              Mori is a fictional AI character in a design demo. Its memories here are
              sample data — every one of them is yours to inspect, correct, or delete.
            </p>
          </footer>
        </MemoryProvider>
        <Script src="/skarmy-inspector.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
