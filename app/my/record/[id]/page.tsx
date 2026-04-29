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
  springMeditations,
  newMeditations,
  popularMeditations,
  mindfulnessMeditations,
} from "@/lib/data";
import {
  ease,
  fadeSlideUp,
  iconPress,
  staggerContainer,
} from "@/lib/motion";

const METRIC = {
  comfort: { color: "#7ce28e", label: "편안함" },
  equanimity: { color: "#c8bcff", label: "평정심" },
  clarity: { color: "#7cd8ff", label: "명료함" },
} as const;

const WEEKDAY = ["일", "월", "화", "수", "목", "금", "토"] as const;

const MOOD_COPY = {
  rising: { label: "상승", color: "#7ce28e" },
  resting: { label: "안정", color: "#a696f2" },
  steady: { label: "유지", color: "#7cd8ff" },
} as const;

const MEDITATION_LOOKUP: Record<
  string,
  { title: string; image: string; duration: string }
> = Object.fromEntries(
  [
    ...springMeditations,
    ...newMeditations,
    ...popularMeditations,
    ...mindfulnessMeditations,
  ].map((m) => [m.id, m]),
);

/** Deterministic per-id metric series synthesis. */
function synthesizeSeries(target: number, n: number, offset: number): number[] {
  const start = Math.max(28, target - 18 - ((offset * 4) % 10));
  return Array.from({ length: n }, (_, i) => {
    if (i === n - 1) return target;
    const t = i / Math.max(1, n - 1);
    const e = 1 - Math.pow(1 - t, 2.0);
    const noise =
      Math.sin(i * 1.1 + offset) * 3.5 +
      Math.sin(i * 2.3 + offset * 1.7) * 1.5;
    return Math.round(
      Math.max(20, Math.min(100, start + (target - start) * e + noise)),
    );
  });
}

export default function RecordDetailPage({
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
    () => records.find((r) => r.id === id),
    [records, id],
  );

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/my/records");
    }
  };

  const isSolo = record?.type === "solo";
  const meditation =
    record && !isSolo && record.meditationId
      ? MEDITATION_LOOKUP[record.meditationId]
      : undefined;

  return (
    <div
      className="relative mx-auto w-full max-w-[375px] min-h-screen overflow-hidden pb-[80px]"
      style={{ background: "#0e0c18" }}
    >
      <div
        aria-hidden
        className="absolute -top-[120px] -right-[60px] w-[280px] h-[280px] rounded-full pointer-events-none z-0"
        style={{
          background: isSolo
            ? "rgba(123,95,255,0.22)"
            : "rgba(124,226,142,0.18)",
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
            type="button"
            onClick={handleBack}
            className="w-[36px] h-[36px] flex items-center justify-center -ml-[4px]"
            aria-label="뒤로"
          >
            <IconBack />
          </button>
        </motion.div>
        <span className="text-[11px] font-semibold tracking-[0.5px] uppercase text-white/55">
          {isSolo ? "Solo Record" : "LINK Record"}
        </span>
        <span className="w-[36px]" aria-hidden />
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
            <p className="text-[11px] font-medium text-white/45 tracking-[0.2px]">
              {formatDate(record.date)}
            </p>
            <h1 className="mt-[6px] text-[24px] font-bold text-white leading-[30px] tracking-[-0.4px]">
              {record.title}
            </h1>
            {!isSolo && record.teacher && (
              <p className="mt-[4px] text-[12.5px] text-white/55 leading-[18px]">
                {record.teacher} 선생님
              </p>
            )}
          </motion.div>

          {/* Meditation content card (only for LINK 명상) */}
          {!isSolo && meditation && (
            <motion.div
              variants={fadeSlideUp}
              className="mt-[20px] rounded-[20px] overflow-hidden flex items-center gap-[12px] p-[10px]"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div
                className="w-[64px] h-[64px] rounded-[14px] overflow-hidden shrink-0"
                style={{ background: "rgba(255,255,255,0.05)" }}
              >
                <img
                  src={meditation.image}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-medium text-white/45 tracking-[0.2px] uppercase">
                  Meditation
                </p>
                <p className="text-[14.5px] font-semibold text-white tracking-[-0.2px] truncate mt-[2px]">
                  {meditation.title}
                </p>
                <p className="text-[11.5px] text-white/45 mt-[1px]">
                  {meditation.duration}
                </p>
              </div>
              <Link
                href={`/meditation/${record.meditationId}`}
                className="shrink-0 text-[11px] font-semibold text-[#c8bcff] px-[10px] h-[28px] flex items-center rounded-full"
                style={{
                  background: "rgba(166,150,242,0.16)",
                  border: "1px solid rgba(166,150,242,0.3)",
                }}
              >
                다시 듣기
              </Link>
            </motion.div>
          )}

          {/* Big radial metric ring */}
          <motion.div
            variants={fadeSlideUp}
            className="mt-[20px] rounded-[24px] p-[24px] flex flex-col items-center"
            style={{
              background:
                "linear-gradient(160deg, rgba(166,150,242,0.16) 0%, rgba(124,226,142,0.07) 100%)",
              border: "1px solid rgba(255,255,255,0.05)",
              boxShadow: "0 8px 28px rgba(0,0,0,0.35)",
            }}
          >
            <p className="text-[11px] font-medium text-white/55 tracking-[0.3px] uppercase">
              측정 결과
            </p>
            <BigRing
              comfort={record.comfort}
              equanimity={record.equanimity}
              clarity={record.clarity}
            />
            <div className="mt-[18px] flex items-stretch w-full">
              <RingLegend
                color={METRIC.comfort.color}
                label="편안함"
                value={record.comfort}
              />
              <span
                aria-hidden
                className="w-px self-stretch mx-[2px] my-[8px]"
                style={{ background: "rgba(255,255,255,0.08)" }}
              />
              <RingLegend
                color={METRIC.equanimity.color}
                label="평정심"
                value={record.equanimity}
              />
              <span
                aria-hidden
                className="w-px self-stretch mx-[2px] my-[8px]"
                style={{ background: "rgba(255,255,255,0.08)" }}
              />
              <RingLegend
                color={METRIC.clarity.color}
                label="명료함"
                value={record.clarity}
              />
            </div>
          </motion.div>

          {/* Flow card */}
          <motion.div
            variants={fadeSlideUp}
            className="mt-[16px] rounded-[20px] p-[18px] flex items-start justify-between gap-[12px]"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-medium text-white/55 tracking-[0.3px] uppercase">
                흐름 한 줄
              </p>
              <p className="mt-[6px] text-[14px] text-white leading-[21px] tracking-[-0.1px]">
                {encouragement(record.mood)}
              </p>
            </div>
            <MoodBadge mood={record.mood} />
          </motion.div>

          {/* Mind·Body 변화 timeline */}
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
            <MultiLineChart
              comfort={record.comfort}
              equanimity={record.equanimity}
              clarity={record.clarity}
              duration={record.duration}
            />
          </motion.div>

          {/* Note (solo only) */}
          {isSolo && record.note && (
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

function BigRing({
  comfort,
  equanimity,
  clarity,
}: {
  comfort: number;
  equanimity: number;
  clarity: number;
}) {
  const size = 200;
  const cx = size / 2;
  const stroke = 11;
  const rOuter = size / 2 - stroke / 2 - 2;
  const rMid = rOuter - stroke - 4;
  const rInner = rMid - stroke - 4;
  const circ = (r: number) => 2 * Math.PI * r;
  const pct = (v: number) => Math.max(0.02, Math.min(1, v / 100));
  return (
    <div className="relative mt-[14px]">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden
      >
        <circle
          cx={cx}
          cy={cx}
          r={rOuter}
          stroke={`${METRIC.comfort.color}24`}
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={cx}
          cy={cx}
          r={rMid}
          stroke={`${METRIC.equanimity.color}24`}
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={cx}
          cy={cx}
          r={rInner}
          stroke={`${METRIC.clarity.color}24`}
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={cx}
          cy={cx}
          r={rOuter}
          stroke={METRIC.comfort.color}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circ(rOuter) * pct(comfort)} ${circ(rOuter)}`}
        />
        <circle
          cx={cx}
          cy={cx}
          r={rMid}
          stroke={METRIC.equanimity.color}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circ(rMid) * pct(equanimity)} ${circ(rMid)}`}
        />
        <circle
          cx={cx}
          cy={cx}
          r={rInner}
          stroke={METRIC.clarity.color}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circ(rInner) * pct(clarity)} ${circ(rInner)}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-[10px] tracking-[0.4px] uppercase font-medium text-white/45">
          Average
        </p>
        <p className="mt-[2px] text-[34px] font-bold text-white tabular-nums leading-none tracking-[-0.8px]">
          {Math.round((comfort + equanimity + clarity) / 3)}
        </p>
      </div>
    </div>
  );
}

function RingLegend({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: number;
}) {
  return (
    <div className="flex-1 flex flex-col items-center gap-[3px] py-[2px]">
      <span className="flex items-center gap-[5px]">
        <span
          aria-hidden
          className="w-[6px] h-[6px] rounded-full"
          style={{ background: color, boxShadow: `0 0 5px ${color}66` }}
        />
        <span className="text-[10.5px] text-white/55">{label}</span>
      </span>
      <span
        className="text-[18px] font-bold tabular-nums tracking-[-0.4px]"
        style={{ color }}
      >
        {value}
      </span>
    </div>
  );
}

function MultiLineChart({
  comfort,
  equanimity,
  clarity,
  duration,
}: {
  comfort: number;
  equanimity: number;
  clarity: number;
  duration: string;
}) {
  const minutes = Math.max(3, parseInt(duration, 10) || 5);
  const series = useMemo(
    () => [
      synthesizeSeries(comfort, minutes + 1, 1),
      synthesizeSeries(equanimity, minutes + 1, 2),
      synthesizeSeries(clarity, minutes + 1, 3),
    ],
    [comfort, equanimity, clarity, minutes],
  );

  const W = 319,
    H = 120,
    padX = 4,
    padY = 10;
  const n = series[0].length;
  const minV = 25,
    maxV = 100;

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

  const [scrub, setScrub] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const handlePointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (W / rect.width);
    const ratio = Math.max(0, Math.min(1, (x - padX) / (W - padX * 2)));
    setScrub(Math.round(ratio * (n - 1)));
  };

  const labelIdxs = useMemo(() => {
    if (n <= 8) return Array.from({ length: n }, (_, i) => i);
    const step = Math.ceil((n - 1) / 6);
    const idxs: number[] = [];
    for (let i = 0; i < n; i += step) idxs.push(i);
    if (idxs[idxs.length - 1] !== n - 1) idxs.push(n - 1);
    return idxs;
  }, [n]);

  const lines = [
    { color: METRIC.comfort.color, label: "편안함" },
    { color: METRIC.equanimity.color, label: "평정심" },
    { color: METRIC.clarity.color, label: "명료함" },
  ];

  return (
    <div>
      <div className="h-[22px] mb-[8px] flex items-center gap-[6px]">
        {scrub !== null ? (
          <>
            <span className="text-[11px] text-white/45 tabular-nums w-[34px]">
              {scrub}:00
            </span>
            {lines.map((l, li) => (
              <span
                key={l.label}
                className="text-[12px] font-semibold tabular-nums"
                style={{ color: l.color }}
              >
                {series[li][scrub]}
              </span>
            ))}
          </>
        ) : (
          <span className="text-[10.5px] text-white/30">
            터치해서 시간대별 값을 확인하세요
          </span>
        )}
      </div>
      <svg
        ref={svgRef}
        width="100%"
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        onPointerLeave={() => setScrub(null)}
        style={{ touchAction: "none", display: "block" }}
        aria-hidden
      >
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
        {lines.map((l, li) => (
          <path
            key={l.label}
            d={makePath(series[li])}
            stroke={l.color}
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
          />
        ))}
        {lines.map((l, li) => (
          <circle
            key={l.label}
            cx={xOf(n - 1)}
            cy={yOf(series[li][n - 1])}
            r="3"
            fill={l.color}
          />
        ))}
        {scrub !== null && (
          <>
            <line
              x1={xOf(scrub)}
              x2={xOf(scrub)}
              y1={padY}
              y2={H - padY}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
              strokeDasharray="3,2"
            />
            {lines.map((l, li) => (
              <circle
                key={l.label}
                cx={xOf(scrub)}
                cy={yOf(series[li][scrub])}
                r="4"
                fill={l.color}
                stroke="white"
                strokeWidth="1.5"
              />
            ))}
          </>
        )}
      </svg>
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
      <div className="mt-[12px] flex items-center gap-[12px]">
        {lines.map((l) => (
          <span key={l.label} className="flex items-center gap-[4px]">
            <span
              aria-hidden
              className="w-[6px] h-[6px] rounded-full"
              style={{ background: l.color }}
            />
            <span className="text-[10.5px] text-white/55">{l.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function MoodBadge({ mood }: { mood: keyof typeof MOOD_COPY }) {
  const m = MOOD_COPY[mood] ?? MOOD_COPY.steady;
  return (
    <span
      className="flex items-center gap-[5px] h-[22px] px-[10px] rounded-full shrink-0"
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

function encouragement(mood: "rising" | "steady" | "resting") {
  if (mood === "resting")
    return "마음이 아주 고요했어요. 좋은 흐름을 이어가봐요.";
  if (mood === "rising")
    return "집중이 또렷이 올라온 흐름이에요. 다음 세션도 비슷한 루틴을 권해요.";
  return "안정적으로 균형을 잡아간 시간이었어요.";
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const w = WEEKDAY[d.getDay()];
  return `${d.getFullYear()}년 ${m}월 ${day}일 (${w})`;
}

