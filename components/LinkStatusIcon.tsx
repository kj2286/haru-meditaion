"use client";

import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useBrainConn } from "@/lib/brainState";

/**
 * Tiny, always-visible LINK status indicator pinned to the top-left of the
 * home screen. Surfaces just three states with no text:
 *   - connected     → green band glyph + steady glow
 *   - connecting    → amber glyph + pulsing dot
 *   - disconnected  → muted glyph with a slash
 *
 * Tapping the icon routes to the LINK report (when connected) or opens the
 * LINK purchase sheet (when disconnected). Connecting state is non-interactive.
 */
export function LinkStatusIcon() {
  const router = useRouter();
  const { state } = useBrainConn();

  // Only surface the status pill once the band is paired or in the act of
  // pairing. Until then the home banner / KAIST card take over the LINK
  // intro, so this icon would just be visual noise.
  if (state !== "connected" && state !== "connecting") return null;

  const key: "connected" | "connecting" =
    state === "connected" ? "connected" : "connecting";

  const stroke = key === "connected" ? "#34c759" : "#ffb547";
  const glow =
    key === "connected" ? "rgba(52,199,89,0.55)" : "rgba(255,181,71,0.5)";
  const ariaLabel = key === "connected" ? "LINK 연결됨" : "LINK 연결 중";

  const handleClick = () => {
    if (key === "connected") router.push("/my/link");
  };

  return (
    <motion.button
      onClick={handleClick}
      whileTap={key !== "connecting" ? { scale: 0.92 } : undefined}
      whileHover={key !== "connecting" ? { scale: 1.06 } : undefined}
      aria-label={ariaLabel}
      className="absolute left-[18px] top-[58px] z-30 w-[34px] h-[34px] rounded-full flex items-center justify-center"
      style={{
        background: "rgba(20,18,32,0.45)",
        border: `1px solid ${stroke}`,
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        boxShadow:
          key === "connected"
            ? `0 0 12px ${glow}`
            : "0 4px 10px rgba(0,0,0,0.3)",
        cursor: key === "connecting" ? "default" : "pointer",
      }}
    >
      {/* LINK band glyph */}
      <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden>
        <path
          d="M3 5 C3 3 5.5 2 9 2 C12.5 2 15 3 15 5"
          stroke={stroke}
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="3" cy="6" r="1.4" fill={stroke} />
        <circle cx="15" cy="6" r="1.4" fill={stroke} />
        <path
          d="M3 6 L3 9"
          stroke={stroke}
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M15 6 L15 9"
          stroke={stroke}
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>

      {/* status dot */}
      {key === "connecting" ? (
        <motion.span
          animate={{ opacity: [0.35, 1, 0.35], scale: [0.85, 1.05, 0.85] }}
          transition={{
            duration: 1.3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-[1px] -right-[1px] w-[8px] h-[8px] rounded-full"
          style={{ background: stroke, boxShadow: `0 0 6px ${glow}` }}
        />
      ) : (
        <span
          className="absolute -top-[1px] -right-[1px] w-[8px] h-[8px] rounded-full"
          style={{
            background: stroke,
            boxShadow: `0 0 6px ${glow}`,
          }}
        />
      )}
    </motion.button>
  );
}
