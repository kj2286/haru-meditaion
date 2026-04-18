"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { StatusBar } from "@/components/StatusBar";
import { IconBack } from "@/components/PlayerIcons";
import { ease, iconPress, softSpring, fadeSlideUp, staggerContainer } from "@/lib/motion";

// ─── Wave SVG ────────────────────────────────────────────────────────────────

function WaveLine({
  color,
  amplitude = 8,
  frequency = 1.5,
  phase = 0,
}: {
  color: string;
  amplitude?: number;
  frequency?: number;
  phase?: number;
}) {
  const W = 200;
  const H = 48;
  const midY = H / 2;
  const points = Array.from({ length: 201 }, (_, i) => {
    const x = (i / 200) * W;
    const y = midY + Math.sin((i / 200) * Math.PI * 2 * frequency + phase) * amplitude;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  const d = `M ${points.join(" L ")}`;

  return (
    <svg
      viewBox="0 0 200 48"
      width="100%"
      height="48"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path d={d} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// ─── Hero waves (animated) ─────────────────────────────────────────────────

const HERO_WAVES = [
  { color: "#7b5fff", amplitude: 10, frequency: 1.2, phase: 0, baseOpacity: 0.7, delay: 0 },
  { color: "#34c759", amplitude: 7, frequency: 1.8, phase: 1.1, baseOpacity: 0.55, delay: 0.6 },
  { color: "#00b8d4", amplitude: 5, frequency: 2.5, phase: 2.2, baseOpacity: 0.45, delay: 1.2 },
];

// ─── Brain wave cards data ─────────────────────────────────────────────────

const BRAIN_WAVES = [
  {
    name: "알파파",
    range: "8–12 Hz",
    color: "#7b5fff",
    amplitude: 9,
    frequency: 1.3,
    desc: "명상 초입의 이완된 집중 상태. 눈을 감고 호흡을 고르면 알파파가 증가하며 의식이 안으로 향합니다.",
  },
  {
    name: "세타파",
    range: "4–8 Hz",
    color: "#34c759",
    amplitude: 12,
    frequency: 0.9,
    desc: "깊은 창의적 통찰의 뇌파. 숙련된 명상가는 세타파가 지배적이며, 잠재의식에 가장 가까운 상태입니다.",
  },
  {
    name: "델타파",
    range: "0.5–4 Hz",
    color: "#00b8d4",
    amplitude: 14,
    frequency: 0.55,
    desc: "깊은 수면과 완전한 회복. HARU LINK는 수면 중 델타파를 측정해 실제 수면 질을 평가합니다.",
  },
];

// ─── Features ─────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: "⬡",
    title: "실시간 뇌파 측정",
    desc: "EEG 7채널로 편안함·평정심·명료함을 1분마다 기록",
    color: "#7b5fff",
  },
  {
    icon: "♡",
    title: "심박 변이도(HRV)",
    desc: "자율신경 균형으로 스트레스와 회복력을 실시간 추적",
    color: "#34c759",
  },
  {
    icon: "◈",
    title: "AI 명상 코칭",
    desc: "누적 데이터로 최적 명상 시간대를 찾아줌",
    color: "#00b8d4",
  },
];

const STATS = [
  { value: "37%", label: "명상 집중 깊이 향상", note: "8주 사용자 평균" },
  { value: "2.4×", label: "집중 지속 시간", note: "알파파 유지 기준" },
  { value: "23%", label: "스트레스 지표 개선", note: "HRV 기반 측정" },
];

const STEPS = [
  { num: "01", title: "착용", desc: "가볍고 부드러운 밴드를 이마에 두릅니다. 12g, 3분이면 준비 완료." },
  { num: "02", title: "명상", desc: "하루 앱에서 세션을 시작하면 뇌파·HRV 측정이 자동으로 시작됩니다." },
  { num: "03", title: "성장", desc: "매 세션 AI가 분석해 명상 깊이가 실제로 깊어지고 있는지 알려줍니다." },
];

const INCLUDES = [
  "HARU LINK 밴드 본체",
  "USB-C 충전 케이블",
  "전도성 젤 3개월분",
  "하루 프리미엄 6개월 구독",
];

const PAYMENT_METHODS = [
  { id: "card", label: "신용카드", sub: "모든 카드 무이자 할부 가능" },
  { id: "kakao", label: "카카오페이", sub: "카카오계정으로 1초 결제" },
  { id: "naver", label: "네이버페이", sub: "네이버포인트 적립" },
  { id: "transfer", label: "무통장입금", sub: "입금 확인 후 배송 시작" },
];

// ─── Order Sheet ───────────────────────────────────────────────────────────

type SheetStep = "info" | "payment" | "complete";

interface OrderForm {
  name: string;
  phone: string;
  address: string;
}

function OrderSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [step, setStep] = useState<SheetStep>("info");
  const [form, setForm] = useState<OrderForm>({ name: "", phone: "", address: "" });
  const [payMethod, setPayMethod] = useState<string>("card");

  const STEPS_LABELS = ["배송", "결제", "완료"];
  const stepIdx = step === "info" ? 0 : step === "payment" ? 1 : 2;

  const handleClose = () => {
    if (step === "complete") return;
    onClose();
  };

  const handleComplete = () => {
    setStep("info");
    setForm({ name: "", phone: "", address: "" });
    setPayMethod("card");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-black/70"
            style={{ maxWidth: "375px", left: "50%", transform: "translateX(-50%)" }}
            onClick={handleClose}
          />

          {/* Sheet */}
          <motion.div
            key="sheet"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={softSpring}
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[375px] z-50 pointer-events-auto"
            style={{
              background: "#14112a",
              borderRadius: "24px 24px 0 0",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            {/* Handle */}
            <div className="flex justify-center pt-[12px] pb-[4px]">
              <div className="w-[40px] h-[4px] rounded-full" style={{ background: "rgba(255,255,255,0.18)" }} />
            </div>

            {/* Progress bar */}
            <div className="px-[24px] pt-[12px] pb-[0px]">
              <div className="flex items-center gap-0">
                {STEPS_LABELS.map((label, i) => (
                  <div key={label} className="flex items-center" style={{ flex: i < STEPS_LABELS.length - 1 ? "1" : "0 0 auto" }}>
                    <div className="flex flex-col items-center gap-[4px]">
                      <div
                        className="w-[22px] h-[22px] rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-300"
                        style={{
                          background: i <= stepIdx
                            ? "linear-gradient(135deg, #7b5fff, #00b8d4)"
                            : "rgba(255,255,255,0.12)",
                          color: i <= stepIdx ? "#fff" : "rgba(255,255,255,0.4)",
                        }}
                      >
                        {i < stepIdx ? "✓" : i + 1}
                      </div>
                      <span
                        className="text-[10px] font-medium"
                        style={{ color: i <= stepIdx ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.35)" }}
                      >
                        {label}
                      </span>
                    </div>
                    {i < STEPS_LABELS.length - 1 && (
                      <div
                        className="flex-1 h-[1.5px] mx-[6px] mb-[14px] transition-all duration-500"
                        style={{ background: i < stepIdx ? "linear-gradient(90deg,#7b5fff,#00b8d4)" : "rgba(255,255,255,0.12)" }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="px-[24px] pt-[20px] pb-[40px]">
              <AnimatePresence mode="wait">
                {step === "info" && (
                  <motion.div
                    key="info"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.22, ease }}
                  >
                    <h3 className="text-[18px] font-bold text-white mb-[20px] tracking-[-0.3px]">
                      배송 정보
                    </h3>

                    <div className="flex flex-col gap-[12px]">
                      <div>
                        <label className="block text-[11px] font-medium text-white/50 mb-[6px] tracking-[0.3px]">
                          이름
                        </label>
                        <input
                          type="text"
                          value={form.name}
                          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                          placeholder="홍길동"
                          className="w-full h-[48px] rounded-[12px] px-[16px] text-[14px] text-white placeholder:text-white/25 outline-none"
                          style={{ background: "rgba(255,255,255,0.07)" }}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-white/50 mb-[6px] tracking-[0.3px]">
                          전화번호
                        </label>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                          placeholder="010-0000-0000"
                          className="w-full h-[48px] rounded-[12px] px-[16px] text-[14px] text-white placeholder:text-white/25 outline-none"
                          style={{ background: "rgba(255,255,255,0.07)" }}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-white/50 mb-[6px] tracking-[0.3px]">
                          배송지
                        </label>
                        <input
                          type="text"
                          value={form.address}
                          onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                          placeholder="서울시 강남구 테헤란로 123"
                          className="w-full h-[48px] rounded-[12px] px-[16px] text-[14px] text-white placeholder:text-white/25 outline-none"
                          style={{ background: "rgba(255,255,255,0.07)" }}
                        />
                      </div>
                    </div>

                    {/* Order summary */}
                    <div
                      className="mt-[20px] rounded-[16px] p-[16px]"
                      style={{ background: "rgba(123,95,255,0.1)" }}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[13px] text-white/70">HARU LINK 1세대</span>
                        <span className="text-[13px] font-semibold text-white">229,000원</span>
                      </div>
                      <div className="flex justify-between items-center mt-[8px]">
                        <span className="text-[12px] text-white/45">배송비</span>
                        <span className="text-[12px] text-white/55">무료</span>
                      </div>
                      <div className="w-full h-[1px] my-[10px]" style={{ background: "rgba(255,255,255,0.08)" }} />
                      <div className="flex justify-between items-center">
                        <span className="text-[13px] font-medium text-white">합계</span>
                        <span className="text-[15px] font-bold" style={{ color: "#c8bcff" }}>229,000원</span>
                      </div>
                    </div>

                    <motion.button
                      {...iconPress}
                      onClick={() => setStep("payment")}
                      className="w-full h-[54px] rounded-[16px] mt-[20px] text-[15px] font-semibold text-white"
                      style={{ background: "linear-gradient(135deg, #7b5fff 0%, #00b8d4 100%)" }}
                    >
                      다음 — 결제 방법
                    </motion.button>
                  </motion.div>
                )}

                {step === "payment" && (
                  <motion.div
                    key="payment"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.22, ease }}
                  >
                    <h3 className="text-[18px] font-bold text-white mb-[20px] tracking-[-0.3px]">
                      결제 방법
                    </h3>

                    <div className="flex flex-col gap-[10px]">
                      {PAYMENT_METHODS.map((m) => (
                        <motion.button
                          key={m.id}
                          {...iconPress}
                          onClick={() => setPayMethod(m.id)}
                          className="w-full flex items-center gap-[14px] h-[60px] rounded-[14px] px-[16px] text-left transition-all duration-200"
                          style={{
                            background: payMethod === m.id
                              ? "rgba(123,95,255,0.18)"
                              : "rgba(255,255,255,0.05)",
                            boxShadow: payMethod === m.id
                              ? "0 0 0 1.5px rgba(123,95,255,0.5)"
                              : "none",
                          }}
                        >
                          <div
                            className="w-[20px] h-[20px] rounded-full flex items-center justify-center shrink-0 transition-all duration-200"
                            style={{
                              background: payMethod === m.id
                                ? "linear-gradient(135deg,#7b5fff,#00b8d4)"
                                : "rgba(255,255,255,0.15)",
                            }}
                          >
                            {payMethod === m.id && (
                              <span className="text-white text-[10px] font-bold">✓</span>
                            )}
                          </div>
                          <div>
                            <p className="text-[13px] font-semibold text-white">{m.label}</p>
                            <p className="text-[11px] text-white/45 mt-[1px]">{m.sub}</p>
                          </div>
                        </motion.button>
                      ))}
                    </div>

                    <motion.button
                      {...iconPress}
                      onClick={() => setStep("complete")}
                      className="w-full h-[54px] rounded-[16px] mt-[24px] text-[15px] font-semibold text-white"
                      style={{ background: "linear-gradient(135deg, #7b5fff 0%, #00b8d4 100%)" }}
                    >
                      229,000원 결제하기
                    </motion.button>
                  </motion.div>
                )}

                {step === "complete" && (
                  <motion.div
                    key="complete"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, ease }}
                    className="flex flex-col items-center text-center py-[16px]"
                  >
                    {/* Animated checkmark circle */}
                    <motion.div
                      initial={{ scale: 0, rotate: -30 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 22, delay: 0.1 }}
                      className="w-[80px] h-[80px] rounded-full flex items-center justify-center mb-[24px]"
                      style={{ background: "linear-gradient(135deg, #7b5fff 0%, #34c759 100%)" }}
                    >
                      <motion.svg
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.4, delay: 0.35 }}
                        width="36"
                        height="36"
                        viewBox="0 0 36 36"
                        fill="none"
                      >
                        <motion.path
                          d="M8 18l7 7 13-13"
                          stroke="white"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.4, delay: 0.35 }}
                        />
                      </motion.svg>
                    </motion.div>

                    <h3 className="text-[22px] font-bold text-white tracking-[-0.4px] mb-[8px]">
                      주문이 완료됐어요
                    </h3>
                    <p className="text-[14px] text-white/60 leading-[20px] mb-[6px]">
                      {form.name ? `${form.name}님,` : ""} 감사합니다
                    </p>
                    <div
                      className="mt-[6px] px-[16px] py-[8px] rounded-[10px] mb-[32px]"
                      style={{ background: "rgba(52,199,89,0.12)" }}
                    >
                      <span className="text-[13px] font-medium" style={{ color: "#34c759" }}>
                        3–5일 내 배송 예정
                      </span>
                    </div>

                    <motion.button
                      {...iconPress}
                      onClick={handleComplete}
                      className="w-full h-[54px] rounded-[16px] text-[15px] font-semibold text-white"
                      style={{ background: "linear-gradient(135deg, #7b5fff 0%, #00b8d4 100%)" }}
                    >
                      명상 시작하러 가기
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────

export default function PurchasePage() {
  const router = useRouter();
  const [orderOpen, setOrderOpen] = useState(false);

  return (
    <div
      className="relative mx-auto w-full max-w-[375px] min-h-screen overflow-x-hidden pb-[100px]"
      style={{ background: "#0e0c18" }}
    >
      {/* ── 1. Nav ─────────────────────────────────────────────────────── */}
      <StatusBar />

      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease }}
        className="relative z-10 flex items-center justify-between px-[20px] pt-[4px] pb-[8px]"
      >
        <motion.div {...iconPress}>
          <button
            onClick={() => router.back()}
            className="w-[36px] h-[36px] rounded-full flex items-center justify-center pointer-events-auto"
            style={{ background: "rgba(255,255,255,0.08)" }}
            aria-label="뒤로"
          >
            <IconBack />
          </button>
        </motion.div>

        <div
          className="flex items-center gap-[6px] h-[28px] px-[12px] rounded-full"
          style={{ background: "rgba(123,95,255,0.18)" }}
        >
          <span
            className="w-[6px] h-[6px] rounded-full animate-pulse"
            style={{ background: "#7b5fff" }}
          />
          <span className="text-[11px] font-semibold tracking-[0.3px]" style={{ color: "#c8bcff" }}>
            HARU LINK · 1세대
          </span>
        </div>

        <span className="w-[36px]" aria-hidden />
      </motion.div>

      {/* ── 2. Hero ────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-[20px] pt-[24px] pb-[56px]">
        {/* Ambient gradient */}
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 280px 320px at 50% 60%, rgba(123,95,255,0.28) 0%, transparent 70%), radial-gradient(ellipse 200px 200px at 80% 20%, rgba(0,184,212,0.15) 0%, transparent 70%)",
          }}
        />

        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          animate="show"
          className="relative z-10"
        >
          <motion.p
            variants={fadeSlideUp}
            className="text-[11px] font-semibold tracking-[1.2px] uppercase mb-[14px]"
            style={{ color: "rgba(200,188,255,0.7)" }}
          >
            Brain-wave Meditation Band
          </motion.p>

          <motion.h1
            variants={fadeSlideUp}
            className="text-[30px] font-bold text-white leading-[38px] tracking-[-0.6px] mb-[16px]"
          >
            명상이 실제로<br />깊어지고 있나요?
          </motion.h1>

          <motion.p
            variants={fadeSlideUp}
            className="text-[14px] leading-[22px] mb-[36px]"
            style={{ color: "rgba(255,255,255,0.55)" }}
          >
            느낌이 아닌 뇌파가 증명합니다.<br />
            알파·세타파 변화로 당신의 명상이<br />
            실제로 깊어지는 순간을 포착합니다.
          </motion.p>

          {/* Hero wave stack */}
          <motion.div variants={fadeSlideUp} className="relative h-[64px]">
            {HERO_WAVES.map((w, i) => (
              <motion.div
                key={i}
                className="absolute inset-0"
                animate={{
                  opacity: [w.baseOpacity * 0.5, w.baseOpacity, w.baseOpacity * 0.5],
                }}
                transition={{
                  duration: 3.2 + i * 0.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: w.delay,
                }}
              >
                <WaveLine
                  color={w.color}
                  amplitude={w.amplitude}
                  frequency={w.frequency}
                  phase={w.phase}
                />
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── 3. Brain Wave Education ────────────────────────────────────── */}
      <section className="px-[20px] pb-[48px]">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-40px" }}
          variants={staggerContainer(0.08)}
        >
          <motion.p
            variants={fadeSlideUp}
            className="text-[11px] font-semibold tracking-[1px] uppercase mb-[8px]"
            style={{ color: "rgba(200,188,255,0.6)" }}
          >
            뇌파와 명상
          </motion.p>
          <motion.h2
            variants={fadeSlideUp}
            className="text-[22px] font-bold text-white leading-[30px] tracking-[-0.4px] mb-[24px]"
          >
            명상할 때 뇌에서는<br />무슨 일이 일어날까요?
          </motion.h2>

          <div className="flex flex-col gap-[12px]">
            {BRAIN_WAVES.map((wave, i) => (
              <motion.div
                key={wave.name}
                variants={fadeSlideUp}
                className="rounded-[20px] p-[20px]"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  boxShadow: `0 4px 24px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.04)`,
                }}
              >
                <div className="flex items-baseline justify-between mb-[14px]">
                  <div>
                    <span className="text-[15px] font-bold text-white">{wave.name}</span>
                    <span
                      className="ml-[8px] text-[11px] font-semibold px-[8px] py-[2px] rounded-full"
                      style={{ background: `${wave.color}22`, color: wave.color }}
                    >
                      {wave.range}
                    </span>
                  </div>
                </div>
                <div className="h-[40px] mb-[12px]">
                  <WaveLine
                    color={wave.color}
                    amplitude={wave.amplitude}
                    frequency={wave.frequency}
                    phase={i * 0.8}
                  />
                </div>
                <p className="text-[12.5px] leading-[19px]" style={{ color: "rgba(255,255,255,0.55)" }}>
                  {wave.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── 4. Product Section ─────────────────────────────────────────── */}
      <section className="px-[20px] pb-[48px]">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-40px" }}
          variants={staggerContainer(0.09)}
        >
          <motion.p
            variants={fadeSlideUp}
            className="text-[11px] font-semibold tracking-[1px] uppercase mb-[8px]"
            style={{ color: "rgba(200,188,255,0.6)" }}
          >
            HARU LINK 밴드
          </motion.p>
          <motion.h2
            variants={fadeSlideUp}
            className="text-[22px] font-bold text-white leading-[30px] tracking-[-0.4px] mb-[24px]"
          >
            세계에서 가장 가벼운<br />뇌파 명상 밴드
          </motion.h2>

          {/* Video player */}
          <motion.div
            variants={fadeSlideUp}
            className="relative rounded-[24px] overflow-hidden mb-[28px]"
            style={{
              background: "linear-gradient(180deg, #0a0820 0%, #1a1040 50%, #0a0820 100%)",
              boxShadow: "0 8px 40px rgba(123,95,255,0.25)",
            }}
          >
            <video
              src="/haru-link.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full"
              style={{ mixBlendMode: "screen", display: "block" }}
            />
            <div
              aria-hidden
              className="absolute inset-0 pointer-events-none rounded-[24px]"
              style={{
                background: "linear-gradient(180deg, transparent 60%, rgba(14,12,24,0.7) 100%)",
              }}
            />
          </motion.div>

          {/* Feature rows */}
          <div className="flex flex-col gap-[12px]">
            {FEATURES.map((feat, i) => (
              <motion.div
                key={feat.title}
                variants={fadeSlideUp}
                className="flex items-start gap-[16px] rounded-[18px] p-[18px]"
                style={{ background: "rgba(255,255,255,0.05)" }}
              >
                <div
                  className="w-[40px] h-[40px] rounded-[12px] flex items-center justify-center shrink-0 text-[18px]"
                  style={{ background: `${feat.color}18` }}
                >
                  <span style={{ color: feat.color }}>{feat.icon}</span>
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-white tracking-[-0.1px] mb-[4px]">
                    {feat.title}
                  </p>
                  <p className="text-[12.5px] leading-[18px]" style={{ color: "rgba(255,255,255,0.5)" }}>
                    {feat.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── 5. Stats ───────────────────────────────────────────────────── */}
      <section className="px-[20px] pb-[48px]">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-40px" }}
          variants={staggerContainer(0.08)}
          className="rounded-[24px] p-[24px]"
          style={{
            background: "linear-gradient(135deg, rgba(123,95,255,0.14) 0%, rgba(0,184,212,0.08) 100%)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
          }}
        >
          <motion.p
            variants={fadeSlideUp}
            className="text-[11px] font-semibold tracking-[1px] uppercase text-center mb-[20px]"
            style={{ color: "rgba(200,188,255,0.6)" }}
          >
            사용자 데이터
          </motion.p>
          <div className="grid grid-cols-3 gap-[8px]">
            {STATS.map((s) => (
              <motion.div key={s.value} variants={fadeSlideUp} className="flex flex-col items-center text-center">
                <span
                  className="text-[26px] font-bold leading-none tracking-[-0.8px] mb-[5px]"
                  style={{ color: "#c8bcff" }}
                >
                  {s.value}
                </span>
                <span className="text-[11px] font-medium text-white leading-[15px] mb-[3px]">
                  {s.label}
                </span>
                <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.38)" }}>
                  {s.note}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── 6. How it works ────────────────────────────────────────────── */}
      <section className="px-[20px] pb-[48px]">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-40px" }}
          variants={staggerContainer(0.1)}
        >
          <motion.p
            variants={fadeSlideUp}
            className="text-[11px] font-semibold tracking-[1px] uppercase mb-[8px]"
            style={{ color: "rgba(200,188,255,0.6)" }}
          >
            사용 방법
          </motion.p>
          <motion.h2
            variants={fadeSlideUp}
            className="text-[22px] font-bold text-white leading-[30px] tracking-[-0.4px] mb-[28px]"
          >
            3단계로 시작하는<br />뇌파 명상
          </motion.h2>

          <div className="relative flex flex-col gap-0">
            {/* Connector line */}
            <div
              aria-hidden
              className="absolute left-[19px] top-[40px] w-[2px]"
              style={{
                height: "calc(100% - 80px)",
                background: "linear-gradient(180deg, rgba(123,95,255,0.5) 0%, rgba(0,184,212,0.2) 100%)",
              }}
            />

            {STEPS.map((s, i) => (
              <motion.div
                key={s.num}
                variants={fadeSlideUp}
                className="flex items-start gap-[20px] pb-[28px]"
              >
                <div
                  className="w-[40px] h-[40px] rounded-full flex items-center justify-center shrink-0 text-[13px] font-bold relative z-10"
                  style={{
                    background: "linear-gradient(135deg, #7b5fff 0%, #00b8d4 100%)",
                    color: "white",
                    boxShadow: "0 0 20px rgba(123,95,255,0.4)",
                  }}
                >
                  {s.num}
                </div>
                <div className="pt-[8px]">
                  <p className="text-[16px] font-bold text-white mb-[5px] tracking-[-0.2px]">
                    {s.title}
                  </p>
                  <p className="text-[13px] leading-[20px]" style={{ color: "rgba(255,255,255,0.5)" }}>
                    {s.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── 7. Pricing ─────────────────────────────────────────────────── */}
      <section className="px-[20px] pb-[48px]">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-40px" }}
          variants={staggerContainer(0.08)}
          className="rounded-[24px] p-[24px]"
          style={{
            background: "linear-gradient(145deg, rgba(123,95,255,0.2) 0%, rgba(0,184,212,0.1) 100%)",
            boxShadow: "0 12px 48px rgba(0,0,0,0.4), 0 0 0 1px rgba(123,95,255,0.2)",
          }}
        >
          {/* Launch chip */}
          <motion.div variants={fadeSlideUp} className="flex items-center gap-[8px] mb-[20px]">
            <span
              className="flex items-center gap-[5px] h-[24px] px-[10px] rounded-full text-[11px] font-semibold"
              style={{ background: "rgba(52,199,89,0.18)", color: "#34c759" }}
            >
              <span className="w-[5px] h-[5px] rounded-full bg-[#34c759] animate-pulse" />
              런칭 특가
            </span>
            <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.35)" }}>
              수량 한정
            </span>
          </motion.div>

          {/* Price */}
          <motion.div variants={fadeSlideUp} className="mb-[6px]">
            <span
              className="text-[14px] line-through mr-[8px]"
              style={{ color: "rgba(255,255,255,0.3)" }}
            >
              289,000원
            </span>
          </motion.div>
          <motion.div variants={fadeSlideUp} className="flex items-baseline gap-[6px] mb-[4px]">
            <span className="text-[38px] font-bold text-white tracking-[-1px] leading-none">
              229,000원
            </span>
          </motion.div>
          <motion.p
            variants={fadeSlideUp}
            className="text-[12px] mb-[24px]"
            style={{ color: "rgba(255,255,255,0.38)" }}
          >
            또는 월 19,084원 × 12개월 (무이자)
          </motion.p>

          {/* Includes */}
          <motion.div variants={fadeSlideUp} className="flex flex-col gap-[10px] mb-[28px]">
            {INCLUDES.map((item) => (
              <div key={item} className="flex items-center gap-[10px]">
                <div
                  className="w-[18px] h-[18px] rounded-full flex items-center justify-center shrink-0"
                  style={{ background: "rgba(52,199,89,0.2)" }}
                >
                  <span className="text-[10px] font-bold" style={{ color: "#34c759" }}>✓</span>
                </div>
                <span className="text-[13px]" style={{ color: "rgba(255,255,255,0.7)" }}>{item}</span>
              </div>
            ))}
          </motion.div>

          <motion.button
            {...iconPress}
            variants={fadeSlideUp}
            onClick={() => setOrderOpen(true)}
            className="w-full h-[54px] rounded-[16px] text-[15px] font-semibold text-white pointer-events-auto"
            style={{ background: "linear-gradient(135deg, #7b5fff 0%, #00b8d4 100%)" }}
          >
            지금 구매하기
          </motion.button>
        </motion.div>
      </section>

      {/* ── Sticky bottom CTA ──────────────────────────────────────────── */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[375px] z-30 pointer-events-auto">
        {/* Gradient fade bg */}
        <div
          aria-hidden
          className="absolute bottom-0 left-0 w-full h-full pointer-events-none"
          style={{
            background: "linear-gradient(0deg, rgba(14,12,24,1) 0%, rgba(14,12,24,0.92) 60%, rgba(14,12,24,0) 100%)",
            height: "100px",
          }}
        />
        <div className="relative px-[20px] pb-[28px] pt-[16px]">
          <motion.button
            {...iconPress}
            onClick={() => setOrderOpen(true)}
            className="w-full h-[54px] rounded-[16px] text-[15px] font-semibold text-white flex items-center justify-center gap-[6px]"
            style={{ background: "linear-gradient(135deg, #7b5fff 0%, #00b8d4 100%)" }}
          >
            지금 구매하기
            <span className="text-white/70 text-[14px]">— 229,000원</span>
          </motion.button>
        </div>
      </div>

      {/* ── Order Sheet ────────────────────────────────────────────────── */}
      <OrderSheet open={orderOpen} onClose={() => setOrderOpen(false)} />
    </div>
  );
}
