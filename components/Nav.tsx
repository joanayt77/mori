"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoriFace } from "./Mori";
import { useMemoryStore } from "@/lib/store";

const TABS = [
  { href: "/atlas", label: "My Atlas" },
  { href: "/ask", label: "Ask Mori" },
  { href: "/about", label: "About Mori" },
  { href: "/teach", label: "Teach Mori" },
  { href: "/privacy", label: "Memory & Privacy" },
];

export function Nav() {
  const pathname = usePathname();
  const { state } = useMemoryStore();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 sm:gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <MoriFace size={38} palette={state.prefs.appearance} mood="calm" />
          <span className="font-display text-lg font-semibold tracking-tight text-ink">
            Mori <span className="text-ink-faint font-normal">·</span>{" "}
            <span className="text-terra">My Atlas</span>
          </span>
        </Link>
        <nav className="scrollbar-thin ml-auto flex items-center gap-1 overflow-x-auto">
          {TABS.map((t) => {
            const active = pathname === t.href || pathname.startsWith(t.href + "/");
            return (
              <Link
                key={t.href}
                href={t.href}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                  active
                    ? "bg-ink text-paper"
                    : "text-ink-soft hover:bg-paper-deep hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>
      </div>
      {state.memoryPaused && (
        <div className="border-t border-amber/40 bg-amber-soft px-4 py-1.5 text-center text-xs font-semibold text-ink-soft">
          ⏸ Memory is paused — Mori is not forming new long-term memories.{" "}
          <Link href="/privacy" className="underline hover:text-terra">Resume in Memory &amp; Privacy</Link>
        </div>
      )}
      {state.forgetThisConversation && (
        <div className="border-t border-sky/30 bg-sky-soft px-4 py-1.5 text-center text-xs font-semibold text-ink-soft">
          🕊 This conversation is off the record — nothing from it will be remembered.{" "}
          <Link href="/privacy" className="underline hover:text-terra">Change in Memory &amp; Privacy</Link>
        </div>
      )}
    </header>
  );
}
