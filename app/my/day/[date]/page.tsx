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
          {dayRecords.length === 0 && (
            <p className="mt-[4px] text-[13px] text-white/55 leading-[18px]">
              이 날은 기록이 없어요.
            </p>
          )}
        </motion.div>

        {meditationRecords.length > 0 && (
          <motion.section variants={fadeSlideUp} className="mt-[4px]">
            <SectionHeading label="본 명상" />
            <div className="flex flex-col gap-[10px] mt-[14px]">
              {meditationRecords.map((r, i) => (
                <MeditationRow key={r.id} r={r} index={i + 1} />
              ))}
            </div>
          </motion.section>
        )}

        {soloRecords.length > 0 && (
          <motion.section
            variants={fadeSlideUp}
            className={meditationRecords.length > 0 ? "mt-[36px]" : ""}
          >
            <SectionHeading label="셀프 뇌파 세션" />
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

function SectionHeading({ label }: { label: string }) {
  return (
    <h2 className="text-[17px] font-semibold text-white tracking-[-0.2px]">
      {label}
    </h2>
  );
}

function MeditationRow({ r, index }: { r: SessionRecord; index: number }) {
  const avatar =
    (r.teacher && TEACHER_AVATAR[r.teacher]) || assets.teacherAvatar;
  const href = `/my/record/${r.id}`;
  return (
    <motion.div
      variants={fadeSlideUp}
      whileTap={{ scale: 0.985 }}
      transition={softSpring}
    >
      <Link
        href={href}
        aria-label={`${r.title} 측정 기록 보기`}
        className="flex items-center gap-[12px] rounded-[16px] px-[14px] py-[12px]"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.01) 100%)",
        }}
      >
        {/* Left: clean teacher portrait (no ring overlay) */}
        <div
          className="w-[52px] h-[52px] rounded-full overflow-hidden shrink-0 relative"
          style={{
            boxShadow:
              "0 2px 8px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.08)",
          }}
        >
          <img
            src={avatar}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        {/* Center: LINK chip + title + meta */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-[6px]">
            <span
              className="flex items-center gap-[4px] h-[18px] px-[7px] rounded-full shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, rgba(166,150,242,0.32) 0%, rgba(166,150,242,0.08) 100%)",
              }}
            >
              <span
                className="w-[5px] h-[5px] rounded-full bg-[#9effc8]"
                style={{ boxShadow: "0 0 4px rgba(158,255,200,0.7)" }}
              />
              <span className="text-[9px] font-bold text-white tracking-[0.2px]">
                LINK
              </span>
            </span>
          </div>
          <p className="mt-[4px] text-[14.5px] font-semibold text-white leading-[19px] tracking-[-0.2px] truncate">
            {index}. {r.title}
          </p>
          <p className="text-[11.5px] text-white/50 leading-[16px] mt-[2px] truncate">
            하루명상 · {r.duration}
            {r.teacher ? ` · ${r.teacher}` : ""}
          </p>
        </div>

        {/* Right: tiny metric ring + chevron */}
        <div className="flex items-center gap-[6px] shrink-0">
          <MeditationRingFrame
            size={32}
            comfort={r.comfort}
            equanimity={r.equanimity}
            clarity={r.clarity}
          />
          <svg width="10" height="14" viewBox="0 0 10 14" aria-hidden>
            <path
              d="M2 2 L8 7 L2 12"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </Link>
    </motion.div>
  );
}

/**
 * Concentric rings drawn around a center slot — used to wrap the teacher
 * portrait so the meditation thumbnail visually signals "LINK으로 측정함".
 */
function MeditationRingFrame({
  size = 116,
  comfort,
  equanimity,
  clarity,
  children,
}: {
  size?: number;
  comfort: number;
  equanimity: number;
  clarity: number;
  children?: React.ReactNode;
}) {
  const cx = size / 2;
  const stroke = Math.max(3, size * 0.04);
  // Outer ring sits just inside the bounding box; rings step inward.
  const rOuter = size / 2 - stroke / 2 - 2;
  const step = stroke + 1.5;
  const rings = [
    { r: rOuter, value: comfort, color: SOFT_METRIC_COLOR.comfort },
    { r: rOuter - step, value: equanimity, color: SOFT_METRIC_COLOR.equanimity },
    { r: rOuter - step * 2, value: clarity, color: SOFT_METRIC_COLOR.clarity },
  ];
  const arc = (r: number, value: number) => {
    const c = 2 * Math.PI * r;
    return { dash: (c * Math.min(100, Math.max(0, value))) / 100, total: c };
  };
  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0 -rotate-90"
        aria-hidden
        style={{
          filter:
            "drop-shadow(0 0 5px rgba(191,178,255,0.28)) drop-shadow(0 0 10px rgba(143,217,239,0.16))",
        }}
      >
        {rings.map((ring) => {
          const { dash, total } = arc(ring.r, ring.value);
          return (
            <g key={ring.r}>
              <circle
                cx={cx}
                cy={cx}
                r={ring.r}
                stroke={`${ring.color}1f`}
                strokeWidth={stroke}
                fill="none"
              />
              <circle
                cx={cx}
                cy={cx}
                r={ring.r}
                stroke={ring.color}
                strokeOpacity="0.9"
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={`${dash} ${total}`}
                fill="none"
              />
            </g>
          );
        })}
      </svg>
      {children}
    </div>
  );
}

function SoloTile({ r }: { r: SessionRecord }) {
  const href = `/my/record/${r.id}`;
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
          background: "linear-gradient(160deg, #1c172b 0%, #100c1c 100%)",
        }}
      >
        <SoloDreamRings
          comfort={r.comfort}
          equanimity={r.equanimity}
          clarity={r.clarity}
        />
      </Link>
      <Link href={href} className="mt-[10px] block">
        <p className="text-[14px] font-semibold text-white leading-[18px] tracking-[-0.2px] line-clamp-2">
          {r.title}
        </p>
        <p className="text-[11.5px] text-white/50 leading-[16px] mt-[2px]">
          {r.duration}{r.note ? ` · ${r.note}` : ""}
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
