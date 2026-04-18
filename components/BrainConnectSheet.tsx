"use client";

import type { ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ease, softSpring } from "@/lib/motion";

export type BrainPhase =
  | "idle"
  | "searching"
  | "found"
  | "checking"
  | "connected";

export type CheckKey = "left" | "right" | "signal" | "heart";
export type CheckItemStatus = "pending" | "checking" | "done";
export type ChecksState = Record<CheckKey, CheckItemStatus>;

const getCopy = (phase: BrainPhase) => {
  switch (phase) {
    case "searching":
      return {
        title: "HARU LINK을 찾고 있어요",
        sub: "기기를 착용하면 곧 연결됩니다",
        button: "검색하는 중...",
      };
    case "found":
      return {
        title: "HARU LINK을 찾았어요",
        sub: "연결 상태를 확인할게요",
        button: "연결하는 중...",
      };
    case "checking":
      return {
        title: "연결 상태 확인 중",
        sub: "전극과 신호를 하나씩 점검하고 있어요",
        button: "확인하는 중...",
      };
    case "connected":
      return {
        title: "연결이 완료되었어요",
        sub: "편안한 명상 시간을 시작해 보세요",
        button: "완료",
      };
    default:
      return { title: "", sub: "", button: "" };
  }
};

export function BrainConnectSheet({
  open,
  phase,
  checks,
  heartRate,
  onDismiss,
  onManualSearch,
}: {
  open: boolean;
  phase: BrainPhase;
  checks: ChecksState;
  heartRate: number;
  onDismiss: () => void;
  onManualSearch: () => void;
}) {
  const copy = getCopy(phase);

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
            onClick={phase === "connected" ? onDismiss : undefined}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-40"
          />
          <motion.div
            key="sheet"
            initial={{ y: 640, opacity: 1, scale: 1, x: 0 }}
            animate={{ y: 0, opacity: 1, scale: 1, x: 0 }}
            exit={
              phase === "connected"
                ? {
                    y: -560,
                    x: -130,
                    scale: 0.05,
                    opacity: 0,
                    transition: { duration: 0.72, ease: [0.55, 0.05, 0.2, 1] },
                  }
                : { y: 640, transition: { duration: 0.35, ease } }
            }
            transition={{ ...softSpring, stiffness: 280, damping: 32 }}
            style={{ transformOrigin: "center" }}
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[375px] z-50"
          >
            <div
              className="relative overflow-hidden rounded-t-[32px] pt-[12px] pb-[32px] px-[24px]"
              style={{
                background:
                  "linear-gradient(180deg, #252330 0%, #14131c 100%)",
                boxShadow: "0 -24px 60px rgba(0,0,0,0.55)",
              }}
            >
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-px"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.14) 50%, transparent 100%)",
                }}
              />

              <div className="mx-auto w-[36px] h-[4px] rounded-full bg-white/15 mb-[12px]" />

              <div className="flex items-center justify-center h-[150px]">
                <HeadbandIllustration phase={phase} />
              </div>

              <div className="text-center mt-[12px] min-h-[54px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={phase + "-copy"}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.32, ease }}
                  >
                    <h2 className="text-white text-[21px] font-semibold leading-[26px] tracking-[-0.4px]">
                      {copy.title}
                    </h2>
                    <p className="text-white/55 text-[13px] leading-[18px] mt-[4px]">
                      {copy.sub}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-[16px] min-h-[170px]">
                <AnimatePresence mode="wait">
                  {phase === "searching" && (
                    <motion.div
                      key="searching-extras"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex flex-col items-center justify-center h-full gap-[20px] pt-[20px]"
                    >
                      <SearchingDots />
                      <motion.button
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.4, duration: 0.4, ease }}
                        onClick={onManualSearch}
                        whileTap={{ scale: 0.97 }}
                        className="text-white/45 hover:text-white/75 text-[12px] underline underline-offset-4 decoration-white/20 py-[4px] px-[8px] transition-colors"
                      >
                        직접 찾기
                      </motion.button>
                    </motion.div>
                  )}

                  {phase === "found" && (
                    <motion.div
                      key="found-extras"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex items-center justify-center h-full pt-[30px]"
                    >
                      <DeviceIdentifier />
                    </motion.div>
                  )}

                  {(phase === "checking" || phase === "connected") && (
                    <motion.div
                      key="checks"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35, ease }}
                      className="flex flex-col gap-[8px]"
                    >
                      <ChecksList checks={checks} heartRate={heartRate} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <motion.button
                onClick={phase === "connected" ? onDismiss : undefined}
                disabled={phase !== "connected"}
                animate={{
                  backgroundColor:
                    phase === "connected"
                      ? "#ffffff"
                      : "rgba(255,255,255,0.08)",
                  color:
                    phase === "connected"
                      ? "#0a0a0f"
                      : "rgba(255,255,255,0.55)",
                }}
                transition={{ duration: 0.3, ease }}
                whileTap={phase === "connected" ? { scale: 0.975 } : undefined}
                className="mt-[16px] w-full h-[52px] rounded-full font-semibold text-[15px] tracking-[-0.2px]"
              >
                {copy.button}
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function SearchingDots() {
  return (
    <div className="flex items-center gap-[6px]">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.18,
            ease: "easeInOut",
          }}
          className="w-[6px] h-[6px] rounded-full bg-[#a696f2]"
        />
      ))}
    </div>
  );
}

function DeviceIdentifier() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={softSpring}
      className="flex items-center gap-[10px] bg-white/[0.06] rounded-full pl-[14px] pr-[16px] h-[36px]"
    >
      <motion.span
        animate={{ scale: [1, 1.25, 1], opacity: [1, 0.6, 1] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        className="w-[8px] h-[8px] rounded-full bg-[#a696f2]"
        style={{ boxShadow: "0 0 8px #a696f2" }}
      />
      <span className="text-white/85 text-[13px] font-medium tracking-[-0.1px]">
        HARU LINK · A8:42:F1
      </span>
    </motion.div>
  );
}

function ChecksList({
  checks,
  heartRate,
}: {
  checks: ChecksState;
  heartRate: number;
}) {
  const items: {
    key: CheckKey;
    icon: ReactNode;
    label: string;
    doneLabel: string;
  }[] = [
    {
      key: "left",
      icon: <ElectrodeIcon letter="L" />,
      label: "왼쪽 전극",
      doneLabel: "연결됨",
    },
    {
      key: "right",
      icon: <ElectrodeIcon letter="R" />,
      label: "오른쪽 전극",
      doneLabel: "연결됨",
    },
    {
      key: "signal",
      icon: <SignalIcon />,
      label: "신호 품질",
      doneLabel: "우수",
    },
    {
      key: "heart",
      icon: <HeartIcon />,
      label: "실시간 맥박수",
      doneLabel: `${heartRate} BPM`,
    },
  ];

  return (
    <AnimatePresence initial={false}>
      {items.map((item) => {
        const status = checks[item.key];
        if (status === "pending") return null;
        return (
          <CheckRow
            key={item.key}
            icon={item.icon}
            label={item.label}
            status={status}
            value={status === "done" ? item.doneLabel : undefined}
          />
        );
      })}
    </AnimatePresence>
  );
}

function CheckRow({
  icon,
  label,
  status,
  value,
}: {
  icon: ReactNode;
  label: string;
  status: CheckItemStatus;
  value?: string;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -12, height: 0 }}
      animate={{ opacity: 1, x: 0, height: 44 }}
      exit={{ opacity: 0 }}
      transition={{ ...softSpring, stiffness: 320, damping: 30 }}
      className="flex items-center gap-[12px] rounded-[14px] pl-[10px] pr-[14px] overflow-hidden"
      style={{
        background:
          status === "done"
            ? "linear-gradient(90deg, rgba(52,199,89,0.08) 0%, rgba(255,255,255,0.04) 100%)"
            : "rgba(255,255,255,0.04)",
      }}
    >
      <div className="w-[28px] h-[28px] rounded-full bg-white/[0.06] flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <span className="flex-1 text-white/80 text-[13px] font-medium">
        {label}
      </span>
      <AnimatePresence mode="wait">
        {status === "done" && value && (
          <motion.span
            key="val"
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: 0.15 }}
            className="text-[#34c759] text-[12px] font-semibold tracking-[-0.1px]"
          >
            {value}
          </motion.span>
        )}
      </AnimatePresence>
      <StatusDot status={status} />
    </motion.div>
  );
}

function StatusDot({ status }: { status: CheckItemStatus }) {
  if (status === "done") {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={softSpring}
        className="w-[22px] h-[22px] rounded-full flex items-center justify-center flex-shrink-0"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, #a8f5c0 0%, #34c759 70%)",
          boxShadow: "0 0 8px rgba(52,199,89,0.5)",
        }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12">
          <path
            d="M2.5 6 L5 8.5 L9.5 3.5"
            stroke="white"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>
    );
  }

  return (
    <div className="relative w-[22px] h-[22px] flex-shrink-0">
      <div className="absolute inset-0 rounded-full border border-white/15" />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 0deg, rgba(166,150,242,0) 0deg, rgba(166,150,242,0.9) 320deg, rgba(166,150,242,1) 360deg)",
          mask: "radial-gradient(circle, transparent 7.5px, black 8.5px)",
          WebkitMask: "radial-gradient(circle, transparent 7.5px, black 8.5px)",
        }}
      />
    </div>
  );
}

function ElectrodeIcon({ letter }: { letter: string }) {
  return (
    <div
      className="w-[18px] h-[18px] rounded-full flex items-center justify-center"
      style={{
        background: "radial-gradient(circle at 30% 30%, #f6e6c1 0%, #c8a97a 100%)",
      }}
    >
      <span className="text-[9px] font-bold text-[#5a4420]">{letter}</span>
    </div>
  );
}

function SignalIcon() {
  return (
    <svg width="16" height="14" viewBox="0 0 16 14">
      <rect x="1" y="10" width="2.5" height="3" rx="0.6" fill="#a696f2" />
      <rect x="5" y="7" width="2.5" height="6" rx="0.6" fill="#a696f2" />
      <rect x="9" y="4" width="2.5" height="9" rx="0.6" fill="#a696f2" />
      <rect
        x="13"
        y="1"
        width="2.5"
        height="12"
        rx="0.6"
        fill="#a696f2"
        opacity="0.5"
      />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="16" height="14" viewBox="0 0 16 14">
      <path
        d="M8 12.5 C 8 12.5 1.5 9 1.5 4.8 C 1.5 2.8 3.1 1.2 5 1.2 C 6.3 1.2 7.4 2 8 2.9 C 8.6 2 9.7 1.2 11 1.2 C 12.9 1.2 14.5 2.8 14.5 4.8 C 14.5 9 8 12.5 8 12.5 Z"
        fill="#ff7a8a"
      />
    </svg>
  );
}

function HeadbandIllustration({ phase }: { phase: BrainPhase }) {
  const searching = phase === "searching";
  const connected = phase === "connected";

  return (
    <div className="relative w-[260px] h-[150px] flex items-center justify-center">
      <motion.div
        animate={{
          opacity: connected ? 0.85 : 0.45,
          background: connected
            ? "radial-gradient(circle, rgba(52,199,89,0.5) 0%, rgba(52,199,89,0) 65%)"
            : "radial-gradient(circle, rgba(166,150,242,0.45) 0%, rgba(166,150,242,0) 65%)",
        }}
        transition={{ duration: 0.6, ease }}
        className="absolute inset-[-24px] rounded-full"
      />

      {searching &&
        [0, 1, 2].map((i) => (
          <motion.div
            key={i}
            initial={{ scale: 0.45, opacity: 0.55 }}
            animate={{ scale: 1.85, opacity: 0 }}
            transition={{
              duration: 2.4,
              repeat: Infinity,
              delay: i * 0.8,
              ease: "easeOut",
            }}
            className="absolute w-[140px] h-[140px] rounded-full border"
            style={{ borderColor: "rgba(166,150,242,0.5)" }}
          />
        ))}

      <video
        src="/haru-link.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="relative z-10 w-[260px] h-[140px] object-contain pointer-events-none"
        style={{ mixBlendMode: "screen" }}
      />

      <AnimatePresence>
        {connected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease }}
            className="absolute inset-0 z-10 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(52,199,89,0.22) 0%, rgba(52,199,89,0) 65%)",
              mixBlendMode: "screen",
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {connected && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0 }}
            transition={{ ...softSpring, delay: 0.15 }}
            className="absolute top-[10px] right-[28px] w-[34px] h-[34px] rounded-full flex items-center justify-center z-20"
            style={{
              background:
                "radial-gradient(circle at 30% 30%, #c8ffd8 0%, #34c759 65%)",
              boxShadow:
                "0 0 20px rgba(52,199,89,0.6), inset 0 2px 4px rgba(255,255,255,0.3)",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path
                d="M4.5 9.5 L7.5 12.5 L13.5 5.5"
                stroke="white"
                strokeWidth="2.4"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
