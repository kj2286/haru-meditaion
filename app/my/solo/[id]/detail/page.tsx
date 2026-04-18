"use client";

import { use, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { StatusBar } from "@/components/StatusBar";
import { IconBack } from "@/components/PlayerIcons";
import {
  SEED_RECORDS,
  getAllRecords,
  type SessionRecord,
} from "@/lib/records";
import { ease, fadeSlideUp, iconPress, staggerContainer } from "@/lib/motion";
import { synthesizeMetricSeries } from "../page";

function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const ampm = h < 12 ? "오전" : "오후";
  const hh = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${ampm} ${hh}:${String(m).padStart(2, "0")}`;
}

const METRIC_COLOR = {
  comfort: "#34c759",
  equanimity: "#7b5fff",
  clarity: "#00b8d4",
};

const METRICS = [
  { key: "comfort" as const, label: "편안함", color: METRIC_COLOR.comfort, offset: 1 },
  { key: "equanimity" as const, label: "평정심", color: METRIC_COLOR.equanimity, offset: 2 },
  { key: "clarity" as const, label: "명료함", color: METRIC_COLOR.clarity, offset: 3 },
];

export default function SoloDetailPage({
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

  const minutes = useMemo(
    () => Math.max(3, parseInt(record?.duration ?? "5", 10) || 5),
    [record],
  );

  const allSeries = useMemo(
    () =>
      record
        ? METRICS.map((m) =>
            synthesizeMetricSeries(record[m.key], minutes, m.offset),
          )
        : [],
    [record, minutes],
  );

  if (!record) {
    return (
      <div
        className="relative mx-auto w-full max-w-[375px] min-h-screen"
        style={{ background: "#0e0c18" }}
      >
        <StatusBar />
        <div className="px-[20px] pt-[80px] text-center">
          <p className="text-[14px] text-white/55">기록을 찾을 수 없어요.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative mx-auto w-full max-w-[375px] min-h-screen pb-[60px] overflow-hidden"
      style={{ background: "#0e0c18" }}
    >
      {/* Ambient glow */}
      <div
        aria-hidden
        className="absolute -top-[100px] left-[40px] w-[260px] h-[260px] rounded-full pointer-events-none"
        style={{ background: "rgba(123,95,255,0.18)", filter: "blur(70px)" }}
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
            onClick={() => router.back()}
            className="w-[28px] h-[28px] flex items-center justify-center"
            aria-label="뒤로"
          >
            <IconBack />
          </button>
        </motion.div>
        <span className="text-[15px] font-semibold text-white tracking-[-0.2px]">
          Mind · Body 상세
        </span>
        <span className="w-[28px]" aria-hidden />
      </motion.div>

      <motion.div
        variants={staggerContainer(0.07)}
        initial="hidden"
        animate="show"
        className="relative z-10 px-[20px]"
      >
        {/* Subtitle */}
        <motion.p
          variants={fadeSlideUp}
          className="text-[12px] text-white/45 mb-[18px]"
        >
          {record.title} · {record.duration}
          {record.startTime ? ` · 시작 ${formatTime(record.startTime)}` : ""}
        </motion.p>

        {/* Overview — all 3 lines combined */}
        <motion.div
          variants={fadeSlideUp}
          className="rounded-[18px] p-[16px] mb-[6px]"
          style={{ background: "rgba(255,255,255,0.07)", boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}
        >
          <p className="text-[12px] font-semibold text-white/65 mb-[10px]">
            전체 변화
          </p>
          <OverviewChart allSeries={allSeries} />
          <div className="flex items-center gap-[14px] mt-[10px]">
            {METRICS.map((m) => (
              <LegendDot key={m.key} color={m.color} label={m.label} />
            ))}
          </div>
        </motion.div>

        {/* Per-metric bar chart sections */}
        {METRICS.map((m, mi) => (
          <motion.div key={m.key} variants={fadeSlideUp}>
            <MetricSection
              label={m.label}
              color={m.color}
              series={allSeries[mi] ?? []}
              avg={record[m.key]}
            />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

/** Compact multi-line overview — no interaction needed here */
function OverviewChart({ allSeries }: { allSeries: number[][] }) {
  if (allSeries.length === 0) return null;
  const n = allSeries[0].length;
  const W = 335, H = 80, padX = 4, padY = 8;
  const colors = [METRIC_COLOR.comfort, METRIC_COLOR.equanimity, METRIC_COLOR.clarity];

  const xOf = (i: number) => padX + (i / (n - 1)) * (W - padX * 2);
  const yOf = (v: number) =>
    H - padY - ((v - 25) / 75) * (H - padY * 2);

  const makePath = (s: number[]) => {
    let d = `M ${xOf(0).toFixed(1)},${yOf(s[0]).toFixed(1)}`;
    for (let i = 1; i < s.length; i++) {
      const mx = (xOf(i - 1) + xOf(i)) / 2;
      d += ` C ${mx.toFixed(1)},${yOf(s[i - 1]).toFixed(1)} ${mx.toFixed(1)},${yOf(s[i]).toFixed(1)} ${xOf(i).toFixed(1)},${yOf(s[i]).toFixed(1)}`;
    }
    return d;
  };

  return (
    <svg
      width="100%"
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden
    >
      {/* Subtle grid */}
      {[0.3, 0.6].map((r) => (
        <line
          key={r}
          x1={padX} x2={W - padX}
          y1={padY + (H - padY * 2) * r}
          y2={padY + (H - padY * 2) * r}
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1"
        />
      ))}
      {allSeries.map((s, si) => (
        <path
          key={si}
          d={makePath(s)}
          stroke={colors[si]}
          strokeWidth="1.6"
          fill="none"
          opacity="0.82"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

/** Apple-Fitness-style section: header + bar chart + time axis */
function MetricSection({
  label,
  color,
  series,
  avg,
}: {
  label: string;
  color: string;
  series: number[];
  avg: number;
}) {
  const n = series.length;
  const minVal = n > 0 ? Math.min(...series) : 0;
  const maxVal = n > 0 ? Math.max(...series) : 0;

  // Responsive bar sizing
  const W = 335;
  const H = 80;
  const gap = n <= 10 ? 3 : n <= 20 ? 2 : 1;
  const barW = Math.max(3, (W - gap * (n - 1)) / n);

  // Time-axis labels: ≤7 ticks
  const labelIdxs = useMemo(() => {
    if (n <= 8) return Array.from({ length: n }, (_, i) => i);
    const step = Math.ceil((n - 1) / 6);
    const idxs: number[] = [];
    for (let i = 0; i < n; i += step) idxs.push(i);
    if (idxs[idxs.length - 1] !== n - 1) idxs.push(n - 1);
    return idxs;
  }, [n]);

  const xCenter = (i: number) => i * (barW + gap) + barW / 2;

  return (
    <div
      className="mt-[14px] rounded-[18px] p-[16px]"
      style={{ background: "rgba(255,255,255,0.055)" }}
    >
      {/* Section header */}
      <div className="flex items-baseline justify-between mb-[12px]">
        <div className="flex items-baseline gap-[8px]">
          <span
            className="text-[15px] font-semibold"
            style={{ color }}
          >
            {label}
          </span>
          <span className="text-[11.5px] text-white/50">
            평균{" "}
            <span
              className="font-bold tabular-nums"
              style={{ color }}
            >
              {avg}
            </span>
          </span>
        </div>
        <span className="text-[11px] text-white/38 tabular-nums">
          {minVal}~{maxVal}
        </span>
      </div>

      {/* Bar chart */}
      <svg
        width="100%"
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        aria-hidden
      >
        {/* Baseline */}
        <line
          x1={0} x2={W} y1={H} y2={H}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
        />
        {series.map((v, i) => {
          const barH = Math.max(2, ((v - 20) / 80) * H);
          const x = i * (barW + gap);
          // Opacity rises with value for a natural feel
          const op = 0.45 + ((v - 20) / 80) * 0.55;
          return (
            <rect
              key={i}
              x={x}
              y={H - barH}
              width={barW}
              height={barH}
              rx={Math.min(barW / 2, 2.5)}
              fill={color}
              opacity={op}
            />
          );
        })}
        {/* Avg line */}
        <line
          x1={0} x2={W}
          y1={H - ((avg - 20) / 80) * H}
          y2={H - ((avg - 20) / 80) * H}
          stroke={color}
          strokeOpacity="0.35"
          strokeWidth="1"
          strokeDasharray="4,3"
        />
      </svg>

      {/* Time axis */}
      <div className="relative h-[14px] mt-[4px]">
        {labelIdxs.map((i) => {
          const cx = xCenter(i);
          return (
            <span
              key={i}
              className="absolute text-[10px] text-white/35 tabular-nums"
              style={{
                left: `${((cx / W) * 100).toFixed(1)}%`,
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
          );
        })}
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
      <span className="text-[11px] text-white/55">{label}</span>
    </span>
  );
}
