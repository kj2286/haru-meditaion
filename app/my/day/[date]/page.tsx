"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { StatusBar } from "@/components/StatusBar";
import { BottomNav } from "@/components/BottomNav";
import { IconBack } from "@/components/PlayerIcons";
import {
  SEED_RECORDS,
  getAllRecords,
  type SessionRecord,
} from "@/lib/records";
import { assets } from "@/lib/data";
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

// Softer palette used inside the dreamy solo thumbnail — same hues,
// lower saturation so the rings feel atmospheric rather than loud.
const SOFT_METRIC_COLOR = {
  comfort: "#9fe2b2",
  equanimity: "#bfb2ff",
  clarity: "#a3dcee",
};

const WEEKDAY = ["일", "월", "화", "수", "목", "금", "토"] as const;

/** Map known teacher names onto the available Figma teacher avatars. */
const TEACHER_AVATAR: Record<string, string> = {
  이정은: assets.teacher1,
  김주환: assets.teacher2,
  장진영: assets.teacher3,
};

/**
 * Day detail — landed on when the user taps a ring in the /my calendar.
 * Shows the day's records as a thumbnail grid (2-up), matching the
 * "본 명상" detail layout referenced in the design brief.
 */
export default function DayDetailPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = use(params);
  const router = useRouter();
  const [records, setRecords] = useState<SessionRecord[]>(SEED_RECORDS);

  useEffect(() => {
    setRecords(getAllRecords());
  }, []);

  const dayRecords = useMemo(
    () => records.filter((r) => r.date === date),
    [records, date],
  );

  const meditationRecords = dayRecords.filter((r) => r.type === "meditation");
  const soloRecords = dayRecords.filter((r) => r.type === "solo");

  const heading = useMemo(() => formatHeading(date), [date]);

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/my");
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-[375px] min-h-screen bg-black pb-[120px] overflow-hidden">
      <div
        aria-hidden
        className="absolute top-0 left-0 right-0 h-[260px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 420px 260px at 50% 0%, rgba(110,89,207,0.45) 0%, rgba(110,89,207,0) 70%)",
        }}
      />

      <StatusBar />

      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease }}
        className="relative z-10 flex items-center justify-between px-[16px] pt-[8px] pb-[14px]"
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
        <p className="text-[17px] font-semibold text-white tracking-[-0.2px]">
          {heading.shortDate}
        </p>
        <span className="w-[28px]" aria-hidden />
      </motion.div>

      <motion.div
        variants={staggerContainer(0.07)}
        initial="hidden"
        animate="show"
        className="relative z-10 px-[16px]"
      >
        <motion.div variants={fadeSlideUp} className="mb-[20px]">
          <p className="text-[12px] text-white/50 tracking-[0.3px] uppercase font-medium">
            Daily
          </p>
          <h1 className="mt-[2px] text-[26px] font-bold text-white leading-[32px] tracking-[-0.5px]">
            {heading.korean}
          </h1>
          <p className="mt-[4px] text-[13px] text-white/55 leading-[18px]">
            {dayRecords.length === 0
              ? "이 날은 기록이 없어요."
              : `명상 ${meditationRecords.length}건 · 셀프 ${soloRecords.length}건`}
          </p>
        </motion.div>

        {meditationRecords.length > 0 && (
          <motion.section variants={fadeSlideUp} className="mt-[4px]">
            <SectionHeading label="본 명상" count={meditationRecords.length} />
            <div className="grid grid-cols-2 gap-x-[11px] gap-y-[22px] mt-[14px]">
              {meditationRecords.map((r, i) => (
                <MeditationTile key={r.id} r={r} index={i + 1} />
              ))}
            </div>
          </motion.section>
        )}

        {soloRecords.length > 0 && (
          <motion.section
            variants={fadeSlideUp}
            className={meditationRecords.length > 0 ? "mt-[36px]" : ""}
          >
            <SectionHeading label="셀프 뇌파 세션" count={soloRecords.length} />
            <div className="grid grid-cols-2 gap-x-[11px] gap-y-[22px] mt-[14px]">
              {soloRecords.map((r) => (
                <SoloTile key={r.id} r={r} />
              ))}
            </div>
          </motion.section>
        )}
      </motion.div>

      <BottomNav />
    </div>
  );
}

function SectionHeading({ label, count }: { label: string; count: number }) {
  return (
    <div className="flex items-baseline justify-between">
      <h2 className="text-[17px] font-semibold text-white tracking-[-0.2px]">
        {label}
      </h2>
      <span className="text-[12px] text-white/45 tabular-nums">
        {count}건
      </span>
    </div>
  );
}

function MeditationTile({ r, index }: { r: SessionRecord; index: number }) {
  const avatar =
    (r.teacher && TEACHER_AVATAR[r.teacher]) || assets.teacherAvatar;
  const href = `/meditation/${r.meditationId ?? "s1"}`;
  return (
    <motion.div
      variants={fadeSlideUp}
      whileTap={{ scale: 0.985 }}
      transition={softSpring}
      className="flex flex-col"
    >
      <Link
        href={href}
        aria-label={`${r.title} 재생`}
        className="relative w-full aspect-[1/1] rounded-[14px] overflow-hidden block"
        style={{
          background:
            "linear-gradient(160deg, #3a3550 0%, #1c1829 70%, #181624 100%)",
        }}
      >
        {/* Teacher avatar — circular framed portrait */}
        <div
          className="absolute inset-[14%] rounded-full overflow-hidden"
          style={{
            boxShadow:
              "0 4px 18px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.08)",
          }}
        >
          <img
            src={avatar}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
        {/* Play triangle chip */}
        <div className="absolute bottom-[8px] left-[8px] flex items-center justify-center w-[24px] h-[24px] rounded-full bg-black/55">
          <svg width="10" height="10" viewBox="0 0 14 14" fill="none">
            <path d="M3 2 L11 7 L3 12 Z" fill="white" />
          </svg>
        </div>
        {/* Score badge */}
        <div
          className="absolute top-[8px] right-[8px] flex items-center gap-[3px] h-[20px] px-[7px] rounded-full"
          style={{
            background: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(6px)",
          }}
        >
          <span className="text-[10px] font-bold text-white tabular-nums">
            {r.overall}
          </span>
          <span className="text-[9px] text-white/60">점</span>
        </div>
      </Link>
      <Link href={href} className="mt-[10px] block">
        <p className="text-[14px] font-semibold text-white leading-[18px] tracking-[-0.2px] line-clamp-2">
          {index}. {r.title}
        </p>
        <p className="text-[11.5px] text-white/50 leading-[16px] mt-[2px]">
          하루명상 · {r.duration}
          {r.teacher ? ` · ${r.teacher}` : ""}
        </p>
      </Link>
    </motion.div>
  );
}

function SoloTile({ r }: { r: SessionRecord }) {
  const href = `/my/solo/${r.id}`;
  return (
    <motion.div
      variants={fadeSlideUp}
      whileTap={{ scale: 0.985 }}
      transition={softSpring}
      className="flex flex-col"
    >
      <Link
        href={href}
        aria-label={`${r.title} 분석 리포트 보기`}
        className="relative w-full aspect-[1/1] rounded-[14px] overflow-hidden block"
        style={{
          background:
            "linear-gradient(160deg, #1c172b 0%, #100c1c 100%)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <SoloDreamRings
          comfort={r.comfort}
          equanimity={r.equanimity}
          clarity={r.clarity}
        />
        <div className="absolute top-[8px] left-[8px] flex items-center gap-[3px] h-[18px] px-[6px] rounded-full z-20"
          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <span className="text-[9px] font-bold tracking-[0.4px] uppercase text-white/70">Solo</span>
        </div>
        <div
          className="absolute top-[8px] right-[8px] flex items-center gap-[3px] h-[20px] px-[7px] rounded-full z-20"
          style={{
            background: "rgba(0,0,0,0.35)",
            backdropFilter: "blur(6px)",
          }}
        >
          <span className="text-[10px] font-bold text-white/90 tabular-nums">
            {r.overall}
          </span>
          <span className="text-[9px] text-white/55">점</span>
        </div>
      </Link>
      <Link href={href} className="mt-[10px] block">
        <p className="text-[14px] font-semibold text-white leading-[18px] tracking-[-0.2px] line-clamp-2">
          {r.title}
        </p>
        <p className="text-[11.5px] text-white/50 leading-[16px] mt-[2px]">
          셀프 세션 · {r.duration}
          {r.note ? ` · ${r.note}` : ""}
        </p>
      </Link>
    </motion.div>
  );
}

/**
 * Dreamy concentric-ring thumbnail for solo sessions.
 *
 * Design notes:
 *  - 3 concentric SVG arcs (Apple-Watch style) — outer=편안함, mid=평정심, inner=명료함.
 *  - Soft desaturated palette (SOFT_METRIC_COLOR) so the tile doesn't compete
 *    with the meditation thumbnail next to it.
 *  - Ethereal mask: a radial highlight glow + a vertical vignette gradient on
 *    top of the rings for a "hazy / 몽환" feel.
 *  - Compact: rings rendered at ~88px inside the ~152px tile so plenty of
 *    ambient space is left around the halo.
 */
function SoloDreamRings({
  comfort,
  equanimity,
  clarity,
}: {
  comfort: number;
  equanimity: number;
  clarity: number;
}) {
  const size = 88;
  const stroke = 7;
  const cx = size / 2;
  const rings = [
    { r: 36, value: comfort, color: SOFT_METRIC_COLOR.comfort },
    { r: 26, value: equanimity, color: SOFT_METRIC_COLOR.equanimity },
    { r: 16, value: clarity, color: SOFT_METRIC_COLOR.clarity },
  ];
  const arc = (r: number, value: number) => {
    const c = 2 * Math.PI * r;
    return { dash: (c * Math.min(100, Math.max(0, value))) / 100, total: c };
  };

  return (
    <>
      {/* Soft ambient halo from upper-left */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 28% 26%, rgba(191,178,255,0.28) 0%, rgba(143,217,239,0.12) 38%, rgba(16,12,28,0) 70%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 70% 100%, rgba(159,226,178,0.18) 0%, rgba(16,12,28,0) 70%)",
        }}
      />

      {/* Rings (centered, compact) */}
      <div className="absolute inset-0 flex items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-hidden
          style={{
            filter:
              "drop-shadow(0 0 10px rgba(191,178,255,0.35)) drop-shadow(0 0 20px rgba(143,217,239,0.2))",
          }}
        >
          {rings.map((ring) => {
            const { dash, total } = arc(ring.r, ring.value);
            return (
              <g key={ring.r}>
                {/* track */}
                <circle
                  cx={cx}
                  cy={cx}
                  r={ring.r}
                  stroke={`${ring.color}22`}
                  strokeWidth={stroke}
                  fill="none"
                />
                {/* progress */}
                <circle
                  cx={cx}
                  cy={cx}
                  r={ring.r}
                  stroke={ring.color}
                  strokeOpacity="0.85"
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={`${dash} ${total}`}
                  fill="none"
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Ethereal veil — top highlight + bottom fade for a dreamy vignette */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(16,12,28,0) 35%, rgba(16,12,28,0.45) 100%)",
          mixBlendMode: "soft-light",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(16,12,28,0) 60%, rgba(16,12,28,0.55) 100%)",
        }}
      />
    </>
  );
}

function formatHeading(iso: string) {
  const parts = iso.split("-");
  const y = parts[0] ?? "";
  const m = parseInt(parts[1] ?? "0", 10);
  const d = parseInt(parts[2] ?? "0", 10);
  const dt = new Date(iso);
  const w = WEEKDAY[dt.getDay()] ?? "";
  return {
    shortDate: `${y}-${m}-${d}`,
    korean: `${m}월 ${d}일 (${w})`,
  };
}
