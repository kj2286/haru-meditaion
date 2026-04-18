"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { StatusBar } from "@/components/StatusBar";
import { BottomNav } from "@/components/BottomNav";
import { assets } from "@/lib/data";
import { ease, softSpring } from "@/lib/motion";

type DayStatus = "done" | "done-bt" | "current" | "locked";

type Day = { label: string; status: DayStatus };

type Step = {
  id: string;
  step: number;
  title: string;
  description: string;
  gradientFrom: string;
  gradientTo: string;
  illustration: string;
  participants: number;
  avatars: { name: string; image: string }[];
  locked?: boolean;
  current?: { title: string; description: string; progress: number };
  introCard?: { title: string; description: string };
  days: Day[];
};

const STEPS: Step[] = [
  {
    id: "step1",
    step: 1,
    title: "배우기 7일",
    description:
      "마음챙김의 첫걸음을 호흡과 함께 열어갑니다. 일상의 매 순간을 새롭게 받아들이는 태도를 익힐 수 있어요!",
    gradientFrom: "rgb(237, 229, 255)",
    gradientTo: "rgb(225, 209, 255)",
    illustration: "/learn/char1.svg",
    participants: 1234,
    avatars: [
      { name: "김병전", image: assets.teacher1 },
      { name: "김현지", image: assets.teacher2 },
      { name: "김민지", image: assets.teacher3 },
      { name: "이수연", image: assets.teacher4 },
    ],
    current: {
      title: "Day 2 마음챙김 명상 입문",
      description:
        "매일 나 자신을 위한 10분이 내 삶에 어떤 변화를 가져올까요? 명상을 시작한 의도를 떠올리며 호흡을 알아차려보세요.",
      progress: 28,
    },
    days: [
      { label: "Intro", status: "done-bt" },
      { label: "1", status: "done-bt" },
      { label: "2", status: "current" },
      { label: "3", status: "locked" },
      { label: "4", status: "locked" },
      { label: "5", status: "locked" },
      { label: "6", status: "locked" },
      { label: "7", status: "locked" },
    ],
  },
  {
    id: "step2",
    step: 2,
    title: "익히기 10일",
    description:
      "온화한 주의력을 바탕으로 감각과 반응을 깊이 관찰하는 여정입니다. 자극과 반응 사이의 공간을 넓혀가며 자극에 바로 반응하기보다 잠깐 멈추고 '선택'할 수 있는 여유를 길러보아요.",
    gradientFrom: "rgb(208, 169, 253)",
    gradientTo: "rgb(194, 141, 255)",
    illustration: "/learn/char2.svg",
    participants: 1234,
    avatars: [
      { name: "강남진", image: assets.teacher1 },
      { name: "김병전", image: assets.teacher2 },
      { name: "강수원", image: assets.teacher3 },
    ],
    locked: true,
    introCard: {
      title: "Intro. 기본 코스 소개",
      description: "마음챙김 명상의 핵심을 이해하고 실천해보려는 의지가 있는 분들을 위한 코스",
    },
    days: [
      { label: "Intro", status: "locked" },
      ...Array.from({ length: 10 }, (_, i) => ({
        label: String(i + 1),
        status: "locked" as DayStatus,
      })),
    ],
  },
  {
    id: "step3",
    step: 3,
    title: "체화하기 14일",
    description:
      "생각과 감정을 '관찰'할 수 있게 되면 집착과 자동반응에서 벗어날 수 있어요. 있는 그대로 바라보고, 흘려보내면 이 몸과 마음이 자유로워집니다.",
    gradientFrom: "rgb(183, 121, 255)",
    gradientTo: "rgb(143, 70, 228)",
    illustration: "/learn/char3.svg",
    participants: 1234,
    avatars: [
      { name: "강남진", image: assets.teacher1 },
      { name: "김병전", image: assets.teacher2 },
      { name: "강수원", image: assets.teacher3 },
    ],
    locked: true,
    introCard: {
      title: "Intro. 심화 코스 소개",
      description: "마음챙김 명상을 일상에서 적극 활용하고 싶은 분들을 위한 코스",
    },
    days: [
      { label: "Intro", status: "locked" },
      ...Array.from({ length: 14 }, (_, i) => ({
        label: String(i + 1),
        status: "locked" as DayStatus,
      })),
    ],
  },
];

const LINK_COUNT = 2;

export default function LearnPage() {
  return (
    <div className="relative mx-auto w-full max-w-[375px] bg-white min-h-screen overflow-hidden pb-[120px]">
      <StatusBar />

      <div className="relative z-10 flex items-center justify-between px-[16px] pt-[20px] pb-[10px]">
        <h1 className="text-[24px] font-semibold text-[#2b2743] leading-none tracking-[-0.3px]">
          마음챙김 명상 로드맵 31
        </h1>
        <div className="flex items-center gap-[12px]">
          <button aria-label="알림" className="w-[24px] h-[24px] flex items-center justify-center">
            <svg width="20" height="22" viewBox="0 0 20 22" fill="none" aria-hidden>
              <path
                d="M10 2.5a6 6 0 00-6 6v3.5l-1.5 3h15l-1.5-3V8.5a6 6 0 00-6-6z"
                stroke="#8168b2"
                strokeWidth="1.5"
                fill="none"
                strokeLinejoin="round"
              />
              <path d="M8 18a2 2 0 004 0" stroke="#8168b2" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            </svg>
          </button>
          <button aria-label="도움말" className="w-[24px] h-[24px] flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <circle cx="10" cy="10" r="8" stroke="#8168b2" strokeWidth="1.5" fill="none" />
              <path
                d="M7.5 7.5a2.5 2.5 0 115 0c0 1.5-2.5 2-2.5 3.5"
                stroke="#8168b2"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
              />
              <circle cx="10" cy="14.5" r="0.9" fill="#8168b2" />
            </svg>
          </button>
        </div>
      </div>

      <LinkCounterStrip count={LINK_COUNT} />

      {STEPS.map((step) => (
        <StepSection key={step.id} step={step} />
      ))}

      <BottomNav />
    </div>
  );
}

function LinkCounterStrip({ count }: { count: number }) {
  return (
    <div className="relative z-10 mx-[16px] mb-[8px] rounded-[14px] p-[12px] flex items-center gap-[10px]"
      style={{
        background: "linear-gradient(135deg, rgba(110,89,207,0.08) 0%, rgba(110,89,207,0.02) 100%)",
        border: "1px solid rgba(110,89,207,0.18)",
      }}
    >
      <div className="w-[32px] h-[32px] rounded-full flex items-center justify-center shrink-0"
        style={{
          background: "linear-gradient(135deg, #6e59cf 0%, #4b3a9c 100%)",
          boxShadow: "0 2px 6px rgba(110,89,207,0.3)",
        }}
      >
        <svg width="13" height="17" viewBox="0 0 13 17" fill="none" aria-hidden>
          <path
            d="M3 2L9 6L5.5 8.5L5.5 14.5L9 12L5.5 9.5L5.5 4L3 2Z"
            stroke="white"
            strokeWidth="1.2"
            fill="white"
            strokeLinejoin="round"
          />
          <path d="M3 2L4.5 3.5M3 15L4.5 13.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-[#6e59cf]/80 font-medium tracking-[-0.1px] leading-[14px]">
          LINK 착용 명상
        </p>
        <p className="text-[15px] font-bold text-[#2b2743] tracking-[-0.3px] leading-[20px]">
          지금까지{" "}
          <span className="text-[#6e59cf]">{count}회</span>{" "}
          명상했어요
        </p>
      </div>
      <div className="flex items-center gap-[5px] h-[22px] pl-[8px] pr-[10px] rounded-full"
        style={{
          background: "linear-gradient(135deg, rgba(52,199,89,0.16), rgba(52,199,89,0.06))",
          border: "1px solid rgba(52,199,89,0.35)",
        }}
      >
        <span className="w-[5px] h-[5px] rounded-full bg-[#34c759]" style={{ boxShadow: "0 0 5px rgba(52,199,89,0.6)" }} />
        <span className="text-[9.5px] font-semibold text-[#2a8b45]">연결됨</span>
      </div>
    </div>
  );
}

function StepSection({ step }: { step: Step }) {
  const [expanded, setExpanded] = useState(step.step === 1);

  return (
    <motion.div
      layout
      transition={{ layout: { duration: 0.38, ease } }}
      className="relative overflow-hidden"
      style={{
        background: `linear-gradient(170deg, ${step.gradientFrom} 0%, ${step.gradientTo} 100%)`,
      }}
    >
      <button
        onClick={() => setExpanded((e) => !e)}
        className="relative w-full px-[16px] pt-[34px] pb-[12px] flex items-start justify-between gap-[10px] text-left"
      >
        <div className="flex-1 z-10">
          <div className="flex items-center gap-[15px]">
            <span className="text-[19px] font-semibold text-[#2b2743] leading-[1.51]">
              Step {step.step}
            </span>
            <span className="h-[14px] w-px" style={{ background: "rgba(43,39,67,0.35)" }} aria-hidden />
            <span className="text-[19px] font-semibold text-[#2b2743] leading-[1.51]">
              {step.title}
            </span>
            {step.locked && !expanded && (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path d="M4 6V4.3a3 3 0 016 0V6" stroke="#2b2743" strokeWidth="1.2" fill="none" strokeLinecap="round" />
                <rect x="3" y="6" width="8" height="6" rx="1.3" stroke="#2b2743" strokeWidth="1.2" fill="none" />
              </svg>
            )}
          </div>
          <p className="mt-[12px] text-[15px] text-[#2b2743] leading-[1.5] tracking-[-0.5px] max-w-[220px] whitespace-pre-wrap">
            {step.description}
          </p>
        </div>
        <motion.svg
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: 0.3, ease }}
          width="20"
          height="20"
          viewBox="0 0 20 20"
          className="shrink-0 mt-[4px] z-10"
          aria-hidden
        >
          <path
            d="M6 8 L10 12 L14 8"
            stroke="#2b2743"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="expand"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.38, ease }}
            className="overflow-hidden"
          >
            <div className="relative px-[16px] pt-[2px] pb-[28px]">
              <p className="text-[13px] font-medium text-[#2b2743] mb-[14px] relative z-10">
                현재{" "}
                <span className="font-bold">
                  {step.participants.toLocaleString()}
                </span>
                명 참여 중
              </p>

              <div
                className="absolute right-[16px] w-[170px] h-[180px] pointer-events-none"
                style={{ top: "-10px" }}
              >
                <img
                  src={step.illustration}
                  alt=""
                  className="w-full h-full object-contain"
                  aria-hidden
                />
              </div>

              <div className="flex flex-col gap-[4px] mb-[16px] relative z-10">
                {step.avatars.map((av, i) => (
                  <div key={i} className="flex items-center gap-[8px]">
                    <div
                      className="w-[28px] h-[28px] rounded-full overflow-hidden shrink-0"
                      style={{
                        border: "1.5px solid white",
                        boxShadow: "0 1px 3px rgba(43,39,67,0.15)",
                      }}
                    >
                      <img src={av.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[13px] text-[#2b2743] tracking-[-0.2px]">
                      {av.name}
                    </span>
                  </div>
                ))}
              </div>

              {step.current && <CurrentDayCard current={step.current} />}
              {step.introCard && <IntroCard card={step.introCard} />}

              <DayGrid days={step.days} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function CurrentDayCard({
  current,
}: {
  current: { title: string; description: string; progress: number };
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1, ease }}
      className="relative rounded-[18px] p-[16px] mb-[18px]"
      style={{
        background: "rgba(255,255,255,0.75)",
        border: "1px solid rgba(255,255,255,0.9)",
        boxShadow: "0 4px 14px rgba(108,72,186,0.16)",
        backdropFilter: "blur(6px)",
      }}
    >
      <div className="flex items-start justify-between gap-[10px] mb-[6px]">
        <h3 className="text-[15px] font-bold text-[#2b2743] leading-[20px] tracking-[-0.3px]">
          {current.title}
        </h3>
        <button aria-label="목록" className="shrink-0 w-[20px] h-[20px] flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <path d="M5 4.5h9M5 8h9M5 11.5h9" stroke="#6e59cf" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="2.5" cy="4.5" r="0.7" fill="#6e59cf" />
            <circle cx="2.5" cy="8" r="0.7" fill="#6e59cf" />
            <circle cx="2.5" cy="11.5" r="0.7" fill="#6e59cf" />
          </svg>
        </button>
      </div>
      <p className="text-[12px] text-[#5a5173] leading-[17px] tracking-[-0.2px]">
        {current.description}
      </p>
      <div className="mt-[12px] h-[5px] rounded-full overflow-hidden bg-[#e9deff]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${current.progress}%` }}
          transition={{ duration: 0.8, ease, delay: 0.25 }}
          className="h-full rounded-full"
          style={{ background: "linear-gradient(90deg, #a696f2 0%, #6e59cf 100%)" }}
        />
      </div>
    </motion.div>
  );
}

function IntroCard({
  card,
}: {
  card: { title: string; description: string };
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1, ease }}
      className="relative rounded-[18px] p-[16px] mb-[18px]"
      style={{
        background: "rgba(255,255,255,0.7)",
        border: "1px solid rgba(255,255,255,0.9)",
      }}
    >
      <div className="flex items-start justify-between gap-[10px] mb-[6px]">
        <h3 className="text-[15px] font-bold text-[#2b2743] leading-[20px] tracking-[-0.3px]">
          {card.title}
        </h3>
        <button aria-label="목록" className="shrink-0 w-[20px] h-[20px] flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <path d="M5 4.5h9M5 8h9M5 11.5h9" stroke="#6e59cf" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="2.5" cy="4.5" r="0.7" fill="#6e59cf" />
            <circle cx="2.5" cy="8" r="0.7" fill="#6e59cf" />
            <circle cx="2.5" cy="11.5" r="0.7" fill="#6e59cf" />
          </svg>
        </button>
      </div>
      <p className="text-[12px] text-[#5a5173] leading-[17px] tracking-[-0.2px]">
        {card.description}
      </p>
    </motion.div>
  );
}

function DayGrid({ days }: { days: Day[] }) {
  return (
    <div className="grid grid-cols-5 gap-x-[18px] gap-y-[16px] px-[4px] mt-[4px]">
      {days.map((d, i) => (
        <DayBadge key={i} day={d} />
      ))}
    </div>
  );
}

function DayBadge({ day }: { day: Day }) {
  const isLocked = day.status === "locked";
  const isCurrent = day.status === "current";
  const isBT = day.status === "done-bt";
  const isDone = day.status === "done" || isBT;

  return (
    <div className="flex flex-col items-center gap-[4px]">
      <span
        className={`text-[11px] font-medium tracking-[-0.2px] ${
          isCurrent ? "text-[#2b2743] font-bold" : "text-[#2b2743]/65"
        }`}
      >
        {day.label}
      </span>
      <div className="relative">
        {isCurrent ? (
          <motion.div
            whileTap={{ scale: 0.93 }}
            whileHover={{ scale: 1.05 }}
            transition={softSpring}
            className="w-[48px] h-[48px] rounded-full flex items-center justify-center cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #2b2743 0%, #1a1730 100%)",
              boxShadow: "0 4px 14px rgba(43,39,67,0.35)",
            }}
            aria-label="시작"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path d="M4 2.5 L11 7 L4 11.5 Z" fill="white" />
            </svg>
          </motion.div>
        ) : isDone ? (
          <div className="relative w-[48px] h-[48px]">
            <Hexagon />
            {isBT && (
              <div
                className="absolute -top-[2px] -right-[2px] w-[16px] h-[16px] rounded-full flex items-center justify-center z-10"
                style={{ background: "white", boxShadow: "0 1px 3px rgba(43,39,67,0.18)" }}
                aria-label="LINK 착용"
              >
                <svg width="9" height="11" viewBox="0 0 7 9" fill="none" aria-hidden>
                  <path
                    d="M2 1 L5 3.3 L3 4.5 L3 7.5 L5 6.3 L3 5 L3 2.5 Z"
                    stroke="#4a90e2"
                    strokeWidth="0.7"
                    fill="#4a90e2"
                    strokeLinejoin="round"
                  />
                  <path d="M2 1 L3 2 M2 8 L3 7" stroke="#4a90e2" strokeWidth="0.7" strokeLinecap="round" />
                </svg>
              </div>
            )}
          </div>
        ) : (
          <div
            className="w-[48px] h-[48px] rounded-full flex items-center justify-center"
            style={{
              background: "rgba(255,255,255,0.5)",
              border: "1px solid rgba(255,255,255,0.85)",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path
                d="M4 6V4.3a3 3 0 016 0V6"
                stroke="#2b2743"
                strokeOpacity="0.55"
                strokeWidth="1.2"
                fill="none"
                strokeLinecap="round"
              />
              <rect
                x="3"
                y="6"
                width="8"
                height="6"
                rx="1.3"
                stroke="#2b2743"
                strokeOpacity="0.55"
                strokeWidth="1.2"
                fill="none"
              />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}

function Hexagon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden>
      <defs>
        <linearGradient id="hexGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#b6a4f6" />
          <stop offset="100%" stopColor="#7d68d6" />
        </linearGradient>
      </defs>
      <polygon
        points="24,4 42,14 42,34 24,44 6,34 6,14"
        fill="url(#hexGrad)"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth="1"
      />
      <path
        d="M17 24 L21 28 L31 18"
        stroke="white"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
