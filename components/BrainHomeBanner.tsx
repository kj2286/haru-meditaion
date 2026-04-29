"use client";

import { motion, AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useBrainConn } from "@/lib/brainState";
import { ease, softSpring } from "@/lib/motion";

/**
 * Inline LINK status + action banner. When the band first connects the banner
 * blooms into a tall card with an introduction line, then settles into a
 * compact pill button that triggers the solo measurement sheet.
 */
export function BrainHomeBanner() {
  const router = useRouter();
  const { state } = useBrainConn();
  const [view, setView] = useState<"expanded" | "compact">("expanded");

  // Whenever LINK becomes connected, briefly expand to introduce the action,
  // then settle into the compact button so it's not visually heavy.
  useEffect(() => {
    if (state !== "connected") return;
    setView("expanded");
    const t = setTimeout(() => setView("compact"), 2400);
    return () => clearTimeout(t);
  }, [state]);

  // Pre-pair / disconnected: the LINK intro lives in the KAIST card slot
  // below the hero, so this banner stays silent.
  if (state !== "connected" && state !== "connecting") return null;

  return (
    <div className="relative z-20 px-[20px] mt-[10px] min-h-[58px]">
      <AnimatePresence mode="wait" initial={false}>
        {state === "connected" ? (
          <motion.button
            key="connected"
            layout
            initial={{ opacity: 0, y: -6 }}
            animate={{
              opacity: 1,
              y: 0,
              height: view === "expanded" ? 116 : 56,
              borderRadius: view === "expanded" ? 28 : 28,
            }}
            exit={{ opacity: 0, y: -6 }}
            whileTap={{ scale: 0.985 }}
            transition={{ ...softSpring, stiffness: 240, damping: 28 }}
            onClick={() => {
              setView("compact");
              window.dispatchEvent(new Event("haru:open-solo"));
            }}
            className="relative w-full flex items-center justify-center overflow-hidden"
            style={{
              background:
                "linear-gradient(135deg, rgba(166,150,242,0.34) 0%, rgba(110,89,207,0.18) 50%, rgba(124,226,142,0.18) 100%)",
              backdropFilter: "blur(18px) saturate(150%)",
              WebkitBackdropFilter: "blur(18px) saturate(150%)",
              boxShadow:
                "0 10px 32px rgba(110,89,207,0.32), 0 1px 0 rgba(255,255,255,0.1) inset, 0 -10px 28px rgba(124,226,142,0.08) inset",
            }}
          >
            <AmbientPulse active={view === "expanded"} />
            <AnimatePresence mode="wait" initial={false}>
              {view === "expanded" ? (
                <motion.div
                  key="expanded-content"
                  initial={{ opacity: 0, scale: 0.92, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -4 }}
                  transition={{ duration: 0.4, ease }}
                  className="relative z-[1] flex flex-col items-center text-center px-[18px]"
                >
                  <motion.span
                    aria-hidden
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.05, ease }}
                    className="mb-[8px]"
                  >
                    <BannerWaveGlyph />
                  </motion.span>
                  <p className="text-[13.5px] font-semibold text-white leading-[18px] tracking-[-0.2px]">
                    링크밴드를 통해 셀프로 명상을 할 수 있어요
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="compact-content"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.32, ease }}
                  className="relative z-[1] flex items-center gap-[10px]"
                >
                  <SoloGlyph />
                  <span className="text-[14px] font-semibold text-white tracking-[-0.2px]">
                    링크밴드 셀프 측정
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        ) : state === "connecting" ? (
          <motion.div
            key="connecting"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease }}
            className="flex items-center justify-center gap-[10px] h-[56px] rounded-[28px]"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(243,241,247,0.9) 100%)",
              boxShadow:
                "0 10px 28px rgba(10,10,16,0.4), 0 1px 0 rgba(255,255,255,0.7) inset",
            }}
          >
            <span className="text-[13.5px] font-semibold text-[#0a0a0f] tracking-[-0.15px]">
              LINK 연결 중 입니다
            </span>
            <Ellipsis />
          </motion.div>
        ) : state === "disconnected" ? (
          <motion.button
            key="disc"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            whileTap={{ scale: 0.985 }}
            transition={{ duration: 0.3, ease }}
            onClick={() =>
              window.dispatchEvent(new Event("haru:open-purchase"))
            }
            className="w-full flex items-center justify-center gap-[8px] h-[56px] rounded-[28px]"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,159,71,0.32) 0%, rgba(255,159,71,0.08) 100%)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              boxShadow: "0 8px 24px rgba(255,159,71,0.18)",
            }}
          >
            <span className="text-[13.5px] font-semibold text-[#ffd5a8] tracking-[-0.15px]">
              LINK 밴드로 뇌파 측정 시작하기
            </span>
          </motion.button>
        ) : (
          <motion.button
            key="idle"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 0.85, y: 0 }}
            whileHover={{ opacity: 1 }}
            whileTap={{ scale: 0.985 }}
            transition={{ duration: 0.3, ease }}
            onClick={() => router.push("/my/link/howto")}
            className="w-full flex items-center justify-center gap-[8px] h-[56px] rounded-[28px]"
            style={{
              background:
                "linear-gradient(135deg, rgba(166,150,242,0.18) 0%, rgba(166,150,242,0.04) 100%)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
            }}
          >
            <span className="text-[13.5px] font-medium text-white/80 tracking-[-0.15px]">
              LINK 밴드 알아보기
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

function AmbientPulse({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ zIndex: 0 }}
    >
      {[0, 1].map((i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={
            active
              ? { opacity: [0, 0.45, 0], scale: [0.6, 1.4, 1.8] }
              : { opacity: 0 }
          }
          transition={{
            duration: 2.4,
            delay: i * 0.9,
            repeat: active ? Infinity : 0,
            ease: "easeOut",
          }}
          className="absolute left-1/2 top-1/2 w-[140px] h-[140px] rounded-full -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              "radial-gradient(circle, rgba(220,210,255,0.5) 0%, rgba(220,210,255,0) 60%)",
          }}
        />
      ))}
    </span>
  );
}

function BannerWaveGlyph() {
  return (
    <span
      className="w-[34px] h-[26px] rounded-[12px] flex items-center justify-center"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 100%)",
        boxShadow: "0 4px 12px rgba(110,89,207,0.32)",
      }}
    >
      <svg width="20" height="14" viewBox="0 0 22 14" fill="none" aria-hidden>
        <path
          d="M1 7 C 4 1, 7 13, 11 7 C 15 1, 18 13, 21 7"
          stroke="#ffffff"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function SoloGlyph() {
  return (
    <span
      aria-hidden
      className="w-[28px] h-[28px] rounded-full flex items-center justify-center"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 100%)",
      }}
    >
      <svg width="14" height="12" viewBox="0 0 18 14" fill="none" aria-hidden>
        <path
          d="M1 7 L4 7 L5.5 3.5 L7.5 11 L9.5 6 L11.5 8 L17 8"
          stroke="#ffffff"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function Ellipsis() {
  return (
    <span className="inline-flex items-end gap-[2px] mb-[2px]">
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
          className="text-[13px] font-bold text-[#0a0a0f] leading-none"
        >
          .
        </motion.span>
      ))}
    </span>
  );
}
