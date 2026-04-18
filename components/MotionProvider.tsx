"use client";

import { MotionConfig } from "motion/react";

/**
 * Wraps the app with motion configuration. We intentionally do NOT use
 * `AnimatePresence mode="wait"` keyed by pathname here — that pattern fights
 * Safari's back-forward cache and leaves pages stuck at `opacity: 0` (black
 * screen) on certain back-navigations. Each page handles its own entrance
 * animation via its own `motion` elements, which is plenty.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
