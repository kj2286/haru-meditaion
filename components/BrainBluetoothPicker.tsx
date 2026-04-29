"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ease } from "@/lib/motion";

type BluetoothDevice = {
  id: string;
  name: string;
  rssi: number; // signal in dBm (negative; closer to 0 = stronger)
  isTarget?: boolean;
};

const NEARBY_DEVICES: BluetoothDevice[] = [
  { id: "ap-1", name: "AirPods Pro", rssi: -52 },
  { id: "hl-1", name: "Haru LINK", rssi: -47, isTarget: true },
  { id: "gb-1", name: "Galaxy Buds Live", rssi: -68 },
  { id: "mi-1", name: "Mi Band 8", rssi: -71 },
  { id: "un-1", name: "Unknown Device", rssi: -84 },
];

/**
 * Old-school manual Bluetooth picker for the "수동 페어링" demo scenario.
 *
 * Mimics the iOS/Android system BT settings sheet: scans for ~1.6s, then
 * progressively reveals nearby devices. Tapping any device kicks off pairing,
 * but only "Haru LINK" advances the connection flow — other taps show a
 * brief failure toast so users see why auto-pairing exists.
 */
export function BrainBluetoothPicker({
  open,
  onClose,
  onPairTarget,
}: {
  open: boolean;
  onClose: () => void;
  onPairTarget: () => void;
}) {
  const [scanning, setScanning] = useState(true);
  const [revealed, setRevealed] = useState(0);
  const [pairingId, setPairingId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setScanning(true);
      setRevealed(0);
      setPairingId(null);
      setErrorId(null);
      return;
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    NEARBY_DEVICES.forEach((_, i) =>
      timers.push(
        setTimeout(() => setRevealed((r) => Math.max(r, i + 1)), 350 + i * 320),
      ),
    );
    timers.push(setTimeout(() => setScanning(false), 1900));
    return () => timers.forEach(clearTimeout);
  }, [open]);

  const handleTap = (d: BluetoothDevice) => {
    if (pairingId) return;
    setErrorId(null);
    setPairingId(d.id);
    if (d.isTarget) {
      setTimeout(() => {
        setPairingId(null);
        onPairTarget();
      }, 1200);
    } else {
      setTimeout(() => {
        setPairingId(null);
        setErrorId(d.id);
      }, 1500);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          key="bt-root"
          className="fixed inset-0 z-[60]"
          style={{ pointerEvents: "auto" }}
        >
          {/* Backdrop — full-screen tap-to-close */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0"
            style={{ background: "rgba(8,7,14,0.65)" }}
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.32, ease }}
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[375px] rounded-t-[24px] overflow-hidden"
            style={{
              background:
                "linear-gradient(180deg, rgba(34,30,48,0.99) 0%, rgba(20,18,32,0.99) 100%)",
              border: "1px solid rgba(255,255,255,0.06)",
              boxShadow: "0 -10px 40px rgba(0,0,0,0.55)",
            }}
          >
            {/* Grabber — tap to close */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="시트 닫기"
              className="w-full flex justify-center pt-[10px] pb-[6px] cursor-pointer"
              style={{ background: "transparent", border: 0 }}
            >
              <span
                className="block w-[44px] h-[5px] rounded-full"
                style={{
                  background: "rgba(255,255,255,0.22)",
                  pointerEvents: "none",
                }}
              />
            </button>

            {/* Header */}
            <div className="px-[20px] pt-[6px] pb-[12px] flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-[1.1px] uppercase text-white/45">
                  Bluetooth
                </p>
                <h2 className="text-[20px] font-semibold text-white tracking-[-0.4px] mt-[2px]">
                  주변 기기 찾기
                </h2>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                aria-label="닫기"
                className="w-[32px] h-[32px] rounded-full flex items-center justify-center cursor-pointer"
                style={{ background: "rgba(255,255,255,0.08)" }}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 11 11"
                  fill="none"
                  style={{ pointerEvents: "none" }}
                  aria-hidden
                >
                  <path
                    d="M2 2 L9 9 M9 2 L2 9"
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            {/* Scanning bar */}
            <div className="px-[20px] pb-[8px] flex items-center gap-[8px]">
              {scanning ? (
                <>
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1.2,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="block w-[14px] h-[14px] rounded-full"
                    style={{
                      border: "2px solid rgba(166,150,242,0.25)",
                      borderTopColor: "#a699fc",
                    }}
                  />
                  <span className="text-[12px] text-white/65">검색 중…</span>
                </>
              ) : (
                <>
                  <span
                    className="block w-[8px] h-[8px] rounded-full"
                    style={{
                      background: "#9effc8",
                      boxShadow: "0 0 6px rgba(158,255,200,0.6)",
                    }}
                  />
                  <span className="text-[12px] text-white/65">
                    {revealed}개의 기기 발견 · 직접 선택해 연결
                  </span>
                </>
              )}
            </div>

            {/* Device list */}
            <div className="px-[12px] pb-[20px] max-h-[58vh] overflow-y-auto">
              {NEARBY_DEVICES.slice(0, revealed).map((d) => {
                const pairing = pairingId === d.id;
                const failed = errorId === d.id;
                return (
                  <motion.button
                    key={d.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleTap(d)}
                    disabled={!!pairingId}
                    className="w-full flex items-center gap-[14px] px-[12px] py-[14px] rounded-[14px] text-left mt-[4px] transition-colors"
                    style={{
                      background: pairing
                        ? "rgba(166,150,242,0.10)"
                        : "transparent",
                      border: "1px solid rgba(255,255,255,0.04)",
                    }}
                  >
                    <BluetoothGlyph rssi={d.rssi} />
                    <div className="flex-1 min-w-0">
                      <div className="text-[14.5px] text-white font-semibold tracking-[-0.1px] truncate">
                        {d.name}
                      </div>
                      <div
                        className="text-[11px] mt-[2px]"
                        style={{
                          color: failed
                            ? "#ff8e99"
                            : pairing
                              ? "#c8bcff"
                              : "rgba(255,255,255,0.45)",
                        }}
                      >
                        {failed
                          ? "페어링 실패 · 다른 기기 선택"
                          : pairing
                            ? "페어링 중…"
                            : `${signalLabel(d.rssi)} · ${d.rssi} dBm`}
                      </div>
                    </div>
                    {pairing ? (
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        className="block w-[14px] h-[14px] rounded-full"
                        style={{
                          border: "2px solid rgba(166,150,242,0.25)",
                          borderTopColor: "#a699fc",
                        }}
                      />
                    ) : (
                      <ChevronRight muted={!!pairingId} />
                    )}
                  </motion.button>
                );
              })}

              {scanning && revealed < NEARBY_DEVICES.length && (
                <div className="flex flex-col gap-[6px] mt-[8px]">
                  {Array.from({
                    length: NEARBY_DEVICES.length - revealed,
                  }).map((_, i) => (
                    <SkeletonRow key={i} />
                  ))}
                </div>
              )}
            </div>

            <p className="px-[20px] pb-[18px] text-[10.5px] leading-[15px] text-white/35">
              자동으로 연결되지 않을 때만 사용하세요. 보통은 홈 화면에서 LINK
              밴드가 자동으로 잡힙니다.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function signalLabel(rssi: number) {
  if (rssi >= -55) return "신호 강함";
  if (rssi >= -70) return "신호 양호";
  if (rssi >= -80) return "신호 약함";
  return "신호 매우 약함";
}

function BluetoothGlyph({ rssi }: { rssi: number }) {
  const strong = rssi >= -60;
  return (
    <div
      className="w-[40px] h-[40px] rounded-[12px] flex items-center justify-center shrink-0"
      style={{
        background: strong ? "rgba(123,108,246,0.18)" : "rgba(255,255,255,0.05)",
      }}
    >
      <svg width="14" height="18" viewBox="0 0 14 18" fill="none" aria-hidden>
        <path
          d="M3 4 L11 13 L7 17 L7 1 L11 5 L3 14"
          stroke={strong ? "#c8bcff" : "rgba(255,255,255,0.55)"}
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function ChevronRight({ muted }: { muted: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M5 3 L9 7 L5 11"
        stroke={muted ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.45)"}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function SkeletonRow() {
  return (
    <div className="flex items-center gap-[14px] px-[12px] py-[12px]">
      <div
        className="w-[40px] h-[40px] rounded-[12px]"
        style={{ background: "rgba(255,255,255,0.04)" }}
      />
      <div className="flex-1">
        <div
          className="h-[12px] rounded-[3px] w-[60%]"
          style={{ background: "rgba(255,255,255,0.05)" }}
        />
        <div
          className="h-[10px] mt-[6px] rounded-[3px] w-[40%]"
          style={{ background: "rgba(255,255,255,0.035)" }}
        />
      </div>
    </div>
  );
}
