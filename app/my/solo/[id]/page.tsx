"use client";

import { use, useEffect, useMemo, useState } from "react";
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
  softSpring,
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

/**
 * Solo session analysis report — opened when the user taps a solo tile
 * in `/my/day/[date]`. Surfaces the saved averages as a full-page report
 * (not a modal) with a synthesized Mind·Body trend, axis breakdowns, and
 * the user's note.
 */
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
          <p className="text-[14px] text-white/55">
            기록을 찾을 수 없어요.
          </p>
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
            </p>
          </motion.div>

          <motion.div
            variants={fadeSlideUp}
            className="mt-[22px] rounded-[24px] p-[22px] relative overflow-hidden"
            style={{
              background:
                "linear-gradient(160deg, rgba(123,95,255,0.16) 0%, rgba(0,184,212,0.08) 100%)",
              border: "1px solid rgba(123,95,255,0.24)",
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
                  <span className="text-[16px] text-white/55 mb-[6px]">
                    점
                  </span>
                </div>
              </div>
              <MoodBadge mood={record.mood} />
            </div>
            <p className="mt-[14px] text-[13px] text-white/65 leading-[19px]">
              {encouragement(record.overall)}
            </p>
          </motion.div>

          <motion.div
            variants={fadeSlideUp}
            className="mt-[16px] rounded-[20px] p-[20px]"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] font-semibold text-white tracking-[-0.1px]">
                3지표 평균
              </span>
              <span className="text-[11px] text-white/45">
                100점 기준
              </span>
            </div>
            <div className="mt-[14px] flex items-stretch gap-[10px]">
              <MetricPill
                label="편안함"
                value={record.comfort}
                color={METRIC_COLOR.comfort}
              />
              <MetricPill
                label="평정심"
                value={record.equanimity}
                color={METRIC_COLOR.equanimity}
              />
              <MetricPill
                label="명료함"
                value={record.clarity}
                color={METRIC_COLOR.clarity}
              />
            </div>
          </motion.div>

          <motion.div
            variants={fadeSlideUp}
            className="mt-[16px] rounded-[20px] p-[20px]"
            style={{
              background: "#13111c",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <div className="flex items-baseline justify-between mb-[10px]">
              <span className="text-[13px] font-semibold text-white tracking-[-0.1px]">
                Mind · Body 변화
              </span>
              <span className="text-[10px] text-white/40">
                세션 중 추정
              </span>
            </div>
            <MindBodyChart
              overall={record.overall}
              comfort={record.comfort}
              equanimity={record.equanimity}
              clarity={record.clarity}
              duration={record.duration}
            />
          </motion.div>

          {record.note && (
            <motion.div
              variants={fadeSlideUp}
              className="mt-[16px] rounded-[20px] p-[18px]"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              <p className="text-[11px] font-semibold text-white/55 tracking-[0.3px] uppercase mb-[8px]">
                메모
              </p>
              <p className="text-[14px] text-white leading-[21px] tracking-[-0.1px]">
                {record.note}
              </p>
            </motion.div>
          )}

          <motion.div
            variants={fadeSlideUp}
            className="mt-[22px] flex gap-[10px]"
          >
            <Link
              href="/my/records"
              className="flex-1 h-[48px] rounded-[16px] flex items-center justify-center text-[13px] font-medium text-white/80"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              전체 기록 보기
            </Link>
            <button
              onClick={() =>
                window.dispatchEvent(new Event("haru:open-solo"))
              }
              className="flex-[1.3] h-[48px] rounded-[16px] flex items-center justify-center gap-[6px] text-[13px] font-semibold text-[#0b0718]"
              style={{
                background:
                  "linear-gradient(135deg, #d6c8ff 0%, #a696f2 100%)",
                boxShadow: "0 4px 14px rgba(108,72,186,0.3)",
              }}
            >
              <svg width="11" height="11" viewBox="0 0 13 13" aria-hidden>
                <path d="M3 2 L11 6.5 L3 11 Z" fill="#0b0718" />
              </svg>
              다시 측정하기
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

function MoodBadge({
  mood,
}: {
  mood: keyof typeof MOOD_COPY;
}) {
  const m = MOOD_COPY[mood] ?? MOOD_COPY.steady;
  return (
    <span
      className="flex items-center gap-[5px] h-[22px] px-[10px] rounded-full"
      style={{
        background: `${m.color}1f`,
        color: m.color,
      }}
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

function MetricPill({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div
      className="flex-1 flex flex-col items-center gap-[8px] py-[14px] rounded-[14px]"
      style={{
        background: `${color}14`,
        border: `1px solid ${color}30`,
      }}
    >
      <span className="text-[11px] text-white/70 tracking-[-0.1px]">
        {label}
      </span>
      <span
        className="text-[28px] font-bold tabular-nums leading-none tracking-[-0.6px]"
        style={{ color }}
      >
        {value}
      </span>
      <div
        className="w-[72%] h-[3px] rounded-full overflow-hidden"
        style={{ background: `${color}2f` }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, value)}%` }}
          transition={{ duration: 0.8, ease, delay: 0.2 }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  );
}

/** Synthesize a smooth 세션 중 추정 line given only the averages + duration. */
function MindBodyChart({
  overall,
  comfort,
  equanimity,
  clarity,
  duration,
}: {
  overall: number;
  comfort: number;
  equanimity: number;
  clarity: number;
  duration: string;
}) {
  const minutes = Math.max(1, parseInt(duration, 10) || 1);
  const points = useMemo(
    () => synthesize(overall, Math.min(30, Math.max(6, minutes * 3))),
    [overall, minutes],
  );

  const width = 319;
  const height = 128;
  const padY = 14;
  const min = Math.max(20, Math.min(...points) - 6);
  const max = Math.min(100, Math.max(...points) + 6);
  const range = Math.max(1, max - min);

  const pts = points.map((v, i) => ({
    x: (i / (points.length - 1)) * (width - 10) + 5,
    y: height - padY - ((v - min) / range) * (height - padY * 2),
  }));

  let d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const mx = (prev.x + cur.x) / 2;
    const my = (prev.y + cur.y) / 2;
    d += ` Q ${prev.x.toFixed(1)},${prev.y.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
  }
  d += ` T ${pts[pts.length - 1].x.toFixed(1)},${pts[pts.length - 1].y.toFixed(1)}`;
  const fill = `${d} L ${pts[pts.length - 1].x},${height} L ${pts[0].x},${height} Z`;

  return (
    <div>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible"
        aria-hidden
      >
        <defs>
          <linearGradient id="solo-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a699fc" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#a699fc" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="solo-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7b6cf6" />
            <stop offset="100%" stopColor="#e2d8ff" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((r) => (
          <line
            key={r}
            x1={5}
            x2={width - 5}
            y1={padY + (height - padY * 2) * r}
            y2={padY + (height - padY * 2) * r}
            stroke="rgba(255,255,255,0.04)"
            strokeWidth="1"
          />
        ))}
        <path d={fill} fill="url(#solo-fill)" />
        <path
          d={d}
          stroke="url(#solo-stroke)"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx={pts[pts.length - 1].x}
          cy={pts[pts.length - 1].y}
          r="8"
          fill="rgba(230,220,255,0.18)"
        />
        <circle
          cx={pts[pts.length - 1].x}
          cy={pts[pts.length - 1].y}
          r="4"
          fill="#ffffff"
        />
      </svg>
      <div className="mt-[8px] flex items-center justify-between text-[10px] text-white/40">
        <span>시작</span>
        <span>중간</span>
        <span>끝</span>
      </div>
      <div className="mt-[10px] flex items-center gap-[10px] text-[10px] text-white/55">
        <LegendDot color={METRIC_COLOR.comfort} label={`편안함 ${comfort}`} />
        <LegendDot color={METRIC_COLOR.equanimity} label={`평정심 ${equanimity}`} />
        <LegendDot color={METRIC_COLOR.clarity} label={`명료함 ${clarity}`} />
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
      <span>{label}</span>
    </span>
  );
}

function synthesize(target: number, samples: number): number[] {
  const start = Math.max(40, target - 18);
  const out: number[] = [];
  for (let i = 0; i < samples; i++) {
    const t = i / (samples - 1);
    const easeT = 1 - Math.pow(1 - t, 2.2);
    const wobble = Math.sin(i * 0.9) * 2 + (Math.random() - 0.5) * 1.6;
    const v = start + (target - start) * easeT + wobble;
    out.push(Math.round(Math.max(20, Math.min(100, v))));
  }
  out[out.length - 1] = target;
  return out;
}

function encouragement(overall: number) {
  if (overall >= 85) return "오늘의 뇌파는 아주 고요했어요. 좋은 흐름을 이어가봐요.";
  if (overall >= 70) return "안정적으로 잘 유지됐어요. 다음 세션도 비슷한 루틴을 권해요.";
  if (overall >= 55) return "조금의 흔들림이 있었지만 균형을 찾아가는 중이에요.";
  return "오늘은 마음이 바빴던 날. 짧은 호흡으로 다시 돌아와도 괜찮아요.";
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const w = WEEKDAY[d.getDay()];
  return `${d.getFullYear()}년 ${m}월 ${day}일 (${w})`;
}
