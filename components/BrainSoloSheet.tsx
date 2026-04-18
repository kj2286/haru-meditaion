"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ease, softSpring, staggerContainer, fadeSlideUp } from "@/lib/motion";
import { saveRecord, moodFromMetrics } from "@/lib/records";

type Phase = "idle" | "playing" | "paused" | "ended";

/**
 * Standalone LINK brain-wave session.
 *
 * Opens from the connected status badge. User can start → pause/resume → end
 * a session without any meditation playing. On end, a save form appears; the
 * resulting record is stored as a "solo" type and visible in /my/records.
 */
export function BrainSoloSheet({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [heartRate, setHeartRate] = useState(72);
  const [comfort, setComfort] = useState(68);
  const [equanimity, setEquanimity] = useState(71);
  const [clarity, setClarity] = useState(64);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");

  const startedAtRef = useRef<number>(0);
  const pausedAtRef = useRef<number>(0);
  const sumsRef = useRef({ c: 0, e: 0, cl: 0, n: 0 });

  // Reset whenever the sheet reopens from closed.
  useEffect(() => {
    if (!open) return;
    setPhase("idle");
    setElapsedMs(0);
    setHeartRate(72);
    setComfort(68);
    setEquanimity(71);
    setClarity(64);
    setTitle("");
    setNote("");
    sumsRef.current = { c: 0, e: 0, cl: 0, n: 0 };
  }, [open]);

  // Metric ticker (only while playing).
  useEffect(() => {
    if (phase !== "playing") return;
    const tick = (v: number, min: number, max: number, spread: number) =>
      Math.round(
        Math.max(
          min,
          Math.min(max, v + (Math.random() * spread * 2 - spread)),
        ),
      );
    const id = setInterval(() => {
      setHeartRate((v) => tick(v, 60, 88, 1.5));
      setComfort((v) => {
        const nv = tick(v, 48, 96, 2.5);
        sumsRef.current.c += nv;
        return nv;
      });
      setEquanimity((v) => {
        const nv = tick(v, 45, 94, 2.5);
        sumsRef.current.e += nv;
        return nv;
      });
      setClarity((v) => {
        const nv = tick(v, 42, 92, 2.5);
        sumsRef.current.cl += nv;
        sumsRef.current.n += 1;
        return nv;
      });
    }, 1100);
    return () => clearInterval(id);
  }, [phase]);

  // Elapsed timer (excludes paused intervals).
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => {
      setElapsedMs(Date.now() - startedAtRef.current);
    }, 250);
    return () => clearInterval(id);
  }, [phase]);

  const handleStart = () => {
    startedAtRef.current = Date.now();
    setPhase("playing");
  };

  const handlePause = () => {
    pausedAtRef.current = Date.now();
    setPhase("paused");
  };

  const handleResume = () => {
    // shift startedAt so elapsed excludes the pause gap
    const gap = Date.now() - pausedAtRef.current;
    startedAtRef.current += gap;
    setPhase("playing");
  };

  const handleEnd = () => {
    // Freeze elapsed at end time
    if (phase === "playing") {
      setElapsedMs(Date.now() - startedAtRef.current);
    }
    setPhase("ended");
  };

  const actualMinutes = Math.round(elapsedMs / 60000);
  const durationMinutes = actualMinutes < 5 ? 15 + Math.floor(Math.random() * 6) : actualMinutes;
  const avgComfort =
    sumsRef.current.n > 0
      ? Math.round(sumsRef.current.c / sumsRef.current.n)
      : comfort;
  const avgEquanimity =
    sumsRef.current.n > 0
      ? Math.round(sumsRef.current.e / sumsRef.current.n)
      : equanimity;
  const avgClarity =
    sumsRef.current.n > 0
      ? Math.round(sumsRef.current.cl / sumsRef.current.n)
      : clarity;
  const overall = Math.round((avgComfort + avgEquanimity + avgClarity) / 3);

  const handleSave = () => {
    saveRecord({
      type: "solo",
      date: new Date("2026-04-18").toISOString().slice(0, 10),
      title: title.trim() || "셀프 뇌파 세션",
      duration: `${durationMinutes}분`,
      overall,
      comfort: avgComfort,
      equanimity: avgEquanimity,
      clarity: avgClarity,
      mood: moodFromMetrics(avgComfort, avgEquanimity, avgClarity),
      note: note.trim() || undefined,
    });
    onSaved?.();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="solo-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease }}
            className="fixed inset-0 z-[60]"
            style={{
              background:
                "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(110,89,207,0.55) 0%, rgba(10,6,22,0.92) 60%), rgba(4,3,10,0.96)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
            }}
            onClick={phase === "idle" ? onClose : undefined}
          />

          <motion.div
            key="solo-sheet"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ ...softSpring, stiffness: 240, damping: 30 }}
            className="fixed inset-0 z-[61] flex justify-center"
          >
            <div className="relative w-full max-w-[375px] h-full flex flex-col">
              {/* Top bar */}
              <div className="flex items-center justify-between pt-[60px] px-[20px]">
                <button
                  onClick={onClose}
                  aria-label="닫기"
                  className="w-[32px] h-[32px] rounded-full flex items-center justify-center"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                    <path
                      d="M2 2 L10 10 M10 2 L2 10"
                      stroke="rgba(255,255,255,0.75)"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
                <div className="flex items-center gap-[6px] h-[24px] pl-[9px] pr-[10px] rounded-full"
                  style={{
                    background: "rgba(52,199,89,0.18)",
                    border: "1px solid rgba(52,199,89,0.4)",
                  }}
                >
                  <span
                    className="w-[6px] h-[6px] rounded-full bg-[#34c759]"
                    style={{ boxShadow: "0 0 6px rgba(52,199,89,0.7)" }}
                  />
                  <span className="text-[11px] font-semibold text-[#8affb4] tracking-[-0.1px]">
                    LINK 연결됨
                  </span>
                </div>
                <span className="w-[32px]" aria-hidden />
              </div>

              {/* Title */}
              <div className="px-[20px] mt-[18px]">
                <p className="text-[11px] text-white/45 tracking-[0.5px] uppercase font-medium">
                  Solo Session
                </p>
                <h2 className="mt-[4px] text-[26px] font-semibold text-white leading-[32px] tracking-[-0.5px]">
                  지금 내 뇌파 상태
                </h2>
                <p className="mt-[4px] text-[13px] text-white/55 leading-[18px]">
                  명상 없이 바로 LINK 밴드로 측정해요.
                </p>
              </div>

              {/* Body */}
              {phase !== "ended" ? (
                <ActiveBody
                  phase={phase}
                  elapsedMs={elapsedMs}
                  heartRate={heartRate}
                  comfort={comfort}
                  equanimity={equanimity}
                  clarity={clarity}
                  onStart={handleStart}
                  onPause={handlePause}
                  onResume={handleResume}
                  onEnd={handleEnd}
                />
              ) : (
                <EndedBody
                  durationMinutes={durationMinutes}
                  overall={overall}
                  comfort={avgComfort}
                  equanimity={avgEquanimity}
                  clarity={avgClarity}
                  title={title}
                  note={note}
                  onTitleChange={setTitle}
                  onNoteChange={setNote}
                  onSave={handleSave}
                  onDiscard={onClose}
                />
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function formatElapsed(ms: number) {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function ActiveBody({
  phase,
  elapsedMs,
  heartRate,
  comfort,
  equanimity,
  clarity,
  onStart,
  onPause,
  onResume,
  onEnd,
}: {
  phase: Phase;
  elapsedMs: number;
  heartRate: number;
  comfort: number;
  equanimity: number;
  clarity: number;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onEnd: () => void;
}) {
  return (
    <motion.div
      variants={staggerContainer(0.06)}
      initial="hidden"
      animate="show"
      className="flex-1 flex flex-col px-[20px] pb-[36px]"
    >
      {/* Heart rate */}
      <motion.div
        variants={fadeSlideUp}
        className="mt-[36px] flex flex-col items-center"
      >
        <svg width="22" height="20" viewBox="0 0 26 24" fill="none" aria-hidden>
          <path
            d="M13 21.5S2 14.6 2 8A5 5 0 0113 5a5 5 0 0111 3c0 6.6-11 13.5-11 13.5z"
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="1.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="flex items-end gap-[6px] mt-[8px]">
          <span className="text-[64px] font-semibold text-white leading-none tracking-[-2px] tabular-nums">
            {heartRate}
          </span>
          <span className="text-[13px] text-white/45 mb-[10px] font-medium">
            BPM
          </span>
        </div>
        <span className="mt-[6px] text-[12px] text-white/55 tabular-nums">
          {phase === "idle" ? "00:00 · 대기 중" : formatElapsed(elapsedMs)}
        </span>
      </motion.div>

      <motion.div variants={fadeSlideUp} className="mt-[26px]">
        <BrainWaveMini heartRate={heartRate} live={phase === "playing"} />
      </motion.div>

      <motion.div
        variants={fadeSlideUp}
        className="mt-[24px] flex rounded-[16px] overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,250,240,0.09) 0%, rgba(255,246,232,0.03) 100%)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <MetricCell label="편안함" value={comfort} color="#7ce28e" />
        <div className="w-px self-stretch bg-white/[0.06] my-[10px]" />
        <MetricCell label="평정심" value={equanimity} color="#c8bcff" />
        <div className="w-px self-stretch bg-white/[0.06] my-[10px]" />
        <MetricCell label="명료함" value={clarity} color="#7cd8ff" />
      </motion.div>

      <div className="flex-1" />

      {/* Controls */}
      <motion.div variants={fadeSlideUp} className="mt-[18px]">
        {phase === "idle" && (
          <button
            onClick={onStart}
            className="w-full h-[54px] rounded-[18px] flex items-center justify-center gap-[8px] text-[15px] font-semibold text-[#0b0718]"
            style={{
              background:
                "linear-gradient(135deg, #d6c8ff 0%, #a696f2 100%)",
              boxShadow: "0 6px 18px rgba(108,72,186,0.4)",
            }}
          >
            <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden>
              <path d="M3 2 L11 6.5 L3 11 Z" fill="#0b0718" />
            </svg>
            세션 시작
          </button>
        )}

        {phase !== "idle" && (
          <div className="flex items-center gap-[10px]">
            <button
              onClick={onEnd}
              className="flex-1 h-[54px] rounded-[18px] text-[14px] font-semibold text-white/90"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              종료
            </button>
            {phase === "playing" ? (
              <button
                onClick={onPause}
                className="flex-[1.3] h-[54px] rounded-[18px] flex items-center justify-center gap-[8px] text-[15px] font-semibold text-[#0b0718]"
                style={{
                  background:
                    "linear-gradient(135deg, #e4dcff 0%, #c0b2ff 100%)",
                  boxShadow: "0 4px 14px rgba(108,72,186,0.3)",
                }}
              >
                <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden>
                  <rect x="1" y="1" width="2.5" height="10" rx="1" fill="#0b0718" />
                  <rect x="6.5" y="1" width="2.5" height="10" rx="1" fill="#0b0718" />
                </svg>
                일시정지
              </button>
            ) : (
              <button
                onClick={onResume}
                className="flex-[1.3] h-[54px] rounded-[18px] flex items-center justify-center gap-[8px] text-[15px] font-semibold text-[#0b0718]"
                style={{
                  background:
                    "linear-gradient(135deg, #d6c8ff 0%, #a696f2 100%)",
                  boxShadow: "0 4px 14px rgba(108,72,186,0.3)",
                }}
              >
                <svg width="11" height="12" viewBox="0 0 13 13" aria-hidden>
                  <path d="M3 2 L11 6.5 L3 11 Z" fill="#0b0718" />
                </svg>
                이어서
              </button>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function EndedBody({
  durationMinutes,
  overall,
  comfort,
  equanimity,
  clarity,
  title,
  note,
  onTitleChange,
  onNoteChange,
  onSave,
  onDiscard,
}: {
  durationMinutes: number;
  overall: number;
  comfort: number;
  equanimity: number;
  clarity: number;
  title: string;
  note: string;
  onTitleChange: (v: string) => void;
  onNoteChange: (v: string) => void;
  onSave: () => void;
  onDiscard: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease }}
      className="flex-1 flex flex-col px-[20px] pb-[36px] overflow-y-auto"
    >
      <div
        className="mt-[24px] rounded-[20px] p-[18px]"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,250,240,0.08) 0%, rgba(255,246,232,0.02) 100%)",
          border: "1px solid rgba(255,255,255,0.07)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] font-medium text-white/50 tracking-[0.4px] uppercase">
            세션 요약
          </span>
          <span className="text-[12px] text-white/55">
            {durationMinutes}분 측정
          </span>
        </div>
        <div className="mt-[6px] flex items-baseline gap-[4px]">
          <span className="text-[36px] font-bold text-white tabular-nums leading-none tracking-[-1px]">
            {overall}
          </span>
          <span className="text-[14px] text-white/50">점</span>
        </div>
        <div className="mt-[16px] flex items-stretch">
          <SummaryMetric label="편안함" value={comfort} color="#7ce28e" />
          <div className="w-px self-stretch bg-white/[0.06] my-[4px]" />
          <SummaryMetric label="평정심" value={equanimity} color="#c8bcff" />
          <div className="w-px self-stretch bg-white/[0.06] my-[4px]" />
          <SummaryMetric label="명료함" value={clarity} color="#7cd8ff" />
        </div>
      </div>

      <div className="mt-[20px]">
        <label className="block text-[12px] font-medium text-white/55 mb-[6px] tracking-[-0.1px]">
          제목
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="예: 퇴근 후 셀프 세션"
          maxLength={40}
          className="w-full h-[46px] rounded-[14px] px-[14px] text-[14px] text-white placeholder:text-white/30 tracking-[-0.1px]"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        />
      </div>

      <div className="mt-[14px]">
        <label className="block text-[12px] font-medium text-white/55 mb-[6px] tracking-[-0.1px]">
          메모 (선택)
        </label>
        <textarea
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          rows={3}
          maxLength={200}
          placeholder="지금 기분이나 상황을 간단히 적어두세요"
          className="w-full rounded-[14px] px-[14px] py-[12px] text-[13px] text-white placeholder:text-white/30 tracking-[-0.1px] leading-[18px] resize-none"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        />
      </div>

      <div className="flex-1" />

      <div className="mt-[20px] flex gap-[10px]">
        <button
          onClick={onDiscard}
          className="flex-1 h-[54px] rounded-[18px] text-[14px] font-semibold text-white/80"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          저장 안 함
        </button>
        <button
          onClick={onSave}
          className="flex-[1.4] h-[54px] rounded-[18px] text-[15px] font-semibold text-[#0b0718]"
          style={{
            background: "linear-gradient(135deg, #d6c8ff 0%, #a696f2 100%)",
            boxShadow: "0 6px 18px rgba(108,72,186,0.4)",
          }}
        >
          기록 저장
        </button>
      </div>
    </motion.div>
  );
}

function MetricCell({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex-1 flex flex-col justify-between px-[12px] py-[12px] h-[76px]">
      <div className="flex items-center justify-between">
        <span className="text-[10.5px] text-white/70 tracking-[-0.1px] font-medium">
          {label}
        </span>
        <span
          className="w-[6px] h-[6px] rounded-full"
          style={{ background: color, boxShadow: `0 0 6px ${color}80` }}
        />
      </div>
      <span
        className="text-[22px] font-semibold tabular-nums leading-none tracking-[-0.6px]"
        style={{ color }}
      >
        {value}
      </span>
    </div>
  );
}

function SummaryMetric({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex-1 flex flex-col items-center py-[4px]">
      <span className="text-[11px] text-white/55 tracking-[-0.1px]">
        {label}
      </span>
      <span
        className="mt-[6px] text-[22px] font-bold tabular-nums leading-none tracking-[-0.6px]"
        style={{ color }}
      >
        {value}
      </span>
    </div>
  );
}

function BrainWaveMini({
  heartRate,
  live,
}: {
  heartRate: number;
  live: boolean;
}) {
  const POINTS = 70;
  const INTERVAL = 55;
  const [, force] = useState(0);
  const bufferRef = useRef<number[]>(Array(POINTS).fill(0));
  const tickRef = useRef(0);

  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => {
      tickRef.current += 1;
      const t = tickRef.current;
      const base =
        Math.sin(t * 0.18) * 0.35 +
        Math.sin(t * 0.42 + 1.2) * 0.22 +
        Math.sin(t * 0.73 + 2.5) * 0.14 +
        (Math.random() - 0.5) * 0.1;
      const beatTicks = Math.max(
        8,
        Math.round(60000 / heartRate / INTERVAL),
      );
      const phase = t % beatTicks;
      let pulse = 0;
      if (phase < 4) pulse = -1.4 * Math.sin((phase / 4) * Math.PI);
      else if (phase < 6) pulse = 0.35 * Math.sin(((phase - 4) / 2) * Math.PI);
      bufferRef.current = [...bufferRef.current.slice(1), base + pulse];
      force((v) => v + 1);
    }, INTERVAL);
    return () => clearInterval(id);
  }, [live, heartRate]);

  const width = 335;
  const height = 80;
  const halfWidth = width / 2;
  const midY = height / 2;
  const amp = height / 3;
  const points = bufferRef.current;
  const stepX = halfWidth / (points.length - 1);

  const pathD = points
    .map((v, i) => {
      const x = i * stepX;
      const y = midY + v * amp;
      return i === 0
        ? `M${x.toFixed(1)},${y.toFixed(1)}`
        : `L${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const lastVal = points[points.length - 1];
  const dotY = midY + lastVal * amp;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible opacity-90"
      aria-hidden
    >
      <defs>
        <linearGradient id="sw-stroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(160,190,255,0)" />
          <stop offset="60%" stopColor="rgba(190,215,255,0.6)" />
          <stop offset="100%" stopColor="rgba(230,240,255,1)" />
        </linearGradient>
      </defs>
      <path
        d={pathD}
        stroke="url(#sw-stroke)"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={halfWidth} cy={dotY} r="15" fill="rgba(200,220,255,0.15)" />
      <circle cx={halfWidth} cy={dotY} r="4.5" fill="rgba(220,235,255,0.9)" />
      <circle cx={halfWidth} cy={dotY} r="2" fill="#ffffff" />
    </svg>
  );
}
