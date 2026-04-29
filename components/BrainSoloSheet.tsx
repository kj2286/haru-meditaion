"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { ease, softSpring, staggerContainer, fadeSlideUp } from "@/lib/motion";
import { IconBack } from "@/components/PlayerIcons";
import { saveRecord, moodFromMetrics } from "@/lib/records";

type Phase =
  | "fit-check"
  | "intro"
  | "idle"
  | "playing"
  | "paused"
  | "ended";

const FIT_CHECK_KEY = "haru_link_fit_seen_v1";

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
  const [phase, setPhase] = useState<Phase>("fit-check");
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
    let next: Phase = "intro";
    if (typeof window !== "undefined") {
      try {
        if (!localStorage.getItem(FIT_CHECK_KEY)) next = "fit-check";
      } catch {
        /* private mode — fall through to intro */
      }
    }
    setPhase(next);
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

  const handleFitConfirmed = () => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(FIT_CHECK_KEY, "1");
      } catch {
        /* private mode — proceed without persistence */
      }
    }
    setPhase("intro");
  };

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
    const st = new Date(startedAtRef.current);
    const startTime = `${String(st.getHours()).padStart(2, "0")}:${String(st.getMinutes()).padStart(2, "0")}`;
    saveRecord({
      type: "solo",
      date: new Date("2026-04-18").toISOString().slice(0, 10),
      title: title.trim() || "셀프 뇌파 세션",
      duration: `${durationMinutes}분`,
      startTime,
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
        <div
          key="solo-root"
          className="fixed inset-0 z-[60] flex justify-center"
          style={{ pointerEvents: "auto" }}
        >
          <motion.div
            key="solo-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease }}
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(110,89,207,0.55) 0%, rgba(10,6,22,0.92) 60%), rgba(4,3,10,0.96)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              zIndex: 0,
            }}
            onClick={
              phase === "idle" ||
              phase === "intro" ||
              phase === "fit-check"
                ? onClose
                : undefined
            }
          />

          <motion.div
            key="solo-sheet"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ ...softSpring, stiffness: 240, damping: 30 }}
            className="relative w-full max-w-[375px] h-full flex flex-col"
            style={{ zIndex: 1, pointerEvents: "auto" }}
          >
            <div className="relative w-full h-full flex flex-col">
              {/* Top bar */}
              <div className="flex items-center justify-between pt-[60px] px-[20px]">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="뒤로"
                  className="w-[36px] h-[36px] flex items-center justify-center -ml-[4px]"
                >
                  <IconBack />
                </button>
                <div className="flex items-center gap-[6px] h-[24px] pl-[9px] pr-[10px] rounded-full"
                  style={{ background: "rgba(52,199,89,0.22)" }}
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

              {/* Title (hidden during fit-check / intro — both have their own headers) */}
              {phase !== "intro" && phase !== "fit-check" && (
                <div className="px-[20px] mt-[18px]">
                  <p className="text-[11px] text-white/45 tracking-[0.5px] uppercase font-medium">
                    Solo Session
                  </p>
                  <h2 className="mt-[4px] text-[26px] font-semibold text-white leading-[32px] tracking-[-0.5px]">
                    {phase === "ended" ? "측정을 마쳤어요" : "지금 내 뇌파 상태"}
                  </h2>
                  <p className="mt-[4px] text-[13px] text-white/55 leading-[18px]">
                    {phase === "ended"
                      ? "방금 측정한 흐름을 가볍게 정리해 둘게요."
                      : "명상 없이 바로 LINK 밴드로 측정해요."}
                  </p>
                </div>
              )}

              {/* Body */}
              {phase === "fit-check" ? (
                <FitCheckBody
                  onConfirmed={handleFitConfirmed}
                  onClose={onClose}
                />
              ) : phase === "intro" ? (
                <IntroBody
                  title={title}
                  note={note}
                  onTitleChange={setTitle}
                  onNoteChange={setNote}
                  onStart={handleStart}
                  onClose={onClose}
                />
              ) : phase !== "ended" ? (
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
                  comfort={avgComfort}
                  equanimity={avgEquanimity}
                  clarity={avgClarity}
                  title={title}
                  note={note}
                  onTitleChange={setTitle}
                  onNoteChange={setNote}
                  onSave={handleSave}
                />
              )}
            </div>
          </motion.div>
        </div>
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

function FitCheckBody({
  onConfirmed,
  onClose,
}: {
  onConfirmed: () => void;
  onClose: () => void;
}) {
  const router = useRouter();
  return (
    <motion.div
      variants={staggerContainer(0.07)}
      initial="hidden"
      animate="show"
      className="flex-1 flex flex-col px-[20px] pb-[36px] overflow-y-auto"
    >
      <motion.div variants={fadeSlideUp} className="mt-[16px]">
        <span
          className="inline-flex items-center h-[24px] px-[10px] rounded-full"
          style={{
            background:
              "linear-gradient(135deg, rgba(166,150,242,0.28) 0%, rgba(166,150,242,0.06) 100%)",
            boxShadow: "0 4px 12px rgba(166,150,242,0.22)",
          }}
        >
          <span className="text-[10px] font-bold text-[#c8bcff] tracking-[0.4px] uppercase">
            Fit Check
          </span>
        </span>
      </motion.div>

      <motion.h2
        variants={fadeSlideUp}
        className="mt-[14px] text-[26px] font-semibold text-white leading-[32px] tracking-[-0.5px]"
      >
        LINK 잘 착용하셨나요?
      </motion.h2>
      <motion.p
        variants={fadeSlideUp}
        className="mt-[8px] text-[13px] text-white/60 leading-[20px] tracking-[-0.1px]"
      >
        측정이 흔들리지 않도록 처음 한 번만 확인할게요. 다음부터는
        바로 측정으로 들어가요.
      </motion.p>

      {/* Hero illustration */}
      <motion.div
        variants={fadeSlideUp}
        className="mt-[20px] rounded-[22px] py-[24px] flex items-center justify-center relative overflow-hidden"
        style={{
          background:
            "linear-gradient(160deg, rgba(166,150,242,0.18) 0%, rgba(110,89,207,0.05) 60%, rgba(124,226,142,0.1) 100%)",
          boxShadow: "0 14px 36px rgba(0,0,0,0.4)",
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, rgba(220,210,255,0.32) 0%, rgba(220,210,255,0) 65%)",
          }}
        />
        <FitHeadbandIllustration />
      </motion.div>

      {/* Check list */}
      <motion.div
        variants={fadeSlideUp}
        className="mt-[16px] flex flex-col gap-[10px]"
      >
        <FitCheckItem
          title="이마 정중앙에 수평으로"
          desc="눈썹 위, 헤어라인 아래에 가운데를 맞춰주세요."
        />
        <FitCheckItem
          title="양쪽 전극이 피부에 직접 닿게"
          desc="앞머리를 살짝 올려 머리카락이 끼지 않도록 해요."
        />
        <FitCheckItem
          title="조이지 않게, 손가락 한 마디 여유"
          desc="너무 단단하면 흔들림이, 느슨하면 신호 끊김이 생겨요."
        />
      </motion.div>

      <div className="flex-1" />

      <motion.button
        variants={fadeSlideUp}
        type="button"
        onClick={() => router.push("/my/link/howto")}
        whileTap={{ scale: 0.98 }}
        className="mt-[16px] w-full text-[12px] text-white/55 underline-offset-4 underline decoration-white/20 py-[6px]"
      >
        자세한 착용 가이드 보기
      </motion.button>

      <motion.div
        variants={fadeSlideUp}
        className="mt-[10px] flex gap-[10px]"
        style={{ pointerEvents: "auto" }}
      >
        <motion.button
          type="button"
          onClick={onClose}
          whileTap={{ scale: 0.97 }}
          className="flex-1 h-[54px] rounded-[18px] text-[14px] font-semibold text-white/80"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)",
          }}
        >
          나중에
        </motion.button>
        <motion.button
          type="button"
          onClick={onConfirmed}
          whileTap={{ scale: 0.97 }}
          className="flex-[1.6] h-[54px] rounded-[18px] flex items-center justify-center gap-[8px] text-[15px] font-semibold text-[#0b0718]"
          style={{
            background: "linear-gradient(135deg, #d6c8ff 0%, #a696f2 100%)",
            boxShadow: "0 6px 18px rgba(108,72,186,0.4)",
          }}
        >
          <svg width="14" height="11" viewBox="0 0 14 11" aria-hidden>
            <path
              d="M2 6 L5.5 9 L12 2"
              stroke="#0b0718"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          착용 확인
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

function FitCheckItem({ title, desc }: { title: string; desc: string }) {
  return (
    <div
      className="flex items-start gap-[12px] rounded-[14px] px-[14px] py-[12px]"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.01) 100%)",
      }}
    >
      <span
        aria-hidden
        className="mt-[3px] w-[18px] h-[18px] rounded-full flex items-center justify-center shrink-0"
        style={{
          background:
            "linear-gradient(135deg, rgba(124,226,142,0.32) 0%, rgba(124,226,142,0.08) 100%)",
        }}
      >
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none" aria-hidden>
          <path
            d="M1 4 L4 7 L9 1"
            stroke="#9effc8"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-[13.5px] font-semibold text-white tracking-[-0.15px] leading-[18px]">
          {title}
        </p>
        <p className="text-[11.5px] text-white/55 leading-[16px] mt-[2px] tracking-[-0.05px]">
          {desc}
        </p>
      </div>
    </div>
  );
}

function FitHeadbandIllustration() {
  return (
    <div className="relative w-[180px] h-[100px]">
      {/* glow */}
      <span
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 60%, rgba(158,255,200,0.22) 0%, rgba(158,255,200,0) 60%)",
        }}
      />
      <svg
        width="180"
        height="100"
        viewBox="0 0 180 100"
        fill="none"
        aria-hidden
        className="relative z-10"
      >
        {/* head silhouette */}
        <ellipse
          cx="90"
          cy="60"
          rx="48"
          ry="40"
          fill="rgba(220,210,255,0.18)"
        />
        <ellipse
          cx="90"
          cy="60"
          rx="48"
          ry="40"
          stroke="rgba(220,210,255,0.45)"
          strokeWidth="1.2"
          fill="none"
        />
        {/* headband strap */}
        <path
          d="M40 52 C40 38 60 30 90 30 C120 30 140 38 140 52"
          stroke="#e0d6ff"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M40 52 C40 38 60 30 90 30 C120 30 140 38 140 52"
          stroke="#a696f2"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
        {/* sensor pads */}
        <circle cx="40" cy="55" r="6" fill="#e0d6ff" />
        <circle cx="40" cy="55" r="3" fill="#9effc8" />
        <circle cx="140" cy="55" r="6" fill="#e0d6ff" />
        <circle cx="140" cy="55" r="3" fill="#9effc8" />
        {/* center indicator */}
        <circle cx="90" cy="34" r="2.4" fill="#9effc8" />
        {/* live wave inside head */}
        <path
          d="M62 70 C 68 64, 74 76, 80 70 C 86 64, 92 76, 98 70 C 104 64, 110 76, 118 70"
          stroke="#9effc8"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
      </svg>
    </div>
  );
}

function IntroBody({
  title,
  note,
  onTitleChange,
  onNoteChange,
  onStart,
  onClose,
}: {
  title: string;
  note: string;
  onTitleChange: (v: string) => void;
  onNoteChange: (v: string) => void;
  onStart: () => void;
  onClose: () => void;
}) {
  return (
    <motion.div
      variants={staggerContainer(0.07)}
      initial="hidden"
      animate="show"
      className="flex-1 flex flex-col px-[20px] pb-[36px] overflow-y-auto"
    >
      <motion.div variants={fadeSlideUp} className="mt-[16px]">
        <span
          className="inline-flex items-center h-[24px] px-[10px] rounded-full"
          style={{
            background:
              "linear-gradient(135deg, rgba(166,150,242,0.28) 0%, rgba(166,150,242,0.06) 100%)",
            boxShadow: "0 4px 12px rgba(166,150,242,0.22)",
          }}
        >
          <span className="text-[10px] font-bold text-[#c8bcff] tracking-[0.4px] uppercase">
            Solo Session
          </span>
        </span>
      </motion.div>

      <motion.h2
        variants={fadeSlideUp}
        className="mt-[14px] text-[26px] font-semibold text-white leading-[32px] tracking-[-0.5px]"
      >
        명상 없이, 내 뇌파를
        <br />
        직접 들여다봐요
      </motion.h2>
      <motion.p
        variants={fadeSlideUp}
        className="mt-[8px] text-[13px] text-white/60 leading-[20px] tracking-[-0.1px]"
      >
        가이드 명상 없이 LINK 밴드만 착용한 채 호흡하면서, 지금 마음
        상태를 그대로 측정합니다. 점수가 아닌 흐름을 보는 시간이에요.
      </motion.p>

      <motion.div variants={fadeSlideUp} className="mt-[22px]">
        <SignalMonitor />
      </motion.div>

      <motion.p
        variants={fadeSlideUp}
        className="mt-[14px] text-[11.5px] text-white/45 text-center tracking-[-0.05px] leading-[16px]"
      >
        지금 LINK가 깨끗한 신호를 잡고 있어요. 권장 15~20분, 언제든
        종료할 수 있어요.
      </motion.p>

      <motion.div
        variants={fadeSlideUp}
        className="mt-[20px] flex flex-col gap-[10px]"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="이번 세션의 이름을 적어두세요"
          maxLength={40}
          className="w-full h-[48px] rounded-[14px] px-[14px] text-[14px] text-white placeholder:text-white/30 tracking-[-0.1px] outline-none"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.01) 100%)",
          }}
        />
        <textarea
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          rows={3}
          maxLength={200}
          placeholder="지금 기분이나 앞으로의 의도를 적어두면 좋아요 (선택)"
          className="w-full rounded-[14px] px-[14px] py-[12px] text-[13px] text-white placeholder:text-white/30 tracking-[-0.1px] leading-[19px] resize-none outline-none"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.01) 100%)",
          }}
        />
      </motion.div>

      <div className="flex-1" />

      <motion.div
        variants={fadeSlideUp}
        className="mt-[20px] flex gap-[10px]"
        style={{ pointerEvents: "auto" }}
      >
        <motion.button
          type="button"
          onClick={onClose}
          whileTap={{ scale: 0.97 }}
          className="flex-1 h-[54px] rounded-[18px] text-[14px] font-semibold text-white/80"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)",
          }}
        >
          나중에
        </motion.button>
        <motion.button
          type="button"
          onClick={onStart}
          whileTap={{ scale: 0.97 }}
          className="flex-[1.6] h-[54px] rounded-[18px] flex items-center justify-center gap-[8px] text-[15px] font-semibold text-[#0b0718]"
          style={{
            background: "linear-gradient(135deg, #d6c8ff 0%, #a696f2 100%)",
            boxShadow: "0 6px 18px rgba(108,72,186,0.4)",
          }}
        >
          <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden>
            <path d="M3 2 L11 6.5 L3 11 Z" fill="#0b0718" />
          </svg>
          시작하기
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

/**
 * Live-feeling pre-session monitor that mirrors what serious EEG headset apps
 * (Muse, Looxid LINK, Apollo Neuro) show before measurement: a flowing
 * waveform plus per-electrode signal quality and current heart rate. The goal
 * is to make the user feel "the device is on and watching", which is very
 * different from a meditation content card.
 */
function SignalMonitor() {
  // Drifting BPM purely for ambient liveliness.
  const [bpm, setBpm] = useState(72);
  useEffect(() => {
    const id = setInterval(() => {
      setBpm((b) => Math.max(64, Math.min(82, b + (Math.random() - 0.5) * 1.6)));
    }, 1500);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      className="relative overflow-hidden rounded-[22px] px-[18px] pt-[16px] pb-[18px]"
      style={{
        background:
          "linear-gradient(160deg, rgba(166,150,242,0.18) 0%, rgba(110,89,207,0.05) 55%, rgba(124,226,142,0.1) 100%)",
        boxShadow:
          "0 14px 36px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.05) inset",
      }}
    >
      {/* corner ambient glow */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-[40px] -right-[40px] w-[160px] h-[160px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(158,255,200,0.28) 0%, rgba(158,255,200,0) 70%)",
          filter: "blur(8px)",
        }}
      />

      {/* Status row */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-[8px]">
          <motion.span
            animate={{ opacity: [0.4, 1, 0.4], scale: [0.85, 1.05, 0.85] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="w-[7px] h-[7px] rounded-full bg-[#9effc8]"
            style={{ boxShadow: "0 0 8px rgba(158,255,200,0.7)" }}
          />
          <span className="text-[10.5px] font-bold text-[#9effc8] tracking-[0.6px] uppercase">
            Live · LINK
          </span>
        </div>
        <span className="text-[10px] text-white/40 tracking-[0.4px] uppercase">
          깨끗한 신호
        </span>
      </div>

      {/* Live wave */}
      <div className="relative z-10 mt-[12px] h-[72px]">
        <BrainWaveMini heartRate={Math.round(bpm)} live={true} />
      </div>

      {/* Sensor + heart strip */}
      <div className="relative z-10 mt-[12px] grid grid-cols-3 gap-[8px]">
        <SensorReading label="좌 전극" strength={5} active />
        <SensorReading label="우 전극" strength={5} active />
        <HeartReading bpm={Math.round(bpm)} />
      </div>
    </div>
  );
}

function SensorReading({
  label,
  strength,
  active,
}: {
  label: string;
  strength: number;
  active: boolean;
}) {
  return (
    <div
      className="relative rounded-[14px] px-[12px] py-[10px] flex flex-col gap-[6px]"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.01) 100%)",
      }}
    >
      <span className="text-[10px] text-white/55 tracking-[-0.05px]">
        {label}
      </span>
      <div className="flex items-end gap-[2.5px] h-[14px]">
        {[0, 1, 2, 3, 4].map((i) => {
          const filled = active && i < strength;
          return (
            <motion.span
              key={i}
              animate={
                filled
                  ? { opacity: [0.55, 1, 0.55] }
                  : { opacity: 0.18 }
              }
              transition={{
                duration: 1.4,
                repeat: filled ? Infinity : 0,
                delay: i * 0.12,
                ease: "easeInOut",
              }}
              className="rounded-[2px] w-[3px]"
              style={{
                height: 4 + i * 2.2,
                background: filled ? "#9effc8" : "rgba(255,255,255,0.2)",
                boxShadow: filled
                  ? "0 0 5px rgba(158,255,200,0.55)"
                  : "none",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

function HeartReading({ bpm }: { bpm: number }) {
  return (
    <div
      className="relative rounded-[14px] px-[12px] py-[10px] flex flex-col gap-[4px]"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,131,161,0.16) 0%, rgba(255,131,161,0.02) 100%)",
      }}
    >
      <span className="text-[10px] text-white/55 tracking-[-0.05px]">
        심박
      </span>
      <div className="flex items-baseline gap-[3px]">
        <motion.span
          key={bpm}
          initial={{ scale: 0.96, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="text-[18px] font-bold text-white tabular-nums leading-none tracking-[-0.4px]"
        >
          {bpm}
        </motion.span>
        <span className="text-[9px] text-white/45">BPM</span>
      </div>
    </div>
  );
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
  comfort,
  equanimity,
  clarity,
  title,
  note,
  onTitleChange,
  onNoteChange,
  onSave,
}: {
  durationMinutes: number;
  comfort: number;
  equanimity: number;
  clarity: number;
  title: string;
  note: string;
  onTitleChange: (v: string) => void;
  onNoteChange: (v: string) => void;
  onSave: () => void;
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
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-white/50 tracking-[0.4px] uppercase">
            세션 요약
          </span>
          <span className="text-[12px] text-white/55">
            {durationMinutes}분 측정
          </span>
        </div>
        <div className="mt-[14px] flex items-stretch">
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

      <div className="mt-[20px]">
        <button
          type="button"
          onClick={onSave}
          className="w-full h-[54px] rounded-[18px] text-[15px] font-semibold text-[#0b0718]"
          style={{
            background: "linear-gradient(135deg, #d6c8ff 0%, #a696f2 100%)",
            boxShadow: "0 6px 18px rgba(108,72,186,0.4)",
          }}
        >
          완료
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
