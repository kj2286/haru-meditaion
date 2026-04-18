"use client";

import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { ease, softSpring } from "@/lib/motion";

export function BrainPurchaseSheet({
  open,
  onClose,
  onPurchase,
}: {
  open: boolean;
  onClose: () => void;
  onPurchase: () => void;
}) {
  const router = useRouter();
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: 0.3, ease }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-40 pointer-events-auto"
          />
          <motion.div
            key="sheet"
            initial={{ y: -600 }}
            animate={{ y: 0 }}
            exit={{ y: -600, transition: { duration: 0.4, ease } }}
            transition={{ ...softSpring, stiffness: 260, damping: 30 }}
            className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[375px] z-50 pointer-events-auto"
          >
            <div
              className="relative overflow-hidden rounded-b-[32px] pt-[56px] pb-[28px] px-[24px]"
              style={{
                background:
                  "linear-gradient(180deg, #272535 0%, #17151f 100%)",
                boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
              }}
            >
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 50%, transparent 100%)",
                }}
              />

              <motion.button
                onClick={onClose}
                whileTap={{ scale: 0.9 }}
                aria-label="닫기"
                className="absolute top-[54px] right-[20px] w-[28px] h-[28px] rounded-full bg-white/[0.08] hover:bg-white/[0.14] flex items-center justify-center transition-colors z-10"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                  <path
                    d="M2 2 L10 10 M10 2 L2 10"
                    stroke="white"
                    strokeOpacity="0.75"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </motion.button>

              <div className="flex items-center justify-center h-[160px] mb-[10px] relative">
                <motion.div
                  initial={{ opacity: 0.4 }}
                  animate={{ opacity: 0.6 }}
                  transition={{ duration: 1.2 }}
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 50%, rgba(166,150,242,0.35) 0%, rgba(166,150,242,0) 60%)",
                  }}
                />
                <video
                  src="/haru-link.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="relative z-10 w-[260px] h-[150px] object-contain pointer-events-none"
                  style={{ mixBlendMode: "screen" }}
                />
              </div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15, ease }}
                className="flex items-center justify-center gap-[6px] mb-[10px]"
              >
                <div
                  className="inline-flex items-center h-[22px] px-[10px] rounded-full"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(166,150,242,0.2) 0%, rgba(166,150,242,0.06) 100%)",
                    border: "1px solid rgba(166,150,242,0.35)",
                  }}
                >
                  <span className="text-[10px] font-bold text-[#c8bcff] tracking-[0.2px]">
                    HARU LINK · 1세대
                  </span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.22, ease }}
                className="text-center mb-[14px]"
              >
                <h2 className="text-white text-[20px] font-semibold leading-[26px] tracking-[-0.4px]">
                  뇌파로 나를 돌보는
                  <br />
                  가장 가벼운 습관
                </h2>
                <p className="text-white/55 text-[13px] leading-[19px] mt-[8px]">
                  밴드 하나로 실시간 뇌파·심박을 기록하고
                  <br />
                  명상과 수면을 깊이 있게 만들어요
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3, ease }}
                className="flex items-center justify-center gap-[18px] mb-[18px]"
              >
                <PriceLine label="정상가" value="289,000원" strikethrough />
                <div className="w-px h-[24px] bg-white/10" />
                <PriceLine label="런칭가" value="229,000원" highlight />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.36, ease }}
                className="flex gap-[8px]"
              >
                <motion.button
                  onClick={onClose}
                  whileTap={{ scale: 0.97 }}
                  className="flex-1 h-[48px] rounded-full font-semibold text-[14px] text-white/75 bg-white/[0.06] hover:bg-white/[0.1] transition-colors"
                >
                  나중에
                </motion.button>
                <motion.button
                  onClick={() => { onPurchase(); router.push("/purchase"); }}
                  whileTap={{ scale: 0.97 }}
                  className="flex-[1.4] h-[48px] rounded-full font-semibold text-[14px] text-black bg-white"
                >
                  구매하기
                </motion.button>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function PriceLine({
  label,
  value,
  strikethrough,
  highlight,
}: {
  label: string;
  value: string;
  strikethrough?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-[10px] text-white/40 tracking-[-0.1px]">{label}</span>
      <span
        className={`text-[15px] font-semibold tracking-[-0.2px] ${
          strikethrough ? "line-through text-white/35" : ""
        } ${highlight ? "text-white" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}
