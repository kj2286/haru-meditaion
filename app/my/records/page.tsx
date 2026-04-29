"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { StatusBar } from "@/components/StatusBar";
import { IconBack } from "@/components/PlayerIcons";
import {
  ease,
  fadeSlideUp,
  iconPress,
  softSpring,
  staggerContainer,
} from "@/lib/motion";
import {
  SEED_RECORDS,
  getAllRecords,
  type RecordType,
  type SessionRecord,
} from "@/lib/records";
import {
  springMeditations,
  newMeditations,
  popularMeditations,
  mindfulnessMeditations,
} from "@/lib/data";

const MEDITATION_THUMBS: Record<string, string> = Object.fromEntries(
  [
    ...springMeditations,
    ...newMeditations,
    ...popularMeditations,
    ...mindfulnessMeditations,
  ].map((m) => [m.id, m.image]),
);
function getThumb(id?: string) {
  return id ? MEDITATION_THUMBS[id] : undefined;
}

type Range = "7d" | "30d" | "all";
type TypeFilter = "all" | RecordType;

function filterByRange(records: SessionRecord[], range: Range): SessionRecord[] {
  const now = new Date("2026-04-18");
  if (range === "all") return records;
  const limit = range === "7d" ? 7 : 30;
  return records.filter((r) => {
    const diff = (now.getTime() - new Date(r.date).getTime()) / 86400000;
    return diff <= limit;
  });
}

export default function RecordsPage() {
  return (
    <Suspense fallback={null}>
      <RecordsContent />
    </Suspense>
  );
}

function RecordsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialType = searchParams.get("type");
  const [range, setRange] = useState<Range>("7d");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>(
    initialType === "solo" || initialType === "meditation"
      ? (initialType as TypeFilter)
      : "all",
  );
  // SSR uses seed only; real data (incl. user-saved solo sessions) loads on mount
  const [all, setAll] = useState<SessionRecord[]>(SEED_RECORDS);

  useEffect(() => {
    setAll(getAllRecords());
  }, []);

  const records = useMemo(() => {
    const ranged = filterByRange(all, range);
    return typeFilter === "all"
      ? ranged
      : ranged.filter((r) => r.type === typeFilter);
  }, [all, range, typeFilter]);

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/my");
    }
  };

  const comfortPhrase = describeMetric(records, "comfort");
  const equanimityPhrase = describeMetric(records, "equanimity");
  const clarityPhrase = describeMetric(records, "clarity");

  return (
    <div className="relative mx-auto w-full max-w-[375px] bg-black min-h-screen overflow-hidden pb-[40px]">
      <div
        className="absolute top-0 left-0 right-0 h-[360px] pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse 400px 280px at 100% 0%, rgba(166,150,242,0.35) 0%, rgba(166,150,242,0) 75%)",
        }}
      />

      <StatusBar />

      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease }}
        className="relative z-10 flex items-center justify-between px-[20px] pt-[8px] pb-[12px]"
      >
        <motion.div {...iconPress}>
          <button
            onClick={handleBack}
            className="w-[24px] h-[24px] flex items-center justify-center"
            aria-label="뒤로"
          >
            <IconBack />
          </button>
        </motion.div>
        <span className="text-[11px] font-medium text-white/40 tracking-[0.4px] uppercase">
          My Records
        </span>
        <div className="w-[24px]" />
      </motion.div>

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate="show"
        className="relative z-10 px-[20px] mt-[8px]"
      >
        <motion.h1
          variants={fadeSlideUp}
          className="text-[30px] font-semibold text-white leading-[36px] tracking-[-0.8px]"
        >
          지난 기록
        </motion.h1>
        <motion.p
          variants={fadeSlideUp}
          className="text-[13px] text-white/55 leading-[18px] mt-[4px]"
        >
          꾸준히 쌓인 명상의 흔적을 돌아봐요.
        </motion.p>

        <motion.div
          variants={fadeSlideUp}
          className="mt-[18px] flex items-center gap-[8px] flex-wrap"
        >
          <div
            className="inline-flex items-center p-[3px] rounded-full"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            {(["7d", "30d", "all"] as Range[]).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className="relative px-[14px] h-[28px] rounded-full text-[11.5px] font-medium transition-colors"
                style={{
                  color:
                    range === r
                      ? "rgba(20,16,32,0.95)"
                      : "rgba(255,255,255,0.6)",
                }}
              >
                {range === r && (
                  <motion.span
                    layoutId="range-pill"
                    transition={softSpring}
                    className="absolute inset-0 rounded-full bg-white/90"
                  />
                )}
                <span className="relative z-10">
                  {r === "7d" ? "7일" : r === "30d" ? "30일" : "전체"}
                </span>
              </button>
            ))}
          </div>

          <div
            className="inline-flex items-center p-[3px] rounded-full"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            {(
              [
                { k: "all", label: "전체" },
                { k: "meditation", label: "명상" },
                { k: "solo", label: "셀프" },
              ] as { k: TypeFilter; label: string }[]
            ).map((t) => (
              <button
                key={t.k}
                onClick={() => setTypeFilter(t.k)}
                className="relative px-[12px] h-[28px] rounded-full text-[11.5px] font-medium transition-colors"
                style={{
                  color:
                    typeFilter === t.k
                      ? "rgba(20,16,32,0.95)"
                      : "rgba(255,255,255,0.6)",
                }}
              >
                {typeFilter === t.k && (
                  <motion.span
                    layoutId="type-pill"
                    transition={softSpring}
                    className="absolute inset-0 rounded-full bg-white/90"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Summary — reflects current 7d/30d/all + type filter */}
        <motion.div
          variants={fadeSlideUp}
          className="mt-[14px] flex flex-col gap-[2px] rounded-[16px] px-[16px] py-[14px]"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,250,240,0.08) 0%, rgba(255,246,232,0.03) 100%)",
            backdropFilter: "blur(14px) saturate(140%)",
            WebkitBackdropFilter: "blur(14px) saturate(140%)",
          }}
        >
          <MoodLine label="편안함" color="#7ce28e" phrase={comfortPhrase} />
          <MoodLine
            label="평정심"
            color="#c8bcff"
            phrase={equanimityPhrase}
          />
          <MoodLine label="명료함" color="#7cd8ff" phrase={clarityPhrase} />
        </motion.div>
      </motion.div>

      <div className="relative z-10 mt-[20px] px-[20px]">
        <div className="flex flex-col gap-[10px]">
          {records.map((r) => (
            <RecordCard
              key={r.id}
              record={r}
              onOpen={() => router.push(`/my/record/${r.id}`)}
            />
          ))}
          {records.length === 0 && (
            <div className="py-[60px] text-center">
              <p className="text-[13px] text-white/40">
                해당 기간에 기록이 없어요.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MoodLine({
  label,
  color,
  phrase,
}: {
  label: string;
  color: string;
  phrase: string;
}) {
  return (
    <div className="flex items-start gap-[10px] py-[8px]">
      <span
        aria-hidden
        className="mt-[6px] w-[7px] h-[7px] rounded-full shrink-0"
        style={{ background: color, boxShadow: `0 0 6px ${color}55` }}
      />
      <span
        className="text-[12px] font-semibold tracking-[-0.05px] w-[44px] shrink-0 mt-[2px]"
        style={{ color }}
      >
        {label}
      </span>
      <span className="flex-1 min-w-0 text-[13px] text-white/80 tracking-[-0.1px] leading-[20px]">
        {phrase}
      </span>
    </div>
  );
}

const METRIC_PHRASES: Record<
  "comfort" | "equanimity" | "clarity",
  Record<string, string>
> = {
  comfort: {
    "high-rising":
      "처음의 들썩임이 점점 잔잔해진 흐름이었어요. 후반엔 마음이 한결 머무는 결이 길어졌어요.",
    "high-steady":
      "마음이 자주 잔잔히 머문, 한결같이 편안한 흐름이었어요.",
    "high-declining":
      "좋은 결이 살짝 풀렸지만, 여전히 머무는 시간이 꽤 길었어요.",
    "mid-rising":
      "들썩임 사이에서 천천히 결을 찾아가는 흐름이 보였어요. 후반이 한결 부드러웠어요.",
    "mid-steady":
      "고요와 들썩임이 번갈아 오는 일정한 결이었어요.",
    "mid-declining":
      "처음엔 잔잔했지만 후반으로 갈수록 일렁임이 잦아졌어요.",
    "low-rising":
      "자주 흔들렸지만, 후반엔 살짝 결이 잡히기 시작한 흐름이었어요.",
    "low-steady":
      "마음이 꽤 자주 일렁이던 시간이었어요. 짧은 호흡으로 잠깐 머물러봐도 좋아요.",
    "low-declining":
      "점점 마음이 더 들떠가던 흐름이었어요. 잠깐 멈추는 시간이 필요해 보여요.",
  },
  equanimity: {
    "high-rising":
      "처음의 출렁임이 점점 가라앉아, 후반엔 흔들림이 적은 결이 되었어요.",
    "high-steady":
      "흔들림이 거의 없는 한결같은 중심이 이어진 시간이었어요.",
    "high-declining":
      "한결같던 결이 살짝 흔들렸지만, 큰 무게는 잘 잡혀 있었어요.",
    "mid-rising":
      "출렁임 가운데에서도 결을 잡아가는 흐름이 살짝 보였어요.",
    "mid-steady":
      "잔잔함과 흔들림이 번갈아 오는 결이었어요.",
    "mid-declining":
      "초반의 차분함이 풀려, 후반엔 자주 흔들리기도 했어요.",
    "low-rising":
      "감정이 자주 출렁였지만, 후반엔 결을 잡으려는 흐름이 보였어요.",
    "low-steady":
      "감정이 꾸준히 출렁이던 흐름이었어요. 한 박자 쉬어가도 좋아요.",
    "low-declining":
      "흔들림이 점점 잦아지는 흐름이었어요. 마음을 살짝 다독여 주세요.",
  },
  clarity: {
    "high-rising":
      "흐릿했던 시야가 점점 또렷해진 흐름이었어요. 후반의 깨어 있는 감각이 좋아 보여요.",
    "high-steady":
      "또렷한 시야가 한결같이 켜져 있던 시간이었어요.",
    "high-declining":
      "또렷함이 살짝 옅어졌지만, 시야는 여전히 깨어 있는 결이었어요.",
    "mid-rising":
      "안개 사이로 시야가 점점 트이는 흐름이었어요.",
    "mid-steady":
      "옅은 안개가 일정하게 머물던 시간이었어요.",
    "mid-declining":
      "처음의 또렷함이 후반엔 살짝 흐려졌어요.",
    "low-rising":
      "전반적으로 흐릿했지만, 후반엔 살짝 트이는 순간들이 있었어요.",
    "low-steady":
      "전반적으로 흐릿한 시야가 이어진 시간이었어요.",
    "low-declining":
      "맑던 시야가 점점 흐려지는 흐름이었어요. 휴식이 도움이 될 거예요.",
  },
};

function describeMetric(
  records: SessionRecord[],
  key: "comfort" | "equanimity" | "clarity",
): string {
  if (records.length === 0)
    return "기록이 쌓이면 흐름을 들려드릴게요.";
  if (records.length === 1)
    return "한 번의 기록이 있어요. 며칠 더 쌓이면 결의 흐름이 보일 거예요.";

  const sorted = [...records].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : 0,
  );
  const values = sorted.map((r) => r[key]);
  const avg = values.reduce((s, v) => s + v, 0) / values.length;

  const halfSize = Math.max(1, Math.floor(values.length / 2));
  const firstHalf = values.slice(0, halfSize);
  const secondHalf = values.slice(values.length - halfSize);
  const firstAvg =
    firstHalf.reduce((s, v) => s + v, 0) / firstHalf.length;
  const secondAvg =
    secondHalf.reduce((s, v) => s + v, 0) / secondHalf.length;
  const diff = secondAvg - firstAvg;

  const level: "high" | "mid" | "low" =
    avg >= 72 ? "high" : avg >= 55 ? "mid" : "low";
  const trend: "rising" | "steady" | "declining" =
    diff >= 4 ? "rising" : diff <= -4 ? "declining" : "steady";
  const bucket = `${level}-${trend}`;
  return METRIC_PHRASES[key][bucket] ?? METRIC_PHRASES[key]["mid-steady"];
}

function RecordCard({
  record,
  onOpen,
}: {
  record: SessionRecord;
  onOpen: () => void;
}) {
  const isSolo = record.type === "solo";
  const thumbnail = !isSolo ? getThumb(record.meditationId) : undefined;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease }}
      whileTap={{ scale: 0.985 }}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className="rounded-[18px] px-[14px] py-[14px] cursor-pointer"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,250,240,0.06) 0%, rgba(255,246,232,0.02) 100%)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      <div className="flex items-center gap-[12px]">
        {/* Left: thumbnail (meditation) or solo glyph */}
        <div className="shrink-0">
          {isSolo ? (
            <SoloThumb />
          ) : (
            <div
              className="w-[56px] h-[56px] rounded-[14px] overflow-hidden relative"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              {thumbnail ? (
                <img
                  src={thumbnail}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(124,226,142,0.22) 0%, rgba(124,226,142,0.06) 100%)",
                  }}
                />
              )}
            </div>
          )}
        </div>

        {/* Center: title + meta */}
        <div className="flex-1 min-w-0">
          <span className="text-[10.5px] text-white/45 tracking-[0.2px]">
            {record.day}
          </span>
          <h3 className="mt-[3px] text-[15.5px] font-semibold text-white leading-[20px] tracking-[-0.3px] truncate">
            {record.title}
          </h3>
          {isSolo ? (
            record.note && (
              <p className="text-[11.5px] text-white/45 leading-[15px] mt-[2px] line-clamp-1">
                {record.note}
              </p>
            )
          ) : (
            <p className="text-[11.5px] text-white/45 leading-[15px] mt-[2px] truncate">
              {record.teacher} 선생님
            </p>
          )}
        </div>

        {/* Right: 3-ring metric */}
        <div className="shrink-0">
          <MetricRing
            comfort={record.comfort}
            equanimity={record.equanimity}
            clarity={record.clarity}
          />
        </div>
      </div>
    </motion.div>
  );
}

function SoloThumb() {
  return (
    <div
      className="w-[58px] h-[58px] rounded-[14px] flex items-center justify-center relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, rgba(166,150,242,0.32) 0%, rgba(110,89,207,0.12) 100%)",
        border: "1px solid rgba(166,150,242,0.35)",
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 30%, rgba(200,188,255,0.4) 0%, rgba(200,188,255,0) 65%)",
        }}
      />
      <svg
        width="28"
        height="22"
        viewBox="0 0 28 22"
        fill="none"
        className="relative z-10"
        aria-hidden
      >
        <path
          d="M5 9 C5 5 8 3 14 3 C20 3 23 5 23 9"
          stroke="#e0d6ff"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="5" cy="10" r="2" fill="#e0d6ff" />
        <circle cx="23" cy="10" r="2" fill="#e0d6ff" />
        <path
          d="M5 10 L5 14 M23 10 L23 14"
          stroke="#e0d6ff"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    </div>
  );
}

function MetricRing({
  comfort,
  equanimity,
  clarity,
  size = 38,
}: {
  comfort: number;
  equanimity: number;
  clarity: number;
  size?: number;
}) {
  const cx = size / 2;
  const stroke = 3;
  const rOuter = size / 2 - stroke / 2 - 0.5;
  const rMid = rOuter - stroke - 1;
  const rInner = rMid - stroke - 1;
  const circ = (r: number) => 2 * Math.PI * r;
  const pct = (v: number) => Math.max(0.04, Math.min(1, v / 100));
  return (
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
        stroke="rgba(124,226,142,0.18)"
        strokeWidth={stroke}
        fill="none"
      />
      <circle
        cx={cx}
        cy={cx}
        r={rMid}
        stroke="rgba(200,188,255,0.18)"
        strokeWidth={stroke}
        fill="none"
      />
      <circle
        cx={cx}
        cy={cx}
        r={rInner}
        stroke="rgba(124,216,255,0.18)"
        strokeWidth={stroke}
        fill="none"
      />
      <circle
        cx={cx}
        cy={cx}
        r={rOuter}
        stroke="#7ce28e"
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={`${circ(rOuter) * pct(comfort)} ${circ(rOuter)}`}
      />
      <circle
        cx={cx}
        cy={cx}
        r={rMid}
        stroke="#c8bcff"
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={`${circ(rMid) * pct(equanimity)} ${circ(rMid)}`}
      />
      <circle
        cx={cx}
        cy={cx}
        r={rInner}
        stroke="#7cd8ff"
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={`${circ(rInner) * pct(clarity)} ${circ(rInner)}`}
      />
    </svg>
  );
}

