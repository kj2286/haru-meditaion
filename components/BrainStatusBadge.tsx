"use client";

import { motion, AnimatePresence } from "motion/react";
import { ease, softSpring } from "@/lib/motion";

export type BadgeState = "connecting" | "connected" | "disconnected";

const WIDTH: Record<BadgeState, number> = {
  connecting: 335,
  connected: 122,
  disconnected: 118,
};

const HEIGHT: Record<BadgeState, number> = {
  connecting: 38,
  connected: 26,
  disconnected: 26,
};

export function BrainStatusBadge({
  state,
  heartRate,
  onDisconnectedClick,
  onConnectedClick,
}: {
  state: BadgeState | null;
  heartRate?: number;
  onDisconnectedClick?: () => void;
  onConnectedClick?: () => void;
}) {
  const visible = state != null;
  const activeState: BadgeState = state ?? "connected";
  const disconnectedClickable =
    state === "disconnected" && !!onDisconnectedClick;
  const connectedClickable = state === "connected" && !!onConnectedClick;
  const clickable = disconnectedClickable || connectedClickable;
  const handleClick = disconnectedClickable
    ? onDisconnectedClick
    : connectedClickable
      ? onConnectedClick
      : undefined;
  const ariaLabel = disconnectedClickable
    ? "LINK 구매하기"
    : connectedClickable
      ? "뇌파 세션 시작"
      : undefined;

  return (
    <motion.div
      initial={false}
      animate={{
        opacity: visible ? 1 : 0,
        scale: visible ? 1 : 0.75,
        x: visible ? 0 : -6,
        pointerEvents: visible ? "auto" : "none",
      }}
      whileTap={clickable ? { scale: 0.94 } : undefined}
      whileHover={clickable ? { scale: 1.02 } : undefined}
      onClick={handleClick}
      role={clickable ? "button" : undefined}
      aria-label={ariaLabel}
      transition={{
        opacity: { duration: 0.35, ease },
        scale: { ...softSpring },
        x: { ...softSpring },
      }}
      className="absolute left-[20px] top-[54px] z-30 flex items-center overflow-hidden rounded-full"
      style={{
        width: WIDTH[activeState],
        height: HEIGHT[activeState],
        background: bgFor(activeState),
        border: borderFor(activeState),
        boxShadow: shadowFor(activeState),
        backdropFilter:
          activeState === "connecting" ? "none" : "blur(10px)",
        WebkitBackdropFilter:
          activeState === "connecting" ? "none" : "blur(10px)",
        cursor: clickable ? "pointer" : "default",
        transition:
          "width 720ms cubic-bezier(0.22,1,0.36,1), height 560ms cubic-bezier(0.22,1,0.36,1) 50ms, background 640ms cubic-bezier(0.22,1,0.36,1) 120ms, border-color 640ms cubic-bezier(0.22,1,0.36,1) 120ms, box-shadow 640ms cubic-bezier(0.22,1,0.36,1) 120ms",
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeState}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease }}
          className="flex items-center justify-center w-full"
          style={{
            paddingLeft: activeState === "connecting" ? 16 : 12,
            paddingRight: activeState === "connecting" ? 16 : 12,
          }}
        >
          {activeState === "connecting" && (
            <>
              <span className="text-[13px] font-medium text-[#0a0a0f] tracking-[-0.2px] whitespace-nowrap">
                LINK 연결 중 입니다
              </span>
              <AnimatedEllipsis />
            </>
          )}
          {activeState === "connected" && (
            <>
              <span className="text-[10px] font-semibold text-[#34c759] tracking-[-0.1px] whitespace-nowrap">
                LINK 연결됨
              </span>
              {typeof heartRate === "number" && (
                <motion.span
                  key={heartRate}
                  initial={{ opacity: 0.4 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="text-[10px] font-medium text-white/60 tracking-[-0.1px] ml-[5px] whitespace-nowrap"
                >
                  · {heartRate}
                </motion.span>
              )}
            </>
          )}
          {activeState === "disconnected" && (
            <>
              <span className="text-[10px] font-semibold text-[#ff9f47] tracking-[-0.1px] whitespace-nowrap">
                LINK 구매하기
              </span>
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                className="ml-[4px]"
                aria-hidden
              >
                <path
                  d="M3.5 2 L6.5 5 L3.5 8"
                  stroke="#ff9f47"
                  strokeWidth="1.4"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {activeState === "connecting" && visible && (
        <motion.div
          initial={{ x: "-40%" }}
          animate={{ x: "140%" }}
          transition={{
            duration: 1.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute top-0 left-0 h-full w-[40%]"
          style={{
            background:
              "linear-gradient(90deg, rgba(166,150,242,0) 0%, rgba(166,150,242,0.25) 50%, rgba(166,150,242,0) 100%)",
            mixBlendMode: "multiply",
          }}
        />
      )}
    </motion.div>
  );
}

function bgFor(state: BadgeState) {
  switch (state) {
    case "connecting":
      return "linear-gradient(180deg, #ffffff 0%, #f3f1f7 100%)";
    case "connected":
      return "linear-gradient(135deg, rgba(52,199,89,0.22) 0%, rgba(52,199,89,0.08) 100%)";
    case "disconnected":
      return "linear-gradient(135deg, rgba(255,159,71,0.2) 0%, rgba(255,159,71,0.06) 100%)";
  }
}

function borderFor(state: BadgeState) {
  switch (state) {
    case "connecting":
      return "1px solid rgba(255,255,255,0.1)";
    case "connected":
      return "1px solid rgba(52,199,89,0.45)";
    case "disconnected":
      return "1px solid rgba(255,159,71,0.45)";
  }
}

function shadowFor(state: BadgeState) {
  switch (state) {
    case "connecting":
      return "0 8px 28px rgba(10,10,16,0.45), 0 2px 6px rgba(10,10,16,0.25), inset 0 1px 0 rgba(255,255,255,0.6)";
    case "connected":
    case "disconnected":
      return "none";
  }
}

function AnimatedEllipsis() {
  return (
    <span className="inline-flex items-end ml-[2px] mb-[2px]">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.25, 1, 0.25] }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.18,
            ease: "easeInOut",
          }}
          className="text-[13px] font-medium text-[#0a0a0f] leading-none"
        >
          .
        </motion.span>
      ))}
    </span>
  );
}
