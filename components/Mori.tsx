"use client";

/** Mori — a small round keeper-of-the-atlas spirit, drawn as inline SVG. */

const PALETTES = {
  ember: { body: "#E8B04B", belly: "#F6DCA8", blush: "#DE8A5A", dark: "#4A3B28", glow: "#F2C879" },
  moss: { body: "#8FA86B", belly: "#DCE6C6", blush: "#C98B65", dark: "#3C4430", glow: "#C6D5A2" },
  dusk: { body: "#8B7BA8", belly: "#DED5EA", blush: "#C77E88", dark: "#3A3247", glow: "#C4B6DC" },
} as const;

export type MoriPalette = keyof typeof PALETTES;
export type MoriMood = "calm" | "happy" | "thinking" | "sorry";

export function MoriFace({
  size = 56,
  mood = "calm",
  palette = "ember",
  float = false,
  className = "",
}: {
  size?: number;
  mood?: MoriMood;
  palette?: MoriPalette;
  float?: boolean;
  className?: string;
}) {
  const c = PALETTES[palette];
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`${float ? "animate-float" : ""} ${className}`}
      aria-hidden="true"
    >
      {/* soft glow */}
      <circle cx="50" cy="54" r="42" fill={c.glow} opacity="0.35" />
      {/* antennae */}
      <path d="M38 18 Q34 8 26 7" stroke={c.dark} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M62 18 Q66 8 74 7" stroke={c.dark} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="25" cy="6.5" r="3.4" fill={c.body} stroke={c.dark} strokeWidth="1.5" />
      <circle cx="75" cy="6.5" r="3.4" fill={c.body} stroke={c.dark} strokeWidth="1.5" />
      {/* body */}
      <ellipse cx="50" cy="56" rx="34" ry="32" fill={c.body} stroke={c.dark} strokeWidth="2.5" />
      <ellipse cx="50" cy="66" rx="20" ry="16" fill={c.belly} />
      {/* tiny feet */}
      <ellipse cx="38" cy="88" rx="6" ry="3.4" fill={c.body} stroke={c.dark} strokeWidth="2" />
      <ellipse cx="62" cy="88" rx="6" ry="3.4" fill={c.body} stroke={c.dark} strokeWidth="2" />
      {/* face */}
      {mood === "happy" ? (
        <>
          <path d="M34 50 q4 -6 8 0" stroke={c.dark} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M58 50 q4 -6 8 0" stroke={c.dark} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M44 61 q6 6 12 0" stroke={c.dark} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </>
      ) : mood === "thinking" ? (
        <>
          <circle cx="38" cy="49" r="3.4" fill={c.dark} />
          <circle cx="62" cy="49" r="3.4" fill={c.dark} />
          <path d="M46 62 h9" stroke={c.dark} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="78" cy="30" r="3" fill={c.dark} opacity="0.5" />
          <circle cx="85" cy="22" r="2.2" fill={c.dark} opacity="0.35" />
        </>
      ) : mood === "sorry" ? (
        <>
          <path d="M34 47 q4 4 8 2" stroke={c.dark} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M66 47 q-4 4 -8 2" stroke={c.dark} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M45 63 q5 -4 10 0" stroke={c.dark} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="38" cy="49" r="3.4" fill={c.dark} />
          <circle cx="62" cy="49" r="3.4" fill={c.dark} />
          <path d="M45 61 q5 4 10 0" stroke={c.dark} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </>
      )}
      {/* blush */}
      <ellipse cx="31" cy="57" rx="4.5" ry="2.6" fill={c.blush} opacity="0.55" />
      <ellipse cx="69" cy="57" rx="4.5" ry="2.6" fill={c.blush} opacity="0.55" />
    </svg>
  );
}

/** Small spot illustrations for the objects in Mori's room. */
export function RoomObject({ kind, size = 44 }: { kind: "lantern" | "atlas" | "kettle" | "plant" | "thread" | "eraser"; size?: number }) {
  const ink = "#4A3B28";
  switch (kind) {
    case "lantern":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path d="M24 4 v4" stroke={ink} strokeWidth="2" strokeLinecap="round" />
          <rect x="14" y="8" width="20" height="6" rx="2" fill="#C05F3C" stroke={ink} strokeWidth="1.8" />
          <path d="M15 14 h18 l3 18 a6 6 0 0 1 -6 6 h-12 a6 6 0 0 1 -6 -6 z" fill="#F6DCA8" stroke={ink} strokeWidth="1.8" />
          <circle cx="24" cy="27" r="5.5" fill="#E8B04B" />
          <circle cx="24" cy="27" r="9" fill="#E8B04B" opacity="0.3" />
        </svg>
      );
    case "atlas":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path d="M9 10 q15 -6 15 0 v28 q0 -6 -15 0 z" fill="#DCE6C6" stroke={ink} strokeWidth="1.8" />
          <path d="M39 10 q-15 -6 -15 0 v28 q0 -6 15 0 z" fill="#DEE8F0" stroke={ink} strokeWidth="1.8" />
          <path d="M14 18 q5 -2 8 -1 M14 24 q5 -2 8 -1 M27 17 q4 -1 7 0 M27 23 q4 -1 7 0" stroke={ink} strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case "kettle":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path d="M16 14 q8 -8 16 0" stroke={ink} strokeWidth="2" fill="none" />
          <path d="M12 18 h24 l-3 18 a5 5 0 0 1 -5 4 h-8 a5 5 0 0 1 -5 -4 z" fill="#C9A7C4" stroke={ink} strokeWidth="1.8" />
          <path d="M12 20 q-7 1 -6 8 q1 5 6 4" fill="none" stroke={ink} strokeWidth="1.8" />
          <path d="M22 8 q1 -3 3 -4 M27 9 q1 -2 3 -3" stroke={ink} strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
        </svg>
      );
    case "plant":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <path d="M24 30 q-1 -12 -10 -16 q10 0 12 10 q2 -12 12 -13 q-8 8 -12 19" fill="#8FA86B" stroke={ink} strokeWidth="1.6" />
          <path d="M16 32 h16 l-2 10 h-12 z" fill="#C05F3C" stroke={ink} strokeWidth="1.8" />
        </svg>
      );
    case "thread":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <circle cx="20" cy="24" r="10" fill="#D98A8A" stroke={ink} strokeWidth="1.8" />
          <circle cx="20" cy="24" r="6" fill="#F2DBD6" />
          <path d="M29 28 q10 4 14 -4" stroke="#A84B3F" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "eraser":
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
          <rect x="8" y="22" width="22" height="12" rx="3" transform="rotate(-12 19 28)" fill="#DEE8F0" stroke={ink} strokeWidth="1.8" />
          <rect x="24" y="17" width="10" height="12" rx="3" transform="rotate(-12 29 23)" fill="#C05F3C" stroke={ink} strokeWidth="1.8" />
          <path d="M8 38 q4 -2 8 0 M18 40 q3 -1 6 0" stroke={ink} strokeWidth="1.4" strokeLinecap="round" opacity="0.4" />
        </svg>
      );
  }
}
