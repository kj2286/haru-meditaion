"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { StatusBar } from "@/components/StatusBar";
import { IconBack } from "@/components/PlayerIcons";
import {
  ease,
  fadeSlideUp,
  iconPress,
  staggerContainer,
} from "@/lib/motion";

const COLOR = {
  bg: "#12111a",
  card: "#13121c",
  text: "#f3effc",
  subtext: "#ada9b6",
  green: "#9effc8",
  purple: "#a699fc",
  purpleAlt: "#aca3ff",
  brand: "#7b6cf6",
};

type TestStep = "left" | "right" | "signal" | "heart";
type TestStatus = "pending" | "checking" | "done";
type TestState = Record<TestStep, TestStatus>;

const INITIAL_TEST: TestState = {
  left: "pending",
  right: "pending",
  signal: "pending",
  heart: "pending",
};

const TEST_STEPS: { key: TestStep; label: string }[] = [
  { key: "left", label: "좌측 전극 접촉" },
  { key: "right", label: "우측 전극 접촉" },
  { key: "signal", label: "신호 안정화" },
  { key: "heart", label: "심박 동기화" },
];

export default function LinkTestPage() {
  const router = useRouter();
  const [checks, setChecks] = useState<TestState>(INITIAL_TEST);
  const [phase, setPhase] = useState<"checking" | "done">("checking");

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const t = (ms: number, fn: () => void) =>
      timers.push(setTimeout(fn, ms));

    t(250, () => setChecks((c) => ({ ...c, left: "checking" })));
    t(1200, () =>
      setChecks((c) => ({ ...c, left: "done", right: "checking" })),
    );
    t(2200, () =>
      setChecks((c) => ({ ...c, right: "done", signal: "checking" })),
    );
    t(3200, () =>
      setChecks((c) => ({ ...c, signal: "done", heart: "checking" })),
    );
    t(4200, () => setChecks((c) => ({ ...c, heart: "done" })));
    t(4900, () => setPhase("done"));

    return () => timers.forEach(clearTimeout);
  }, []);

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/my/link");
    }
  };

  const allDone = phase === "done";
  const progress =
    Object.values(checks).filter((v) => v === "done").length /
    TEST_STEPS.length;

  return (
    <div
      className="relative mx-auto w-full max-w-[375px] min-h-screen overflow-hidden"
      style={{ background: COLOR.bg }}
    >
      <StatusBar />

      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease }}
        className="relative z-10 flex items-center justify-between px-[20px] pt-[8px] pb-[8px]"
      >
        <motion.div {...iconPress}>
          <button
            onClick={handleBack}
            className="w-[28px] h-[28px] flex items-center justify-center"
            aria-label="뒤로"
          >
            <IconBack />
          </button>
        </motion.div>
        <span
          className="text-[11px] font-semibold tracking-[0.5px] uppercase"
          style={{ color: COLOR.subtext }}
        >
          연결 테스트
        </span>
        <span className="w-[28px]" aria-hidden />
      </motion.div>

      <motion.div
        variants={staggerContainer(0.07)}
        initial="hidden"
        animate="show"
        className="relative z-10 px-[20px] pt-[20px] flex flex-col items-center"
      >
        {/* Headband illustration */}
        <motion.div
          variants={fadeSlideUp}
          className="w-full rounded-[22px] py-[44px] px-[20px] flex flex-col items-center"
          style={{ background: COLOR.card }}
        >
          <TestHeadband checks={checks} allDone={allDone} />

          <p
            className="mt-[26px] text-[11px] font-bold tracking-[1.1px] uppercase"
            style={{ color: allDone ? COLOR.green : COLOR.purpleAlt }}
          >
            {allDone ? "테스트 완료" : "테스트 진행 중"}
          </p>
          <h1
            className="mt-[8px] text-[22px] font-semibold tracking-[-0.3px] text-center"
            style={{ color: COLOR.text }}
          >
            {allDone ? "완료되었습니다" : "잠시만 기다려 주세요"}
          </h1>

          <div
            className="mt-[20px] w-full h-[4px] rounded-full overflow-hidden"
            style={{ background: "#262431" }}
          >
            <motion.div
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: 0.45, ease }}
              className="h-full rounded-full"
              style={{
                background: allDone
                  ? COLOR.green
                  : `linear-gradient(90deg, ${COLOR.brand}, ${COLOR.purpleAlt})`,
              }}
            />
          </div>
        </motion.div>

        {/* Steps list */}
        <motion.div
          variants={fadeSlideUp}
          className="mt-[14px] w-full rounded-[18px] px-[18px] py-[6px]"
          style={{ background: COLOR.card }}
        >
          {TEST_STEPS.map((s, i) => (
            <TestRow
              key={s.key}
              label={s.label}
              status={checks[s.key]}
              last={i === TEST_STEPS.length - 1}
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}

function TestHeadband({
  checks,
  allDone,
}: {
  checks: TestState;
  allDone: boolean;
}) {
  return (
    <svg
      width="200"
      height="130"
      viewBox="0 0 200 130"
      fill="none"
      aria-hidden
    >
      {allDone && (
        <motion.circle
          cx="100"
          cy="80"
          r="58"
          fill="none"
          stroke={COLOR.green}
          strokeWidth="1"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: [0, 0.4, 0], scale: [0.9, 1.4, 1.4] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
      )}
      <path
        d="M30 80 C30 38 60 16 100 16 C140 16 170 38 170 80"
        stroke={allDone ? COLOR.green : "rgba(200,188,255,0.55)"}
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse
        cx="100"
        cy="84"
        rx="44"
        ry="22"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1"
        fill="rgba(255,255,255,0.03)"
      />
      <ElectrodeNode cx={30} cy={80} status={checks.left} />
      <ElectrodeNode cx={170} cy={80} status={checks.right} />
      <SignalDots status={checks.signal} />
      <HeartCheck status={checks.heart} />
    </svg>
  );
}

function ElectrodeNode({
  cx,
  cy,
  status,
}: {
  cx: number;
  cy: number;
  status: TestStatus;
}) {
  const color =
    status === "done"
      ? COLOR.green
      : status === "checking"
        ? COLOR.purpleAlt
        : "rgba(255,255,255,0.2)";
  const pulse = status === "checking";
  return (
    <g>
      {pulse && (
        <motion.circle
          cx={cx}
          cy={cy}
          r="6"
          fill={color}
          initial={{ opacity: 0.5, scale: 1 }}
          animate={{ opacity: [0.5, 0, 0.5], scale: [1, 2, 1] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
      )}
      <circle cx={cx} cy={cy} r="6" fill={color} opacity="0.95" />
      {status === "done" && (
        <path
          d={`M${cx - 3} ${cy} L${cx - 0.5} ${cy + 2.5} L${cx + 3.5} ${cy - 2.5}`}
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )}
    </g>
  );
}

function SignalDots({ status }: { status: TestStatus }) {
  const active = status !== "pending";
  const done = status === "done";
  const color = done
    ? COLOR.green
    : active
      ? COLOR.purpleAlt
      : "rgba(255,255,255,0.18)";
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          cx={100 + (i - 1) * 14}
          cy={42}
          r="2.6"
          fill={color}
          initial={{ opacity: 0.3 }}
          animate={
            status === "checking"
              ? { opacity: [0.3, 1, 0.3] }
              : { opacity: done ? 1 : 0.3 }
          }
          transition={{
            duration: 1,
            repeat: status === "checking" ? Infinity : 0,
            delay: i * 0.18,
          }}
        />
      ))}
    </g>
  );
}

function HeartCheck({ status }: { status: TestStatus }) {
  const active = status !== "pending";
  const done = status === "done";
  const color = done
    ? COLOR.green
    : active
      ? COLOR.purpleAlt
      : "rgba(255,255,255,0.2)";
  return (
    <motion.path
      d="M100 92 C 96 88, 92 89, 92 93 C 92 97, 100 102, 100 102 C 100 102, 108 97, 108 93 C 108 89, 104 88, 100 92 Z"
      fill={color}
      animate={status === "checking" ? { scale: [1, 1.18, 1] } : { scale: 1 }}
      transition={{
        duration: 0.6,
        repeat: status === "checking" ? Infinity : 0,
      }}
      style={{ transformOrigin: "100px 96px" }}
    />
  );
}

function TestRow({
  label,
  status,
  last,
}: {
  label: string;
  status: TestStatus;
  last?: boolean;
}) {
  const color =
    status === "done"
      ? COLOR.green
      : status === "checking"
        ? COLOR.purpleAlt
        : COLOR.subtext;
  const valueLabel =
    status === "done" ? "완료" : status === "checking" ? "확인 중" : "대기";

  return (
    <div
      className="flex items-center justify-between py-[12px]"
      style={{
        borderBottom: last ? "none" : "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <span className="text-[13px]" style={{ color: COLOR.text }}>
        {label}
      </span>
      <div className="flex items-center gap-[8px]">
        {status === "checking" && (
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="block w-[12px] h-[12px] rounded-full"
            style={{
              border: "2px solid rgba(166,150,242,0.25)",
              borderTopColor: COLOR.purpleAlt,
            }}
          />
        )}
        {status === "done" && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path
              d="M2 6.5 L5 9 L10 3"
              stroke={COLOR.green}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        )}
        <span
          className="text-[12.5px] font-semibold tabular-nums tracking-[-0.1px]"
          style={{ color }}
        >
          {valueLabel}
        </span>
      </div>
    </div>
  );
}
