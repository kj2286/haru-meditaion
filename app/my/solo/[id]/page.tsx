"use client";

import { use, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { StatusBar } from "@/components/StatusBar";
import { IconBack } from "@/components/PlayerIcons";
import {
  SEED_RECORDS,
  getAllRecords,
  type SessionRecord,
} from "@/lib/records";
import {
  ease,
  fadeSlideUp,
  iconPress,
  staggerContainer,
} from "@/lib/motion";

const METRIC_COLOR = {
  comfort: "#34c759",
  equanimity: "#7b5fff",
  clarity: "#00b8d4",
};

const WEEKDAY = ["일", "월", "화", "수", "목", "금", "토"] as const;

const MOOD_COPY = {
  rising: { label: "상승", color: "#7ce28e" },
  resting: { label: "안정", color: "#a696f2" },
  steady: { label: "유지", color: "#7cd8ff" },
} as const;

/** Deterministic synthesis — no Math.random so values are stable across renders. */
export function synthesizeMetricSeries(
  target: number,
  minutes: number,
  offset: number,
): number[] {
  const n = minutes + 1;
  const start = Math.max(28, target - 18 - ((offset * 4) % 10));
  return Array.from({ length: n }, (_, i) => {
    if (i === n - 1) return target;
    const t = i / Math.max(1, n - 1);
    const e = 1 - Math.pow(1 - t, 2.0);
    const noise =
      Math.sin(i * 1.1 + offset) * 3.5 +
      Math.sin(i * 2.3 + offset * 1.7) * 1.5;
    return Math.round(Math.max(20, Math.min(100, start + (target - start) * e + noise)));
  });
}

export default function SoloReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [records, setRecords] = useState<SessionRecord[]>(SEED_RECORDS);

  useEffect(() => {
    setRecords(getAllRecords());
  }, []);

  const record = useMemo(
    () => records.find((r) => r.id === id && r.type === "solo"),
    [records, id],
  );

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/my");
    }
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[375px] min-h-screen overflow-hidden pb-[80px]"
      style={{ background: "#0e0c18" }}
    >
      <div
        aria-hidden
        className="absolute -top-[120px] -right-[60px] w-[280px] h-[280px] rounded-full pointer-events-none z-0"
        style={{
          background: "rgba(123,95,255,0.22)",
          filter: "blur(60px)",
        }}
      />

      <StatusBar />

      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease }}
        className="relative z-10 flex items-center justify-between px-[16px] pt-[8px] pb-[12px]"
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
        <span className="text-[11px] font-semibold tracking-[0.5px] uppercase text-white/55">
          Solo Report
        </span>
        <span className="w-[28px]" aria-hidden />
      </motion.div>

      {!record ? (
        <div className="relative z-10 px-[20px] pt-[60px] text-center">
          <p className="text-[14px] text-white/55">기록을 찾을 수 없어요.</p>
          <Link
            href="/my/records"
            className="inline-block mt-[14px] text-[13px] text-[#c8bcff]"
          >
            전체 기록 보기 →
          </Link>
        </div>
      ) : (
        <motion.div
          variants={staggerContainer(0.06)}
          initial="hidden"
          animate="show"
          className="relative z-10 px-[20px]"
        >
          <motion.div variants={fadeSlideUp}>
            <p className="text-[11px] font-medium text-white/45 tracking-[0.3px] uppercase">
              {formatDate(record.date)}
            </p>
            <h1 className="mt-[2px] text-[24px] font-bold text-white leading-[30px] tracking-[-0.4px]">
              {record.title}
            </h1>
            <p className="mt-[4px] text-[12.5px] text-white/55 leading-[18px]">
              셀프 세션 · {record.duration}
              {record.startTime ? ` · 시작 ${formatTime(record.startTime)}` : ""}
            </p>
          </motion.div>

          {/* Overall score */}
          <motion.div
            variants={fadeSlideUp}
            className="mt-[22px] rounded-[24px] p-[22px] relative overflow-hidden"
            style={{
              background:
                "linear-gradient(160deg, rgba(123,95,255,0.18) 0%, rgba(0,184,212,0.09) 100%)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.35)",
            }}
          >
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-[11px] font-medium text-white/55 tracking-[0.3px] uppercase">
                  종합 점수
                </p>
                <div className="mt-[4px] flex items-baseline gap-[4px]">
                  <span className="text-[46px] font-bold text-white leading-none tabular-nums tracking-[-1.2px]">
                    {record.overall}
                  </span>
                  <span className="text-[16px] text-white/55 mb-[6px]">점</span>
                </div>
              </div>
              <MoodBadge mood={record.mood} />
            </div>
            <p className="mt-[14px] text-[13px] text-white/65 leading-[19px]">
              {encouragement(record.overall)}
            </p>
          </motion.div>

          {/* Mind·Body 변화 — interactive multi-line chart */}
          <motion.div
            variants={fadeSlideUp}
            className="mt-[16px] rounded-[20px] p-[20px]"
            style={{
              background: "#151221",
              boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
            }}
          >
            <div className="flex items-center justify-between mb-[12px]">
              <span className="text-[13px] font-semibold text-white tracking-[-0.1px]">
                Mind · Body 변화
              </span>
              <Link
                href={`/my/solo/${id}/detail`}
                className="text-[11px] text-[#c8bcff] font-medium flex items-center gap-[2px]"
              >
                자세히보기 <span aria-hidden>›</span>
              </Link>
            </div>
            <MindBodyMultiChart
              comfort={record.comfort}
              equanimity={record.equanimity}
              clarity={record.clarity}
              duration={record.duration}
              id={id}
            />
          </motion.div>

          {/* Note */}
          {record.note && (
            <motion.div
              variants={fadeSlideUp}
              className="mt-[16px] rounded-[20px] p-[18px]"
              style={{ background: "rgba(255,255,255,0.06)" }}
            >
              <p className="text-[11px] font-semibold text-white/55 tracking-[0.3px] uppercase mb-[8px]">
                메모
              </p>
              <p className="text-[14px] text-white leading-[21px] tracking-[-0.1px]">
                {record.note}
              </p>
            </motion.div>
          )}

        </motion.div>
      )}
    </div>
  );
}

const LINES = [
  { key: "comfort" as const, label: "편안함", color: METRIC_COLOR.comfort, offset: 1 },
  { key: "equanimity" as const, label: "평정심", color: METRIC_COLOR.equanimity, offset: 2 },
  { key: "clarity" as const, label: "명료함", color: METRIC_COLOR.clarity, offset: 3 },
];

function MindBodyMultiChart({
  comfort,
  equanimity,
  clarity,
  duration,
  id,
}: {
  comfort: number;
  equanimity: number;
  clarity: number;
  duration: string;
  id: string;
}) {
  const minutes = Math.max(3, parseInt(duration, 10) || 5);

  const series = useMemo(
    () => [
      synthesizeMetricSeries(comfort, minutes, 1),
      synthesizeMetricSeries(equanimity, minutes, 2),
      synthesizeMetricSeries(clarity, minutes, 3),
    ],
    [comfort, equanimity, clarity, minutes],
  );

  const [scrubIdx, setScrubIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const W = 319, H = 120, padX = 4, padY = 10;
  const n = series[0].length;
  const minV = 25, maxV = 100;

  const xOf = (i: number) => padX + (i / (n - 1)) * (W - padX * 2);
  const yOf = (v: number) =>
    H - padY - ((v - minV) / (maxV - minV)) * (H - padY * 2);

  const makePath = (s: number[]) => {
    let d = `M ${xOf(0).toFixed(1)},${yOf(s[0]).toFixed(1)}`;
    for (let i = 1; i < s.length; i++) {
      const mx = (xOf(i - 1) + xOf(i)) / 2;
      d += ` C ${mx.toFixed(1)},${yOf(s[i - 1]).toFixed(1)} ${mx.toFixed(1)},${yOf(s[i]).toFixed(1)} ${xOf(i).toFixed(1)},${yOf(s[i]).toFixed(1)}`;
    }
    return d;
  };

  const handlePointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (W / rect.width);
    const ratio = Math.max(0, Math.min(1, (x - padX) / (W - padX * 2)));
    setScrubIdx(Math.round(ratio * (n - 1)));
  };

  // Time axis: show ≤7 labels
  const labelIdxs = useMemo(() => {
    if (n <= 8) return Array.from({ length: n }, (_, i) => i);
    const step = Math.ceil((n - 1) / 6);
    const idxs: number[] = [];
    for (let i = 0; i < n; i += step) idxs.push(i);
    if (idxs[idxs.length - 1] !== n - 1) idxs.push(n - 1);
    return idxs;
  }, [n]);

  return (
    <div>
      {/* Scrubber value row — fixed height to prevent layout shift */}
      <div className="h-[22px] mb-[8px] flex items-center gap-[6px]">
        {scrubIdx !== null ? (
          <>
            <span className="text-[11px] text-white/45 tabular-nums w-[34px]">
              {scrubIdx}:00
            </span>
            {LINES.map((l, li) => (
              <span
                key={l.key}
                className="text-[12px] font-semibold tabular-nums"
                style={{ color: l.color }}
              >
                {series[li][scrubIdx]}
              </span>
            ))}
          </>
        ) : (
          <span className="text-[10.5px] text-white/28">
            터치해서 시간대별 값을 확인하세요
          </span>
        )}
      </div>

      {/* SVG chart */}
      <svg
        ref={svgRef}
        width="100%"
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        onPointerLeave={() => setScrubIdx(null)}
        style={{ touchAction: "none", display: "block" }}
        aria-hidden
      >
        {/* Grid */}
        {[0.25, 0.5, 0.75].map((r) => (
          <line
            key={r}
            x1={padX}
            x2={W - padX}
            y1={padY + (H - padY * 2) * r}
            y2={padY + (H - padY * 2) * r}
            stroke="rgba(255,255,255,0.04)"
            strokeWidth="1"
          />
        ))}

        {/* Metric lines */}
        {LINES.map((l, li) => (
          <path
            key={l.key}
            d={makePath(series[li])}
            stroke={l.color}
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
          />
        ))}

        {/* End dots */}
        {LINES.map((l, li) => (
          <circle
            key={l.key}
            cx={xOf(n - 1)}
            cy={yOf(series[li][n - 1])}
            r="3"
            fill={l.color}
          />
        ))}

        {/* Scrub overlay */}
        {scrubIdx !== null && (
          <>
            <line
              x1={xOf(scrubIdx)}
              x2={xOf(scrubIdx)}
              y1={padY}
              y2={H - padY}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
              strokeDasharray="3,2"
            />
            {LINES.map((l, li) => (
              <circle
                key={l.key}
                cx={xOf(scrubIdx)}
                cy={yOf(series[li][scrubIdx])}
                r="4"
                fill={l.color}
                stroke="white"
                strokeWidth="1.5"
              />
            ))}
          </>
        )}
      </svg>

      {/* Time axis */}
      <div className="relative h-[14px] mt-[3px]">
        {labelIdxs.map((i) => (
          <span
            key={i}
            className="absolute text-[10px] text-white/35 tabular-nums"
            style={{
              left: `${((xOf(i) / W) * 100).toFixed(1)}%`,
              transform:
                i === 0
                  ? "none"
                  : i === n - 1
                    ? "translateX(-100%)"
                    : "translateX(-50%)",
            }}
          >
            {i}:00
          </span>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-[12px] flex items-center gap-[12px]">
        {LINES.map((l) => (
          <LegendDot key={l.key} color={l.color} label={l.label} />
        ))}
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-[4px]">
      <span
        aria-hidden
        className="w-[6px] h-[6px] rounded-full"
        style={{ background: color }}
      />
      <span className="text-[10.5px] text-white/55">{label}</span>
    </span>
  );
}

function MoodBadge({ mood }: { mood: keyof typeof MOOD_COPY }) {
  const m = MOOD_COPY[mood] ?? MOOD_COPY.steady;
  return (
    <span
      className="flex items-center gap-[5px] h-[22px] px-[10px] rounded-full"
      style={{ background: `${m.color}1f`, color: m.color }}
    >
      <span
        aria-hidden
        className="w-[5px] h-[5px] rounded-full"
        style={{ background: m.color }}
      />
      <span className="text-[11px] font-semibold tracking-[-0.1px]">
        {m.label}
      </span>
    </span>
  );
}

function encouragement(overall: number) {
  if (overall >= 85)
    return "오늘의 뇌파는 아주 고요했어요. 좋은 흐름을 이어가봐요.";
  if (overall >= 70)
    return "안정적으로 잘 유지됐어요. 다음 세션도 비슷한 루틴을 권해요.";
  if (overall >= 55)
    return "조금의 흔들림이 있었지만 균형을 찾아가는 중이에요.";
  return "오늘은 마음이 바빴던 날. 짧은 호흡으로 다시 돌아와도 괜찮아요.";
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const w = WEEKDAY[d.getDay()];
  return `${d.getFullYear()}년 ${m}월 ${day}일 (${w})`;
}

function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const ampm = h < 12 ? "오전" : "오후";
  const hh = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${ampm} ${hh}:${String(m).padStart(2, "0")}`;
}
