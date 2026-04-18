"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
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
  const router = useRouter();
  const [range, setRange] = useState<Range>("7d");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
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

  const avgOverall =
    records.length > 0
      ? Math.round(records.reduce((s, r) => s + r.overall, 0) / records.length)
      : 0;
  const totalMinutes = records.reduce(
    (s, r) => s + parseInt(r.duration, 10),
    0,
  );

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
          className="mt-[18px] flex items-stretch rounded-[16px] overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,250,240,0.08) 0%, rgba(255,246,232,0.03) 100%)",
            backdropFilter: "blur(14px) saturate(140%)",
            WebkitBackdropFilter: "blur(14px) saturate(140%)",
          }}
        >
          <SummaryCell
            label="평균 점수"
            value={
              <span className="text-[#c8bcff]">
                {avgOverall}
                <span className="text-[13px] text-white/40 font-normal ml-[2px]">
                  점
                </span>
              </span>
            }
          />
          <div className="w-px self-stretch bg-white/[0.08] my-[10px]" />
          <SummaryCell
            label="누적 명상"
            value={
              <>
                {totalMinutes}
                <span className="text-[13px] text-white/40 font-normal ml-[2px]">
                  분
                </span>
              </>
            }
          />
          <div className="w-px self-stretch bg-white/[0.08] my-[10px]" />
          <SummaryCell label="완료" value={<>{records.length}</>} />
        </motion.div>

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
      </motion.div>

      <div className="relative z-10 mt-[20px] px-[20px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${range}-${typeFilter}`}
            variants={staggerContainer(0.05)}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0 }}
            className="flex flex-col gap-[10px]"
          >
            {records.map((r) => (
              <RecordCard key={r.id} record={r} />
            ))}
            {records.length === 0 && (
              <div className="py-[60px] text-center">
                <p className="text-[13px] text-white/40">
                  해당 기간에 기록이 없어요.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function SummaryCell({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex-1 flex flex-col items-center py-[14px] px-[8px]">
      <span className="text-[10.5px] text-white/50 tracking-[-0.1px]">
        {label}
      </span>
      <span className="mt-[6px] text-[22px] font-bold text-white tabular-nums leading-none tracking-[-0.6px]">
        {value}
      </span>
    </div>
  );
}

function RecordCard({ record }: { record: SessionRecord }) {
  const isSolo = record.type === "solo";
  const moodColor =
    record.mood === "rising"
      ? "#7ce28e"
      : record.mood === "resting"
        ? "#a696f2"
        : "#7cd8ff";
  const moodLabel =
    record.mood === "rising"
      ? "상승"
      : record.mood === "resting"
        ? "안정"
        : "유지";

  return (
    <motion.div
      variants={fadeSlideUp}
      whileTap={{ scale: 0.985 }}
      transition={softSpring}
      className="rounded-[18px] px-[16px] py-[14px]"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,250,240,0.06) 0%, rgba(255,246,232,0.02) 100%)",
        border: "1px solid rgba(255,255,255,0.06)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-[6px]">
          <span
            className="text-[9.5px] font-semibold px-[7px] h-[18px] rounded-full flex items-center tracking-[-0.1px]"
            style={{
              background: isSolo
                ? "rgba(200,188,255,0.18)"
                : "rgba(124,226,142,0.16)",
              color: isSolo ? "#c8bcff" : "#7ce28e",
              border: `1px solid ${isSolo ? "rgba(200,188,255,0.35)" : "rgba(124,226,142,0.3)"}`,
            }}
          >
            {isSolo ? "셀프 뇌파" : "명상"}
          </span>
          <span className="text-[10.5px] text-white/45 tracking-[0.2px]">
            {record.day} · {record.duration}
          </span>
        </div>
        <span
          className="flex items-center gap-[4px] text-[10px] font-medium px-[7px] h-[18px] rounded-full"
          style={{
            background: `${moodColor}20`,
            color: moodColor,
          }}
        >
          <span
            className="w-[4px] h-[4px] rounded-full"
            style={{ background: moodColor }}
          />
          {moodLabel}
        </span>
      </div>

      <div className="mt-[6px] flex items-start justify-between">
        <div className="flex-1 min-w-0 pr-[12px]">
          <h3 className="text-[16px] font-semibold text-white leading-[22px] tracking-[-0.3px] truncate">
            {record.title}
          </h3>
          {isSolo ? (
            record.note && (
              <p className="text-[12px] text-white/45 leading-[16px] mt-[1px] line-clamp-1">
                {record.note}
              </p>
            )
          ) : (
            <p className="text-[12px] text-white/45 leading-[16px] mt-[1px]">
              {record.teacher} 선생님
            </p>
          )}
        </div>
        <div className="flex items-baseline gap-[3px]">
          <span className="text-[28px] font-bold text-white tabular-nums leading-none tracking-[-0.8px]">
            {record.overall}
          </span>
          <span className="text-[11px] text-white/40">점</span>
        </div>
      </div>

      <div className="mt-[12px] flex items-center gap-[14px]">
        <Metric label="편안함" value={record.comfort} color="#7ce28e" />
        <Metric label="평정심" value={record.equanimity} color="#c8bcff" />
        <Metric label="명료함" value={record.clarity} color="#7cd8ff" />
      </div>
    </motion.div>
  );
}

function Metric({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex items-center gap-[6px]">
      <div
        className="w-[22px] h-[3px] rounded-full"
        style={{
          background: `linear-gradient(90deg, ${color}40 0%, ${color} ${value}%, rgba(255,255,255,0.06) ${value}%)`,
        }}
      />
      <div className="flex items-baseline gap-[2px]">
        <span className="text-[10px] text-white/50">{label}</span>
        <span
          className="text-[12px] font-semibold tabular-nums"
          style={{ color }}
        >
          {value}
        </span>
      </div>
    </div>
  );
}
