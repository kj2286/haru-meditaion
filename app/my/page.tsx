"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { StatusBar } from "@/components/StatusBar";
import { BottomNav } from "@/components/BottomNav";
import { icons } from "@/lib/icons";
import {
  fadeSlideUp,
  iconPress,
  staggerContainer,
  softSpring,
} from "@/lib/motion";
import {
  SEED_RECORDS,
  getAllRecords,
  type SessionRecord,
} from "@/lib/records";

const METRIC_COLOR = {
  comfort: "#34c759",
  equanimity: "#7b5fff",
  clarity: "#00b8d4",
};

const MEDITATION_COLOR = {
  outer: "#b9a5ff",
  mid: "#c5b5ff",
  inner: "#d4c8ff",
};

const TODAY_KEY = "2026-04-18";
const WEEKDAY_KR = ["일", "월", "화", "수", "목", "금", "토"] as const;

// LINK band usage summary (mock — replace with real data source)
const linkBand = {
  connected: true,
  lastWornAt: "2026-04-18T03:40:00",
  lastSessionMinutes: 18,
  recordCount: 24,
};

function formatTimeAgo(iso: string) {
  const now = new Date("2026-04-18T04:20:00").getTime();
  const diff = Math.floor((now - new Date(iso).getTime()) / 60000);
  if (diff < 1) return "방금 전";
  if (diff < 60) return `${diff}분 전`;
  const h = Math.floor(diff / 60);
  if (h < 24) return `${h}시간 전`;
  const d = Math.floor(h / 24);
  return `${d}일 전`;
}

/* ------------------------------------------------------------------
 * Figma 1596:16873 — 마이 (My page)
 * Layout: dark-purple hero section (~360px) on top, off-white card
 * (#f2f2f2) begins at y=367 with rounded-[20px] top.
 * ------------------------------------------------------------------ */

const ArrowRight = ({ opacity = 0.3 }: { opacity?: number }) => (
  <span
    className="relative w-[24px] h-[24px] inline-flex items-center justify-center"
    style={{ opacity }}
  >
    <img src={icons.myArrowRight} alt="" className="w-[6px] h-[10px]" />
  </span>
);

type ActivityCard = {
  label: string;
  count: string;
  width: "narrow" | "wide";
};

const activityCards: ActivityCard[] = [
  { label: "좋아요한 명상", count: "32", width: "narrow" },
  { label: "최근 본 명상", count: "32", width: "narrow" },
  { label: "플레이리스트", count: "4", width: "wide" },
  { label: "다운로드 명상", count: "5", width: "wide" },
];

type ServiceItem = { title: string; desc?: string; new?: boolean };
const services: ServiceItem[] = [
  { title: "3가지 클래스로 듣는 명상 배우기", new: true },
  { title: "하루스페이스", new: true },
  { title: "하루를 시작하는 명상 습관 만들기" },
  { title: "하루명상과 함께하는 선생님 전체보기" },
  {
    title: "마음을 진정시키는 호흡법",
    desc: "호흡만 제대로 해도 집중력과 에너지 재충력이 돼요.",
  },
  {
    title: "싱잉볼 소리와 함께 명상하기",
    desc: "가이드 목소리 없이 원하는 시간대를 설정하여 명상해요.",
  },
];

type HelpItem = { title: string; icon: string; new?: boolean };
const helpItems: HelpItem[] = [
  { title: "공지사항", icon: icons.myHelpNoti, new: true },
  { title: "자주하는 질문", icon: icons.myHelpQuestion },
  { title: "문의하기", icon: icons.myHelpAsk },
  { title: "개인정보 처리방침", icon: icons.myHelpPersonal },
  { title: "이용약관", icon: icons.myHelpAgreement },
];

type DayCell = {
  day: number;
  dateKey?: string;
  kind: "pad" | "past" | "today" | "future";
  records: SessionRecord[];
  metrics?: { comfort: number; equanimity: number; clarity: number };
  hasSolo: boolean;
  hasMeditation: boolean;
};

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function buildMonthCells(
  year: number,
  month: number,
  todayKey: string,
  records: SessionRecord[],
): DayCell[] {
  const byDate = new Map<string, SessionRecord[]>();
  for (const r of records) {
    const list = byDate.get(r.date) ?? [];
    list.push(r);
    byDate.set(r.date, list);
  }

  const today = new Date(todayKey);
  const first = new Date(year, month - 1, 1);
  const last = new Date(year, month, 0);
  const firstDayIdx = first.getDay(); // 0=Sun

  const cells: DayCell[] = [];

  for (let i = firstDayIdx - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, -i);
    cells.push({ day: d.getDate(), kind: "pad", records: [], hasSolo: false, hasMeditation: false });
  }

  for (let i = 1; i <= last.getDate(); i++) {
    const d = new Date(year, month - 1, i);
    const key = `${year}-${pad2(month)}-${pad2(i)}`;
    const dayRecs = byDate.get(key) ?? [];
    const hasSolo = dayRecs.some((r) => r.type === "solo");
    const hasMeditation = dayRecs.some((r) => r.type === "meditation");
    // For combined days, use solo metrics; otherwise use all records
    const soloRecs = hasSolo ? dayRecs.filter((r) => r.type === "solo") : dayRecs;
    const metrics =
      soloRecs.length > 0
        ? {
            comfort: Math.round(soloRecs.reduce((s, r) => s + r.comfort, 0) / soloRecs.length),
            equanimity: Math.round(soloRecs.reduce((s, r) => s + r.equanimity, 0) / soloRecs.length),
            clarity: Math.round(soloRecs.reduce((s, r) => s + r.clarity, 0) / soloRecs.length),
          }
        : undefined;
    const kind: DayCell["kind"] =
      key === todayKey ? "today" : d.getTime() < today.getTime() ? "past" : "future";
    cells.push({ day: i, dateKey: key, kind, records: dayRecs, metrics, hasSolo, hasMeditation });
  }

  let nextDay = 1;
  while (cells.length % 7 !== 0) {
    cells.push({ day: nextDay++, kind: "pad", records: [], hasSolo: false, hasMeditation: false });
  }

  return cells;
}

function MiniRingCell({
  cell,
  onClick,
}: {
  cell: DayCell;
  onClick?: () => void;
}) {
  const isPad = cell.kind === "pad";
  const isFuture = cell.kind === "future";
  const isToday = cell.kind === "today";
  const hasData = !!cell.metrics;
  const clickable = !!cell.records.length;

  const SIZE = 28;
  const CX = SIZE / 2;
  const STROKE = 2.4;
  const R_OUTER = 12;
  const R_MID = 8;
  const R_INNER = 4;
  const circ = (r: number) => 2 * Math.PI * r;
  const pct = (v?: number) =>
    v === undefined ? 0 : Math.max(0.04, Math.min(1, v / 100));

  const dayColor = isPad
    ? "rgba(0,0,0,0.22)"
    : isFuture
      ? "rgba(0,0,0,0.35)"
      : isToday
        ? "#ffffff"
        : "rgba(0,0,0,0.78)";

  const isMeditationOnly = !cell.hasSolo && cell.hasMeditation;
  const ringColors = isMeditationOnly
    ? [MEDITATION_COLOR.outer, MEDITATION_COLOR.mid, MEDITATION_COLOR.inner]
    : [METRIC_COLOR.comfort, METRIC_COLOR.equanimity, METRIC_COLOR.clarity];

  const trackColor = (color: string) =>
    isPad ? "rgba(0,0,0,0.06)" : `${color}22`;

  return (
    <motion.button
      type="button"
      whileTap={clickable ? { scale: 0.94 } : undefined}
      transition={softSpring}
      disabled={!clickable}
      onClick={clickable ? onClick : undefined}
      className="relative flex flex-col items-center justify-end gap-[5px] w-full py-[3px]"
      style={{ cursor: clickable ? "pointer" : "default" }}
      aria-label={
        cell.dateKey
          ? `${cell.day}일${cell.records.length > 0 ? ` · 기록 ${cell.records.length}건 · 상세 보기` : ""}`
          : undefined
      }
    >
      <span className="relative flex items-center justify-center h-[18px] w-full">
        {isToday && (
          <span
            aria-hidden
            className="absolute w-[22px] h-[22px] rounded-full"
            style={{ background: "#ff3b6b" }}
          />
        )}
        <span
          className="relative text-[12px] leading-[14px] tabular-nums"
          style={{
            color: dayColor,
            fontWeight: isToday ? 700 : hasData ? 600 : 500,
          }}
        >
          {cell.day}
        </span>
      </span>

      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="-rotate-90"
        aria-hidden
      >
        <circle cx={CX} cy={CX} r={R_OUTER} stroke={trackColor(ringColors[0])} strokeWidth={STROKE} fill="none" />
        <circle cx={CX} cy={CX} r={R_MID} stroke={trackColor(ringColors[1])} strokeWidth={STROKE} fill="none" />
        <circle cx={CX} cy={CX} r={R_INNER} stroke={trackColor(ringColors[2])} strokeWidth={STROKE} fill="none" />
        {hasData && !isPad && (
          <>
            <circle
              cx={CX} cy={CX} r={R_OUTER}
              stroke={ringColors[0]} strokeWidth={STROKE} strokeLinecap="round" fill="none"
              strokeDasharray={`${circ(R_OUTER) * pct(cell.metrics!.comfort)} ${circ(R_OUTER)}`}
            />
            <circle
              cx={CX} cy={CX} r={R_MID}
              stroke={ringColors[1]} strokeWidth={STROKE} strokeLinecap="round" fill="none"
              strokeDasharray={`${circ(R_MID) * pct(cell.metrics!.equanimity)} ${circ(R_MID)}`}
            />
            <circle
              cx={CX} cy={CX} r={R_INNER}
              stroke={ringColors[2]} strokeWidth={STROKE} strokeLinecap="round" fill="none"
              strokeDasharray={`${circ(R_INNER) * pct(cell.metrics!.clarity)} ${circ(R_INNER)}`}
            />
          </>
        )}
      </svg>
    </motion.button>
  );
}

function MiniRingIcon({ colors }: { colors: [string, string, string] }) {
  const SIZE = 16, CX = 8, STROKE = 1.8;
  return (
    <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="-rotate-90" aria-hidden>
      <circle cx={CX} cy={CX} r={5.5} stroke={colors[0]} strokeWidth={STROKE} fill="none" opacity="0.9" />
      <circle cx={CX} cy={CX} r={3.5} stroke={colors[1]} strokeWidth={STROKE} fill="none" opacity="0.8" />
      <circle cx={CX} cy={CX} r={1.5} stroke={colors[2]} strokeWidth={STROKE} fill="none" opacity="0.7" />
    </svg>
  );
}

function MetricLegend() {
  return (
    <div className="flex items-center gap-[16px]">
      <div className="flex items-center gap-[5px]">
        <MiniRingIcon colors={[METRIC_COLOR.comfort, METRIC_COLOR.equanimity, METRIC_COLOR.clarity]} />
        <span className="text-[11px] font-medium text-black/65">뇌파+명상</span>
      </div>
      <div className="flex items-center gap-[5px]">
        <MiniRingIcon colors={[MEDITATION_COLOR.outer, MEDITATION_COLOR.mid, MEDITATION_COLOR.inner]} />
        <span className="text-[11px] font-medium text-black/65">명상만</span>
      </div>
    </div>
  );
}


export default function MyPage() {
  const router = useRouter();
  const [records, setRecords] = useState<SessionRecord[]>(SEED_RECORDS);

  useEffect(() => {
    setRecords(getAllRecords());
  }, []);

  const cells = useMemo(
    () => buildMonthCells(2026, 4, TODAY_KEY, records),
    [records],
  );
  const recordedDaysCount = cells.filter(
    (c) => c.kind !== "pad" && c.records.length > 0,
  ).length;

  return (
    <div className="relative mx-auto w-full max-w-[375px] min-h-screen bg-[#f2f2f2] pb-[120px] overflow-hidden">
      {/* ── Top dark purple hero background ── */}
      <div
        className="absolute top-0 left-0 w-full h-[520px] z-0"
        style={{
          background:
            "linear-gradient(180deg, rgb(80, 72, 169) 0%, rgba(92, 73, 199, 0) 94.7%), radial-gradient(ellipse 100% 80% at 100% 0%, rgba(200,138,210,0.3) 0%, rgba(200,138,210,0) 70%)",
          backgroundColor: "#000",
        }}
      />

      <div className="relative z-10">
        <StatusBar />

        {/* ── Profile row (top) ── */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="relative flex items-center justify-between px-[18.5px] pt-[12px] pr-[21px]"
        >
          <div className="flex items-center gap-[8px]">
            <div className="w-[33px] h-[33px] rounded-full overflow-hidden bg-white/10">
              <img
                src={icons.myAvatarSmall}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-[17px] font-bold text-white leading-[30px]">
              김하루
            </p>
          </div>
          <div className="flex items-center gap-[6px]">
            <motion.button {...iconPress} className="w-[36px] h-[36px]">
              <img src={icons.myAvatar} alt="" className="w-full h-full" />
            </motion.button>
            <motion.button {...iconPress} className="w-[36px] h-[36px] rounded-full overflow-hidden">
              <img src={icons.mySettingsGearCircle} alt="" className="w-full h-full" />
            </motion.button>
          </div>
        </motion.div>

        {/* ── LINK band status chip ── */}
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="relative mt-[14px] mx-[20px]"
        >
          <Link
            href="/my/link"
            aria-label="LINK 리포트 보기"
            className="flex items-center gap-[10px] h-[44px] px-[12px] rounded-[14px]"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.07) 100%)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              boxShadow: "0 2px 16px rgba(0,0,0,0.35)",
            }}
          >
            <span
              className="relative w-[26px] h-[26px] rounded-full flex items-center justify-center shrink-0"
              style={{
                background: "rgba(52,199,89,0.22)",
                boxShadow: "0 0 8px rgba(52,199,89,0.4)",
              }}
            >
              {/* Bluetooth icon */}
              <svg width="11" height="17" viewBox="0 0 11 17" fill="none" aria-hidden>
                <path
                  d="M5.5 15.5 L5.5 1.5 L9.5 5.5 L5.5 8.5 L9.5 12.5 L5.5 15.5"
                  stroke="#a0f0b6"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                className="absolute -right-[1px] -top-[1px] w-[8px] h-[8px] rounded-full bg-[#34c759]"
                style={{ boxShadow: "0 0 6px rgba(52,199,89,0.8)" }}
              />
            </span>
            <div className="flex-1 min-w-0 flex flex-col">
              <span className="text-[11px] font-medium text-white/65 leading-[14px] tracking-[-0.1px]">
                LINK 밴드 · 지금 연결됨
              </span>
              <span className="text-[13px] font-semibold text-white leading-[17px] tracking-[-0.2px]">
                {formatTimeAgo(linkBand.lastWornAt)}까지 착용 · {linkBand.lastSessionMinutes}분 세션
              </span>
            </div>
            <span
              className="shrink-0 text-[10.5px] font-semibold px-[8px] h-[22px] rounded-full flex items-center"
              style={{
                background: "rgba(255,255,255,0.12)",
                color: "rgba(255,255,255,0.9)",
              }}
            >
              기록 {linkBand.recordCount}
            </span>
            <ArrowRight opacity={0.55} />
          </Link>
        </motion.div>

        {/* ── Hero "103 연속 명상일" ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="relative flex flex-col items-center justify-center gap-[18px] mt-[40px]"
        >
          {/* Ripple rings around streak number */}
          <div className="relative flex items-center justify-center">
            <StreakRipple />
            <p className="relative text-[58px] font-bold text-white leading-none tabular-nums tracking-[-1px]">
              103
            </p>
          </div>
          <div className="flex flex-col items-center tracking-[-0.5px] text-white">
            <p className="text-[15px] leading-[20px] font-medium">연속 명상일</p>
            <p className="text-[11px] leading-[18px] opacity-60 mt-[2px]">
              현재 연속 명상일 : 1
            </p>
          </div>
        </motion.div>

        {/* ── 3-stats + CTA ── */}
        <motion.div
          variants={staggerContainer(0.05)}
          initial="hidden"
          animate="show"
          className="relative flex flex-col gap-px items-center mt-[32px] px-[20px]"
        >
          <motion.div
            variants={fadeSlideUp}
            className="flex items-center justify-center h-[81px] w-[335px] rounded-[8px]"
          >
            <Stat value="9h 54m" label="명상시간" />
            <span className="w-px h-[43px] bg-white/30 mx-[5px]" />
            <Stat value="2,445" label="함께한 하루(일)" />
            <span className="w-px h-[43px] bg-white/30 mx-[5px]" />
            <Stat value="24" label="명상한 날(일)" />
          </motion.div>

          <motion.button
            variants={fadeSlideUp}
            {...iconPress}
            className="w-[335px] px-[14px] py-[9px] rounded-[8px] border border-white/25"
            style={{
              backgroundImage:
                "linear-gradient(134deg, rgb(160, 143, 241) 23%, rgb(94, 221, 194) 112%)",
            }}
          >
            <p className="text-[15px] text-white text-center leading-[22px]">
              <span className="font-bold">마음 챙김 명상</span>
              <span>이란 무엇인가요?</span>
            </p>
          </motion.button>
        </motion.div>
      </div>

      {/* ── White card starts at ~367px ── */}
      <div className="relative z-10 mt-[50px] bg-[#f2f2f2] rounded-t-[20px] pt-[40px] pb-[40px]">
        {/* 나의 활동 */}
        <Section title="나의 활동">
          <div className="flex flex-col gap-[7px] px-[20px]">
            {[0, 2].map((start) => (
              <div key={start} className="flex gap-[7px]">
                {activityCards.slice(start, start + 2).map((card) => (
                  <motion.button
                    key={card.label}
                    whileTap={{ scale: 0.98 }}
                    transition={softSpring}
                    className="flex-1 flex items-center pl-[12px] pr-[2px] py-[18px] bg-white rounded-[8px] shadow-[0px_4px_9px_0px_rgba(0,0,0,0.04)]"
                  >
                    <span
                      className={`text-[16px] font-semibold text-black ${
                        card.width === "narrow" ? "w-[105px]" : "w-[115px]"
                      } leading-[22px] text-left`}
                    >
                      {card.label}
                    </span>
                    <span className="text-[17px] font-semibold text-[#7b61ff] leading-[22px] ml-auto">
                      {card.count}
                    </span>
                    <ArrowRight />
                  </motion.button>
                ))}
              </div>
            ))}
          </div>
        </Section>

        {/* 이번달 명상 참여 */}
        <Section title="이번달 명상 참여" titleOpacity={0.5}>
          <div className="px-[20px]">
            <div className="bg-white rounded-[16px] shadow-[0px_4px_9px_0px_rgba(0,0,0,0.04)] pt-[18px] pb-[16px] px-[14px] flex flex-col gap-[10px]">
              {/* Month title + summary */}
              <div className="flex items-baseline justify-between px-[6px]">
                <div>
                  <p className="text-[10px] font-semibold text-black/40 tracking-[0.6px] uppercase">
                    2026
                  </p>
                  <p className="text-[20px] font-bold text-black leading-[26px] tracking-[-0.3px]">
                    4월
                  </p>
                </div>
                <p className="text-[16px] font-bold text-black tabular-nums tracking-[-0.2px]">
                  {recordedDaysCount}일
                </p>
              </div>

              {/* Legend */}
              <div className="flex items-center justify-center pt-[2px] pb-[2px]">
                <MetricLegend />
              </div>

              {/* Weekday headers */}
              <div className="grid grid-cols-7 text-[11px] font-medium text-black/50">
                {WEEKDAY_KR.map((d) => (
                  <span
                    key={d}
                    className="h-[22px] flex items-center justify-center"
                  >
                    {d}
                  </span>
                ))}
              </div>

              {/* Day grid */}
              <div className="grid grid-cols-7 gap-y-[6px]">
                {cells.map((cell, i) => (
                  <div key={i} className="flex items-center justify-center">
                    <MiniRingCell
                      cell={cell}
                      onClick={
                        cell.dateKey
                          ? () => router.push(`/my/day/${cell.dateKey}`)
                          : undefined
                      }
                    />
                  </div>
                ))}
              </div>

              <p className="mt-[2px] text-[11px] text-black/40 text-center tracking-[-0.1px]">
                기록이 있는 날을 탭하면 상세 내용을 볼 수 있어요.
              </p>
            </div>
          </div>
        </Section>

        {/* 하루명상 서비스 */}
        <Section title="하루명상 서비스" titleOpacity={0.5}>
          <div className="px-[15px]">
            <div className="bg-white rounded-[8px] p-[12px] flex flex-col gap-[12px]">
              <motion.button
                whileTap={{ scale: 0.99 }}
                transition={softSpring}
                onClick={() =>
                  window.dispatchEvent(new Event("haru:open-purchase"))
                }
                className="flex items-center gap-[12px] py-[10px] text-left"
                aria-label="LINK 밴드 구매하기"
              >
                <div
                  className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center shrink-0 relative overflow-hidden"
                  style={{
                    background:
                      "linear-gradient(135deg, #7b61ff 0%, #5a46cf 100%)",
                    boxShadow: "0 4px 10px rgba(123,97,255,0.3)",
                  }}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden
                  >
                    <rect
                      x="4.5"
                      y="7.5"
                      width="15"
                      height="9"
                      rx="3"
                      stroke="white"
                      strokeWidth="1.6"
                      fill="none"
                    />
                    <path
                      d="M7 12 L9 11 L10.5 13 L12 10.2 L13.5 13.5 L15 11.6 L17 12"
                      stroke="white"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                    <rect
                      x="2"
                      y="10.5"
                      width="1.8"
                      height="3"
                      rx="0.5"
                      fill="white"
                      opacity="0.55"
                    />
                    <rect
                      x="20.2"
                      y="10.5"
                      width="1.8"
                      height="3"
                      rx="0.5"
                      fill="white"
                      opacity="0.55"
                    />
                  </svg>
                </div>
                <div className="flex flex-col gap-[2px] flex-1 min-w-0">
                  <div className="flex gap-[7px] items-center">
                    <p className="text-[17px] font-semibold text-black leading-[22px] tracking-[-0.2px]">
                      LINK 밴드 구매하기
                    </p>
                    <span className="text-[#7b61ff] text-[9.6px] font-bold py-[4px]">
                      NEW
                    </span>
                  </div>
                  <p className="text-[12.5px] text-black/55 leading-[16px] tracking-[-0.1px]">
                    뇌파 측정 웨어러블 · 집에서 바로 측정
                  </p>
                </div>
                <ArrowRight />
              </motion.button>
              <div className="h-px bg-black/5 mx-[6px]" aria-hidden />

              {services.map((svc) => (
                <motion.button
                  key={svc.title}
                  whileTap={{ scale: 0.99 }}
                  transition={softSpring}
                  className="flex items-center gap-[5px] py-[14px] text-left"
                >
                  <div className="flex flex-col gap-[4px] w-[288px]">
                    <div className="flex gap-[7px] items-start">
                      <p className="text-[17px] font-medium text-black leading-[22px]">
                        {svc.title}
                      </p>
                      {svc.new && (
                        <span className="text-[#e180ff] text-[9.6px] font-bold py-[4px]">
                          NEW
                        </span>
                      )}
                    </div>
                    {svc.desc && (
                      <p className="text-[13px] text-black opacity-60 leading-[20px] w-full">
                        {svc.desc}
                      </p>
                    )}
                  </div>
                  <ArrowRight />
                </motion.button>
              ))}
            </div>
          </div>
        </Section>

        {/* 도움말 */}
        <Section title="도움말" titleOpacity={0.5}>
          <div className="px-[15px]">
            <div className="bg-white rounded-[8px] p-[12px] flex flex-col gap-[12px]">
              {helpItems.map((item) => (
                <motion.button
                  key={item.title}
                  whileTap={{ scale: 0.99 }}
                  transition={softSpring}
                  className="flex items-center gap-[5px] py-[14px] text-left"
                >
                  <div className="flex flex-col gap-[4px] w-[288px]">
                    <div className="flex gap-[7px] items-center">
                      <img src={item.icon} alt="" className="w-[24px] h-[24px]" />
                      <p className="text-[17px] font-medium text-black leading-[22px]">
                        {item.title}
                      </p>
                      {item.new && (
                        <span className="text-[#e180ff] text-[9.6px] font-bold py-[4px]">
                          NEW
                        </span>
                      )}
                    </div>
                  </div>
                  <ArrowRight />
                </motion.button>
              ))}
            </div>
          </div>
        </Section>

        {/* Divider */}
        <div className="w-[335px] h-px bg-black/10 mx-auto my-[16px]" />

        {/* Social icons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="flex items-center justify-center gap-[30px] pt-[8px]"
        >
          {[icons.snsInstagram, icons.snsFacebook, icons.snsYoutube, icons.snsNaver].map(
            (src, i) => (
              <motion.button key={i} {...iconPress} className="w-[25px] h-[25px] opacity-70">
                <img src={src} alt="" className="w-full h-full" />
              </motion.button>
            ),
          )}
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col gap-[3px] items-center w-[76px] text-center">
      <p className="text-[20px] font-semibold text-white leading-[30px]">
        {value}
      </p>
      <p className="text-[12px] font-medium text-white/80 leading-[18px] tracking-[-0.5px]">
        {label}
      </p>
    </div>
  );
}

function Section({
  title,
  titleOpacity,
  children,
}: {
  title: string;
  titleOpacity?: number;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-[12px] pt-[40px] first:pt-0">
      <h2
        className="text-[15px] font-semibold text-black leading-[24px] pl-[20px]"
        style={{ opacity: titleOpacity ?? 0.6 }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Concentric ripple rings that expand outward from the streak number */
function StreakRipple() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{
            width: 80,
            height: 80,
            border: "1px solid rgba(255,255,255,0.22)",
          }}
          animate={{ scale: [1, 2.8], opacity: [0.5, 0] }}
          transition={{
            duration: 2.6,
            delay: i * 0.85,
            repeat: Infinity,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}
