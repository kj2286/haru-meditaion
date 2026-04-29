"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  BrainConnectSheet,
  type BrainPhase,
  type ChecksState,
} from "./BrainConnectSheet";
import { type BadgeState } from "./BrainStatusBadge";
import { BrainPurchaseSheet } from "./BrainPurchaseSheet";
import { BrainSoloSheet } from "./BrainSoloSheet";
import { BrainBluetoothPicker } from "./BrainBluetoothPicker";
import { setBrainConn, setBrainHr } from "@/lib/brainState";
import { ease, softSpring } from "@/lib/motion";

type DemoType = "first" | "reconnect" | "no-device" | "manual";

const INITIAL_CHECKS: ChecksState = {
  left: "pending",
  right: "pending",
  signal: "pending",
  heart: "pending",
};

export function BrainConnection() {
  const router = useRouter();
  const pathname = usePathname();
  // Demo menu only makes sense on the home screen; live status is shown
  // inline via <BrainHomeBanner /> there, and other pages surface their own
  // LINK affordances (e.g. /my/link).
  const isHome = pathname === "/";
  const [phase, setPhase] = useState<BrainPhase>("idle");
  const [checks, setChecks] = useState<ChecksState>(INITIAL_CHECKS);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [soloOpen, setSoloOpen] = useState(false);
  const [badgeState, setBadgeState] = useState<BadgeState | null>(null);
  const [heartRate, setHeartRate] = useState(72);
  const [menuOpen, setMenuOpen] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [demoType, setDemoType] = useState<DemoType | null>(null);
  const [bluetoothOpen, setBluetoothOpen] = useState(false);

  useEffect(() => {
    if (demoType === null) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const schedule = (ms: number, fn: () => void) =>
      timers.push(setTimeout(fn, ms));

    if (demoType === "first") {
      schedule(500, () => {
        setPhase("searching");
        setSheetOpen(true);
      });
      schedule(3600, () => setPhase("found"));
      schedule(4700, () => {
        setPhase("checking");
        setChecks((c) => ({ ...c, left: "checking" }));
      });
      schedule(5700, () =>
        setChecks((c) => ({ ...c, left: "done", right: "checking" })),
      );
      schedule(6600, () =>
        setChecks((c) => ({ ...c, right: "done", signal: "checking" })),
      );
      schedule(7500, () =>
        setChecks((c) => ({ ...c, signal: "done", heart: "checking" })),
      );
      schedule(8500, () => setChecks((c) => ({ ...c, heart: "done" })));
      schedule(9100, () => setPhase("connected"));
      schedule(10500, () => {
        setBadgeState("connected");
        setSheetOpen(false);
      });
    } else if (demoType === "reconnect") {
      schedule(2200, () => setBadgeState("connected"));
    } else if (demoType === "no-device") {
      schedule(250, () => setPurchaseOpen(true));
    } else if (demoType === "manual") {
      schedule(250, () => setBluetoothOpen(true));
    }

    return () => timers.forEach(clearTimeout);
  }, [runKey, demoType]);

  useEffect(() => {
    if (badgeState !== "connected") return;
    const id = setInterval(() => {
      setHeartRate((bpm) => {
        const drift = Math.random() * 2 - 1;
        return Math.round(Math.max(64, Math.min(82, bpm + drift)));
      });
    }, 1400);
    return () => clearInterval(id);
  }, [badgeState]);

  // Mirror LINK status into a tiny global store so inline UI like
  // <BrainHomeBanner /> can react without prop-drilling through layout.
  useEffect(() => {
    setBrainConn(badgeState);
  }, [badgeState]);
  useEffect(() => {
    setBrainHr(heartRate);
  }, [heartRate]);

  // External pages can request the purchase sheet (e.g. My page).
  useEffect(() => {
    const handler = () => setPurchaseOpen(true);
    window.addEventListener("haru:open-purchase", handler);
    return () => window.removeEventListener("haru:open-purchase", handler);
  }, []);

  // The LINK report page triggers a solo brain-wave session via this event.
  useEffect(() => {
    const handler = () => setSoloOpen(true);
    window.addEventListener("haru:open-solo", handler);
    return () => window.removeEventListener("haru:open-solo", handler);
  }, []);

  const startDemo = useCallback((type: DemoType) => {
    setMenuOpen(false);
    setChecks(INITIAL_CHECKS);
    setPhase("idle");
    setSheetOpen(false);
    setPurchaseOpen(false);
    setBluetoothOpen(false);
    setHeartRate(72);
    setBadgeState(type === "reconnect" ? "connecting" : null);
    setDemoType(type);
    setRunKey((k) => k + 1);
  }, []);

  const handlePurchaseClose = useCallback(() => {
    setPurchaseOpen(false);
    setBadgeState("disconnected");
  }, []);

  // After the user picks "Haru LINK" in the manual BT picker, replay the
  // exact same scenario as the auto-pair "first" demo so the band animation
  // and check sequence stay consistent across entry points.
  const handleManualPaired = useCallback(() => {
    setBluetoothOpen(false);
    setChecks(INITIAL_CHECKS);
    setPhase("idle");
    setSheetOpen(false);
    setBadgeState(null);
    setDemoType("first");
    setRunKey((k) => k + 1);
  }, []);

  return (
    <>
      <BrainSoloSheet
        open={soloOpen}
        onClose={() => setSoloOpen(false)}
        onSaved={() => router.push("/my/records")}
      />
      {isHome && (
        <DemoMenuButton
          active={menuOpen}
          onClick={() => setMenuOpen((m) => !m)}
          dimmed={sheetOpen || purchaseOpen}
        />
      )}
      <DemoMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onSelect={startDemo}
      />
      <BrainConnectSheet
        phase={phase}
        checks={checks}
        heartRate={heartRate}
        open={sheetOpen}
        onDismiss={() => {
          if (phase === "connected") setBadgeState("connected");
          setSheetOpen(false);
        }}
        onManualSearch={() => {
          setChecks(INITIAL_CHECKS);
          setPhase("searching");
        }}
      />
      <BrainPurchaseSheet
        open={purchaseOpen}
        onClose={handlePurchaseClose}
        onPurchase={handlePurchaseClose}
      />
      <BrainBluetoothPicker
        open={bluetoothOpen}
        onClose={() => {
          setBluetoothOpen(false);
          if (badgeState === null) setBadgeState("disconnected");
        }}
        onPairTarget={handleManualPaired}
      />
    </>
  );
}

function DemoMenuButton({
  active,
  onClick,
  dimmed,
}: {
  active: boolean;
  onClick: () => void;
  dimmed: boolean;
}) {
  return (
    <motion.button
      onClick={onClick}
      animate={{ opacity: dimmed ? 0.35 : 1 }}
      whileTap={{ scale: 0.92 }}
      whileHover={{ scale: 1.04 }}
      transition={softSpring}
      aria-label="데모 메뉴"
      className="absolute right-[54px] top-[60px] z-40 flex items-center gap-[5px] h-[26px] pl-[9px] pr-[8px] rounded-full pointer-events-auto"
      style={{
        background: active
          ? "linear-gradient(135deg, rgba(166,150,242,0.4) 0%, rgba(166,150,242,0.2) 100%)"
          : "linear-gradient(135deg, rgba(166,150,242,0.22) 0%, rgba(166,150,242,0.08) 100%)",
        border: "1px solid rgba(166,150,242,0.4)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
      }}
    >
      <span className="text-[10px] font-semibold text-[#c8bcff] tracking-[-0.1px]">
        Demo
      </span>
      <motion.svg
        animate={{ rotate: active ? 180 : 0 }}
        transition={{ duration: 0.25, ease }}
        width="10"
        height="10"
        viewBox="0 0 10 10"
        aria-hidden
      >
        <path
          d="M2 3.5 L5 6.5 L8 3.5"
          stroke="#c8bcff"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>
    </motion.button>
  );
}

function DemoMenu({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (type: DemoType) => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="menu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 z-30 pointer-events-auto"
          />
          <motion.div
            key="menu"
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.95 }}
            transition={{ duration: 0.22, ease }}
            className="absolute right-[20px] top-[96px] z-40 w-[208px] rounded-[16px] overflow-hidden pointer-events-auto"
            style={{
              background:
                "linear-gradient(180deg, rgba(40,37,52,0.96) 0%, rgba(26,23,38,0.96) 100%)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              boxShadow:
                "0 14px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",
              transformOrigin: "top right",
            }}
          >
            <div className="px-[14px] py-[10px] border-b border-white/[0.06]">
              <span className="text-[10px] font-semibold text-white/40 tracking-[0.4px]">
                DEMO
              </span>
            </div>
            <DemoMenuItem
              index="1"
              label="최초 연결"
              desc="처음 기기를 찾고 연결"
              onClick={() => onSelect("first")}
            />
            <div className="h-px bg-white/[0.05] mx-[10px]" />
            <DemoMenuItem
              index="2"
              label="이미 연결된 경우"
              desc="다음부터 자동으로 연결"
              onClick={() => onSelect("reconnect")}
            />
            <div className="h-px bg-white/[0.05] mx-[10px]" />
            <DemoMenuItem
              index="3"
              label="기기 없음"
              desc="구매 안내 모달 열기"
              onClick={() => onSelect("no-device")}
            />
            <div className="h-px bg-white/[0.05] mx-[10px]" />
            <DemoMenuItem
              index="4"
              label="수동 블루투스"
              desc="목록에서 직접 선택"
              onClick={() => onSelect("manual")}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function DemoMenuItem({
  index,
  label,
  desc,
  onClick,
}: {
  index: string;
  label: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className="w-full flex items-center gap-[10px] py-[10px] px-[12px] text-left hover:bg-white/[0.04] transition-colors"
    >
      <span
        className="flex items-center justify-center w-[20px] h-[20px] rounded-full text-[10px] font-bold text-[#c8bcff] flex-shrink-0"
        style={{
          background:
            "linear-gradient(135deg, rgba(166,150,242,0.22) 0%, rgba(166,150,242,0.06) 100%)",
          border: "1px solid rgba(166,150,242,0.35)",
        }}
      >
        {index}
      </span>
      <div className="flex-1 min-w-0">
        <div className="text-white text-[13px] font-semibold tracking-[-0.1px] leading-[16px]">
          {label}
        </div>
        <div className="text-white/45 text-[11px] leading-[14px] mt-[1px]">
          {desc}
        </div>
      </div>
    </motion.button>
  );
}
