"use client";

import { useEffect, useMemo, useState } from "react";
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
  useBrainConn,
  type BrainState,
  type LinkDevice,
  type ElectrodeContact,
} from "@/lib/brainState";
import {
  ease,
  fadeSlideUp,
  iconPress,
  softSpring,
  staggerContainer,
} from "@/lib/motion";

type LinkTab = "status" | "history";

const COLOR = {
  bg: "#12111a",
  card: "#13121c",
  cardAlt: "#201e2a",
  text: "#f3effc",
  subtext: "#ada9b6",
  green: "#9effc8",
  purple: "#a699fc",
  purpleAlt: "#aca3ff",
  brand: "#7b6cf6",
};

/**
 * LINK 리포트 — the user's LINK-band dashboard.
 *
 * Opens when the user taps the "LINK 연결됨" badge or the LINK chip on /my.
 * Shows cumulative stats, a pretty 14-day trend chart, AI insight, personal
 * record, state-of-mind axis bars, time-of-day patterns, and a peek at recent
 * records with a link to the full list.
 *
 * Live session controls live inside BrainSoloSheet, opened via the
 * "지금 측정하기" CTA (which dispatches `haru:open-solo`; the global
 * BrainConnection in RootLayout listens for it).
 */
export default function LinkReportPage() {
  const router = useRouter();
  const [records, setRecords] = useState<SessionRecord[]>(SEED_RECORDS);
  const [tab, setTab] = useState<LinkTab>("status");
  const { state, device, hr } = useBrainConn();

  useEffect(() => {
    setRecords(getAllRecords());
  }, []);

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/my");
    }
  };

  const stats = useMemo(() => computeStats(records), [records]);
  const axis = useMemo(() => computeAxis(records), [records]);
  const trend = useMemo(() => computeTrend(records), [records]);
  const timeOfDay = useMemo(() => computeTimeOfDay(records), [records]);
  const recent = records.slice(0, 3);

  return (
    <div
      className="relative mx-auto w-full max-w-[375px] min-h-screen pb-[60px] overflow-hidden"
      style={{ background: COLOR.bg }}
    >
      {/* Ambient glow */}
      <div
        aria-hidden
        className="absolute -top-[80px] -left-[80px] w-[256px] h-[256px] rounded-full pointer-events-none z-0"
        style={{
          background: "rgba(172,163,255,0.12)",
          filter: "blur(60px)",
        }}
      />

      <StatusBar />

      {/* Top bar */}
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
          LINK Report
        </span>
        <span className="w-[28px]" aria-hidden />
      </motion.div>

      <motion.div
        variants={staggerContainer(0.07)}
        initial="hidden"
        animate="show"
        className="relative z-10 px-[20px]"
      >
        {/* Hero */}
        <motion.div variants={fadeSlideUp} className="pt-[16px]">
          <h1
            className="text-[36px] font-extrabold leading-[40px] tracking-[-1.5px]"
            style={{ color: COLOR.text }}
          >
            {tab === "status" ? device.name : "My Effect"}
          </h1>
          <p
            className="mt-[8px] text-[15px] leading-[22px] tracking-[-0.1px]"
            style={{ color: COLOR.subtext }}
          >
            {tab === "status"
              ? state === "connected"
                ? "정상 연결되어 있어요"
                : "연결 상태를 확인하세요"
              : "당신의 마음이 고요해지는 중입니다"}
          </p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          variants={fadeSlideUp}
          className="mt-[18px] grid grid-cols-2 gap-[6px] p-[4px] rounded-[14px]"
          style={{ background: COLOR.card }}
          role="tablist"
        >
          {([
            { key: "status", label: "연결 상태" },
            { key: "history", label: "히스토리" },
          ] as { key: LinkTab; label: string }[]).map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.key)}
                className="h-[36px] rounded-[10px] text-[13px] font-semibold tracking-[-0.1px] transition-colors"
                style={{
                  background: active ? COLOR.brand : "transparent",
                  color: active ? "#ffffff" : COLOR.subtext,
                }}
              >
                {t.label}
              </button>
            );
          })}
        </motion.div>

        {tab === "status" ? (
          <StatusPanel
            state={state}
            device={device}
            hr={hr}
            onMeasure={() => router.push("/my/link/test")}
          />
        ) : (
        <>
        {/* Live session CTA */}
        <motion.button
          variants={fadeSlideUp}
          whileTap={{ scale: 0.985 }}
          transition={softSpring}
          onClick={() =>
            window.dispatchEvent(new Event("haru:open-solo"))
          }
          className="mt-[20px] w-full rounded-[18px] p-[18px] flex items-center gap-[14px] text-left"
          style={{
            background:
              "linear-gradient(135deg, rgba(158,255,200,0.12) 0%, rgba(166,153,252,0.10) 100%)",
            boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
          }}
          aria-label="지금 뇌파 측정 시작"
        >
          <div
            className="w-[48px] h-[48px] rounded-full flex items-center justify-center shrink-0 relative"
            style={{ background: "rgba(158,255,200,0.15)" }}
          >
            <span
              className="absolute inset-0 rounded-full"
              style={{
                boxShadow: "0 0 18px rgba(158,255,200,0.3) inset",
              }}
            />
            <svg width="22" height="22" viewBox="0 0 26 26" fill="none">
              <path
                d="M13 22S3 15 3 9a5 5 0 0110-2 5 5 0 0110 2c0 6-10 13-10 13z"
                stroke={COLOR.green}
                strokeWidth="1.4"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M3 12 L7 12 L9 9 L11 15 L13 11 L15 12 L23 12"
                stroke={COLOR.green}
                strokeWidth="1.4"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p
              className="text-[11px] font-bold tracking-[1px] uppercase mb-[2px]"
              style={{ color: COLOR.green }}
            >
              Live · LINK 연결됨
            </p>
            <p
              className="text-[16px] font-semibold leading-[22px] tracking-[-0.2px]"
              style={{ color: COLOR.text }}
            >
              지금 내 뇌파 측정하기
            </p>
            <p
              className="text-[11.5px] leading-[15px] mt-[2px]"
              style={{ color: COLOR.subtext }}
            >
              명상 없이 바로 3분 셀프 세션
            </p>
          </div>
          <ArrowRight />
        </motion.button>

        {/* 2×2 stat grid */}
        <motion.div
          variants={fadeSlideUp}
          className="mt-[16px] grid grid-cols-2 gap-[12px]"
        >
          <StatCard
            label="총 세션수"
            value={stats.totalCount}
            unit="회"
            icon={<IconSessions />}
          />
          <StatCard
            label="총 시간"
            value={stats.totalMinutes}
            unit="분"
            icon={<IconClock />}
          />
          <StatCard
            label="연속"
            value={stats.streak}
            unit="일"
            icon={<IconFlame />}
          />
          <StatCard
            label="평균 편안함"
            value={stats.avgComfort}
            unit=""
            icon={<IconStar />}
          />
        </motion.div>

        {/* Section: 누적 효과 */}
        <motion.div variants={fadeSlideUp} className="mt-[32px]">
          <div className="flex items-center justify-between">
            <h2
              className="text-[20px] font-semibold tracking-[-0.5px]"
              style={{ color: COLOR.text }}
            >
              누적 효과
            </h2>
            <Link
              href="/my/records"
              className="text-[13px]"
              style={{ color: COLOR.purpleAlt }}
            >
              자세히 보기
            </Link>
          </div>
        </motion.div>

        {/* Trend chart */}
        <motion.div
          variants={fadeSlideUp}
          className="mt-[14px] rounded-[22px] overflow-hidden"
          style={{ background: COLOR.card }}
        >
          <div className="flex items-start justify-between p-[20px] pb-[0px]">
            <div>
              <h3
                className="text-[17px] font-semibold leading-[24px] tracking-[-0.2px]"
                style={{ color: COLOR.text }}
              >
                평안함 마스터
              </h3>
              <p
                className="text-[12.5px] leading-[18px] mt-[2px]"
                style={{ color: COLOR.subtext }}
              >
                최근 2주간의 숙련도 변화
              </p>
            </div>
            <div
              className="flex items-center gap-[5px] h-[24px] px-[10px] rounded-full"
              style={{ background: "rgba(158,255,200,0.1)" }}
            >
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                <path
                  d="M1 5 L4 2 L6 4 L9 1"
                  stroke={COLOR.green}
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
              <span
                className="text-[11px] font-bold tracking-[-0.1px]"
                style={{ color: COLOR.green }}
              >
                +{trend.pctChange}% 향상 중
              </span>
            </div>
          </div>
          <div className="px-[8px] pt-[18px]">
            <TrendChart points={trend.points} width={319} height={160} />
          </div>
          <div
            className="flex items-center justify-between px-[24px] py-[12px]"
          >
            {["Week 1", "Week 2", "Today"].map((label) => (
              <span
                key={label}
                className="text-[10px] font-bold tracking-[0.4px] uppercase"
                style={{ color: "rgba(118,116,128,0.75)" }}
              >
                {label}
              </span>
            ))}
          </div>
        </motion.div>

        {/* AI Insight */}
        <motion.div
          variants={fadeSlideUp}
          className="mt-[14px] rounded-[22px] p-[20px]"
          style={{
            background: "rgba(38,36,55,0.7)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
          }}
        >
          <div className="flex items-center gap-[8px] mb-[12px]">
            <div
              className="w-[28px] h-[28px] rounded-[8px] flex items-center justify-center"
              style={{ background: "rgba(166,153,252,0.22)" }}
            >
              <svg width="10" height="13" viewBox="0 0 10 13" fill="none">
                <path
                  d="M5 1 C7 4 9 5 9 8 C9 10.5 7.2 12 5 12 C2.8 12 1 10.5 1 8 C1 5 3 4 5 1Z"
                  fill={COLOR.purple}
                  opacity="0.9"
                />
              </svg>
            </div>
            <span
              className="text-[11px] font-bold tracking-[1.1px] uppercase"
              style={{ color: COLOR.purple }}
            >
              AI Insight
            </span>
          </div>
          <p
            className="text-[17px] leading-[26px] tracking-[-0.2px]"
            style={{ color: COLOR.text }}
          >
            “{stats.insightTime}에 <span style={{ color: COLOR.green }}>편안함</span>이
            평균 <b>{stats.insightPct}%</b> 높았어요”
          </p>
          <p
            className="text-[11.5px] mt-[14px]"
            style={{ color: COLOR.subtext }}
          >
            › 최근 {stats.totalCount}세션 종합 분석 결과
          </p>
        </motion.div>

        {/* Personal Record */}
        <motion.div
          variants={fadeSlideUp}
          className="mt-[14px] rounded-[22px] p-[22px] relative overflow-hidden"
          style={{ background: COLOR.cardAlt }}
        >
          <div className="flex items-center gap-[8px]">
            <svg width="10" height="13" viewBox="0 0 10 13" fill="none">
              <path
                d="M2 1.5 L8 1.5 L8 5 L5 8 L2 5 Z"
                stroke={COLOR.subtext}
                strokeWidth="1.1"
                fill="none"
                strokeLinejoin="round"
              />
              <path
                d="M5 8 L5 11.5 M3 11.5 L7 11.5"
                stroke={COLOR.subtext}
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </svg>
            <span
              className="text-[11px] font-bold tracking-[1.1px] uppercase"
              style={{ color: COLOR.subtext }}
            >
              Personal Record
            </span>
          </div>
          <p
            className="mt-[12px] text-[13px] leading-[18px]"
            style={{ color: COLOR.subtext }}
          >
            가장 빠른 심리 안정화 시간
          </p>
          <div className="mt-[10px] flex items-end gap-[4px]">
            <span
              className="text-[46px] font-extrabold leading-none tracking-[-1.5px]"
              style={{ color: COLOR.purpleAlt }}
            >
              45
            </span>
            <span
              className="text-[20px] font-bold mb-[4px]"
              style={{ color: COLOR.purpleAlt }}
            >
              s
            </span>
          </div>
          <p
            className="mt-[10px] text-[12px]"
            style={{ color: COLOR.subtext }}
          >
            이전 기록보다 12초 단축되었습니다
          </p>
          {/* decorative sparkle */}
          <svg
            aria-hidden
            className="absolute -right-[6px] -bottom-[6px] w-[90px] h-[90px] opacity-30"
            viewBox="0 0 90 90"
            fill="none"
          >
            <path
              d="M45 10 L52 38 L80 45 L52 52 L45 80 L38 52 L10 45 L38 38 Z"
              stroke={COLOR.purpleAlt}
              strokeWidth="1"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </motion.div>

        {/* Time-of-day pattern */}
        <motion.div variants={fadeSlideUp} className="mt-[32px]">
          <h2
            className="text-[20px] font-semibold tracking-[-0.5px]"
            style={{ color: COLOR.text }}
          >
            시간대별 마음 패턴
          </h2>
          <p
            className="mt-[4px] text-[13px]"
            style={{ color: COLOR.subtext }}
          >
            언제 가장 편안한 상태에 도달하는지 알아봐요.
          </p>
          <div
            className="mt-[14px] rounded-[22px] p-[18px]"
            style={{ background: COLOR.card }}
          >
            <TimeOfDayBars bars={timeOfDay} />
          </div>
        </motion.div>

        {/* 상태 변화 분석 */}
        <motion.div variants={fadeSlideUp} className="mt-[32px]">
          <h2
            className="text-[20px] font-semibold tracking-[-0.5px]"
            style={{ color: COLOR.text }}
          >
            상태 변화 분석
          </h2>
        </motion.div>
        <motion.div
          variants={fadeSlideUp}
          className="mt-[14px] flex flex-col gap-[12px]"
        >
          <AxisCard
            label="정서적 안정감"
            value={axis.stability}
            color={COLOR.green}
            icon={<IconHeart color={COLOR.green} />}
          />
          <AxisCard
            label="집중력 유지"
            value={axis.focus}
            color={COLOR.purple}
            icon={<IconFocus color={COLOR.purple} />}
          />
          <AxisCard
            label="스트레스 회복탄력성"
            value={axis.resilience}
            color={COLOR.purpleAlt}
            icon={<IconShield color={COLOR.purpleAlt} />}
          />
        </motion.div>

        {/* Recent records */}
        <motion.div variants={fadeSlideUp} className="mt-[32px]">
          <div className="flex items-center justify-between">
            <h2
              className="text-[20px] font-semibold tracking-[-0.5px]"
              style={{ color: COLOR.text }}
            >
              최근 기록
            </h2>
            <Link
              href="/my/records"
              className="text-[13px]"
              style={{ color: COLOR.purpleAlt }}
            >
              전체 보기
            </Link>
          </div>
          <div className="mt-[14px] flex flex-col gap-[10px]">
            {recent.map((r) => (
              <MiniRecord key={r.id} r={r} />
            ))}
            {recent.length === 0 && (
              <p
                className="py-[24px] text-center text-[13px]"
                style={{ color: COLOR.subtext }}
              >
                아직 기록이 없어요.
              </p>
            )}
          </div>
        </motion.div>
        </>
        )}
      </motion.div>
    </div>
  );
}

/* ---------- status panel ---------- */

function StatusPanel({
  state,
  device,
  hr,
  onMeasure,
}: {
  state: BrainState;
  device: LinkDevice;
  hr: number;
  onMeasure: () => void;
}) {
  const isConnected = state === "connected";
  const isConnecting = state === "connecting";
  const stateLabel = isConnected
    ? "연결됨"
    : isConnecting
      ? "연결 중"
      : "연결 안 됨";
  const stateColor = isConnected
    ? COLOR.green
    : isConnecting
      ? "#ffb547"
      : COLOR.subtext;

  const battColor =
    device.battery > 50
      ? COLOR.green
      : device.battery > 20
        ? "#ffb547"
        : "#ff6b7a";

  const days = Math.max(
    0,
    Math.floor(
      (Date.parse("2026-04-29") - Date.parse(device.pairedSince)) /
        86400000,
    ),
  );

  const signalLabel =
    device.signal === 4
      ? "매우 좋음"
      : device.signal === 3
        ? "양호"
        : device.signal === 2
          ? "보통"
          : device.signal === 1
            ? "약함"
            : "끊김";

  const contactLabel = (c: ElectrodeContact) =>
    c === "good" ? "양호" : c === "weak" ? "약함" : "비접촉";
  const contactColor = (c: ElectrodeContact) =>
    c === "good" ? COLOR.green : c === "weak" ? "#ffb547" : "#ff8e99";

  return (
    <motion.div
      variants={fadeSlideUp}
      className="mt-[18px] flex flex-col gap-[14px]"
    >
      {/* Compact battery + state */}
      <div
        className="rounded-[18px] px-[18px] py-[16px]"
        style={{ background: COLOR.card }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[8px]">
            <span
              className="inline-block w-[7px] h-[7px] rounded-full"
              style={{
                background: stateColor,
                boxShadow: isConnected ? `0 0 6px ${stateColor}` : "none",
              }}
            />
            <span
              className="text-[12.5px] font-semibold tracking-[-0.1px]"
              style={{ color: COLOR.text }}
            >
              {stateLabel}
            </span>
          </div>
          <div className="flex items-baseline gap-[3px]">
            <span
              className="text-[20px] font-bold leading-none tabular-nums"
              style={{ color: battColor }}
            >
              {device.battery}
            </span>
            <span
              className="text-[12px] font-semibold"
              style={{ color: battColor }}
            >
              %
            </span>
          </div>
        </div>
        <div
          className="mt-[10px] h-[4px] rounded-full overflow-hidden"
          style={{ background: "#262431" }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${device.battery}%` }}
            transition={{ duration: 0.7, ease }}
            className="h-full rounded-full"
            style={{ background: battColor }}
          />
        </div>
      </div>

      {/* Live telemetry list */}
      <div
        className="rounded-[18px] px-[18px] py-[6px]"
        style={{ background: COLOR.card }}
      >
        <ListRow label="신호 강도" value={signalLabel} />
        <ListRow
          label="현재 심박수"
          value={isConnected ? `${hr} bpm` : "—"}
          valueColor={isConnected ? COLOR.text : COLOR.subtext}
        />
      </div>

      {/* Head contact list */}
      <div
        className="rounded-[18px] px-[18px] py-[6px]"
        style={{ background: COLOR.card }}
      >
        <ListRow
          label="좌측 전극"
          value={contactLabel(device.leftContact)}
          valueColor={contactColor(device.leftContact)}
        />
        <ListRow
          label="우측 전극"
          value={contactLabel(device.rightContact)}
          valueColor={contactColor(device.rightContact)}
        />
        <ListRow
          label="뇌파 신호 품질"
          value={`${device.eegQuality} / 100`}
          valueColor={eegColor(device.eegQuality)}
        />
        <ListRow
          label="착용 시간"
          value={
            device.wearingMin < 60
              ? `${device.wearingMin}분`
              : `${Math.floor(device.wearingMin / 60)}시간 ${device.wearingMin % 60}분`
          }
          last
        />
      </div>

      {/* Device info — small, low contrast */}
      <div
        className="rounded-[14px] px-[16px] py-[4px]"
        style={{ background: "rgba(255,255,255,0.025)" }}
      >
        <SmallInfoRow label="모델" value={device.model} />
        <SmallInfoRow label="펌웨어" value={`v${device.firmware}`} />
        <SmallInfoRow
          label="연결 시작"
          value={`${device.pairedSince} (${days}일째)`}
        />
        <SmallInfoRow
          label="마지막 동기화"
          value={
            device.lastSyncMin < 1
              ? "방금 전"
              : `${device.lastSyncMin}분 전`
          }
          last
        />
      </div>

      {/* Connection test CTA */}
      <button
        onClick={onMeasure}
        className="w-full h-[48px] rounded-[14px] flex items-center justify-center gap-[8px] text-[13.5px] font-semibold tracking-[-0.1px]"
        style={{
          background: `linear-gradient(135deg, ${COLOR.brand} 0%, ${COLOR.purple} 100%)`,
          color: "#ffffff",
          boxShadow: "0 4px 16px rgba(123,108,246,0.3)",
        }}
      >
        링크밴드 연결 테스트
        <ArrowRight />
      </button>
    </motion.div>
  );
}

function ListRow({
  label,
  value,
  valueColor,
  last,
}: {
  label: string;
  value: string;
  valueColor?: string;
  last?: boolean;
}) {
  return (
    <div
      className="flex items-center justify-between py-[12px]"
      style={{
        borderBottom: last ? "none" : "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <span className="text-[13px]" style={{ color: COLOR.subtext }}>
        {label}
      </span>
      <span
        className="text-[13.5px] font-semibold tabular-nums tracking-[-0.1px]"
        style={{ color: valueColor ?? COLOR.text }}
      >
        {value}
      </span>
    </div>
  );
}

function SmallInfoRow({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <div
      className="flex items-center justify-between py-[8px]"
      style={{
        borderBottom: last ? "none" : "1px solid rgba(255,255,255,0.04)",
      }}
    >
      <span className="text-[11.5px]" style={{ color: COLOR.subtext }}>
        {label}
      </span>
      <span
        className="text-[11.5px] font-medium tabular-nums"
        style={{ color: "rgba(243,239,252,0.7)" }}
      >
        {value}
      </span>
    </div>
  );
}


function eegColor(q: number) {
  if (q >= 75) return COLOR.green;
  if (q >= 45) return "#ffb547";
  return "#ff8e99";
}


/* ---------- stat cards ---------- */

function StatCard({
  label,
  value,
  unit,
  icon,
}: {
  label: string;
  value: number;
  unit: string;
  icon: React.ReactNode;
}) {
  return (
    <div
      className="rounded-[20px] p-[18px] h-[140px] flex flex-col justify-between"
      style={{ background: COLOR.card }}
    >
      <div className="w-[22px] h-[22px]" aria-hidden>
        {icon}
      </div>
      <div>
        <p
          className="text-[12.5px]"
          style={{ color: COLOR.subtext }}
        >
          {label}
        </p>
        <div className="flex items-end gap-[3px] mt-[2px]">
          <span
            className="text-[28px] font-extrabold leading-[32px] tracking-[-0.8px] tabular-nums"
            style={{ color: COLOR.text }}
          >
            {value}
          </span>
          <span
            className="text-[13px] font-bold mb-[5px]"
            style={{ color: COLOR.subtext }}
          >
            {unit}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- axis cards ---------- */

function AxisCard({
  label,
  value,
  color,
  icon,
}: {
  label: string;
  value: number;
  color: string;
  icon: React.ReactNode;
}) {
  return (
    <div
      className="rounded-[18px] p-[18px] flex items-center gap-[14px]"
      style={{ background: COLOR.card }}
    >
      <div
        className="w-[44px] h-[44px] rounded-full flex items-center justify-center shrink-0"
        style={{ background: `${color}1a` }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span
            className="text-[15px] tracking-[-0.1px]"
            style={{ color: COLOR.text }}
          >
            {label}
          </span>
          <span
            className="text-[14px] font-bold tabular-nums"
            style={{ color }}
          >
            {value}%
          </span>
        </div>
        <div
          className="mt-[6px] h-[6px] rounded-full overflow-hidden"
          style={{ background: "#262431" }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${value}%` }}
            transition={{ duration: 0.9, ease, delay: 0.2 }}
            className="h-full rounded-full"
            style={{ background: color }}
          />
        </div>
      </div>
    </div>
  );
}

/* ---------- time-of-day bars ---------- */

function TimeOfDayBars({
  bars,
}: {
  bars: { label: string; value: number; count: number }[];
}) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  return (
    <div className="flex items-stretch justify-between gap-[10px] h-[180px]">
      {bars.map((b) => {
        const ratio = b.count > 0 ? b.value / max : 0;
        return (
          <div
            key={b.label}
            className="flex-1 flex flex-col justify-end"
          >
            <div className="relative h-[120px] w-full">
              <div
                className="absolute bottom-0 left-0 right-0 rounded-[10px]"
                style={{
                  height: `${Math.max(b.count > 0 ? 18 : 8, ratio * 100)}%`,
                  background:
                    b.count > 0
                      ? `linear-gradient(180deg, ${COLOR.purple} 0%, ${COLOR.brand} 100%)`
                      : "rgba(255,255,255,0.05)",
                  boxShadow:
                    b.count > 0
                      ? "0 6px 18px rgba(123,108,246,0.28)"
                      : "none",
                  transition: "height 480ms cubic-bezier(.22,1,.36,1)",
                }}
              />
            </div>
            <div className="mt-[12px] flex flex-col items-center">
              <span
                className="text-[11px] font-semibold tracking-[-0.1px]"
                style={{ color: COLOR.text }}
              >
                {b.label}
              </span>
              <span
                className="text-[10px] mt-[2px]"
                style={{ color: COLOR.subtext }}
              >
                {b.count > 0 ? `편안함 ${b.value}` : "—"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- trend chart (SVG line with gradient fill + 3 data points) ---------- */

function TrendChart({
  points,
  width,
  height,
}: {
  points: number[];
  width: number;
  height: number;
}) {
  if (points.length < 2) {
    return (
      <div
        className="text-[12px] text-center py-[40px]"
        style={{ color: COLOR.subtext }}
      >
        측정 데이터가 충분하지 않아요.
      </div>
    );
  }

  const padY = 24;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = Math.max(1, max - min);

  const pts = points.map((v, i) => ({
    x: (i / (points.length - 1)) * (width - 16) + 8,
    y: height - padY - ((v - min) / range) * (height - padY * 2),
  }));

  // Smooth with quadratic Bézier midpoints
  let d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const mx = (prev.x + curr.x) / 2;
    const my = (prev.y + curr.y) / 2;
    d += ` Q ${prev.x.toFixed(1)},${prev.y.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
  }
  d += ` T ${pts[pts.length - 1].x.toFixed(1)},${pts[pts.length - 1].y.toFixed(1)}`;

  const fill = `${d} L ${pts[pts.length - 1].x.toFixed(1)},${height} L ${pts[0].x.toFixed(1)},${height} Z`;

  // Highlight markers
  const highlights = [
    pts[Math.floor(pts.length / 3)],
    pts[Math.floor((pts.length * 2) / 3)],
    pts[pts.length - 1],
  ];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      aria-hidden
    >
      <defs>
        <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a699fc" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#a699fc" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="trend-stroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7b6cf6" />
          <stop offset="100%" stopColor="#c8bcff" />
        </linearGradient>
      </defs>
      {/* guide lines */}
      {[0.25, 0.5, 0.75].map((r) => (
        <line
          key={r}
          x1={8}
          x2={width - 8}
          y1={padY + (height - padY * 2) * r}
          y2={padY + (height - padY * 2) * r}
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1"
        />
      ))}
      <path d={fill} fill="url(#trend-fill)" />
      <path
        d={d}
        stroke="url(#trend-stroke)"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {highlights.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="10" fill="rgba(166,153,252,0.18)" />
          <circle cx={p.x} cy={p.y} r="5" fill={COLOR.purpleAlt} />
          <circle cx={p.x} cy={p.y} r="2" fill="#ffffff" />
        </g>
      ))}
    </svg>
  );
}

/* ---------- recent record mini card ---------- */

function MiniRecord({ r }: { r: SessionRecord }) {
  const isSolo = r.type === "solo";
  const color = isSolo ? COLOR.purple : COLOR.green;
  return (
    <Link
      href="/my/records"
      className="rounded-[16px] p-[14px] flex items-center gap-[12px]"
      style={{ background: COLOR.card }}
    >
      <div
        className="w-[40px] h-[40px] rounded-[12px] flex items-center justify-center shrink-0"
        style={{ background: `${color}1f` }}
      >
        {isSolo ? <IconSparkle color={color} /> : <IconWave color={color} />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-[6px]">
          <span
            className="text-[9.5px] font-bold px-[6px] h-[16px] rounded-full flex items-center tracking-[-0.1px]"
            style={{
              background: `${color}22`,
              color,
            }}
          >
            {isSolo ? "셀프" : "명상"}
          </span>
          <span
            className="text-[11px]"
            style={{ color: COLOR.subtext }}
          >
            {r.day} · {r.duration}
          </span>
        </div>
        <p
          className="mt-[2px] text-[14.5px] font-semibold leading-[20px] tracking-[-0.2px] truncate"
          style={{ color: COLOR.text }}
        >
          {r.title}
        </p>
      </div>
      <div className="flex flex-col items-end gap-[3px] shrink-0">
        <span
          className="text-[10px] tabular-nums"
          style={{ color: COLOR.subtext }}
        >
          {r.startTime ?? r.duration}
        </span>
        <span
          className="flex items-center gap-[3px] text-[10px] font-medium px-[6px] h-[16px] rounded-full"
          style={{
            background:
              r.mood === "rising"
                ? "rgba(124,226,142,0.18)"
                : r.mood === "resting"
                  ? "rgba(166,150,242,0.2)"
                  : "rgba(124,216,255,0.18)",
            color:
              r.mood === "rising"
                ? "#7ce28e"
                : r.mood === "resting"
                  ? "#c8bcff"
                  : "#7cd8ff",
          }}
        >
          {r.mood === "rising" ? "상승" : r.mood === "resting" ? "안정" : "유지"}
        </span>
      </div>
    </Link>
  );
}

/* ---------- icons ---------- */

function ArrowRight() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <path
        d="M7 4 L12 9 L7 14"
        stroke={COLOR.subtext}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function IconSessions() {
  return (
    <svg viewBox="0 0 22 22" fill="none">
      <rect
        x="3"
        y="5"
        width="16"
        height="14"
        rx="3"
        stroke={COLOR.subtext}
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M7 3 L7 6 M15 3 L15 6"
        stroke={COLOR.subtext}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M7 11 L9 13 L11 11 M13 11 L15 13"
        stroke={COLOR.purpleAlt}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconClock() {
  return (
    <svg viewBox="0 0 22 22" fill="none">
      <circle
        cx="11"
        cy="11"
        r="8"
        stroke={COLOR.subtext}
        strokeWidth="1.5"
      />
      <path
        d="M11 6 L11 11 L14 13"
        stroke={COLOR.purpleAlt}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconFlame() {
  return (
    <svg viewBox="0 0 22 22" fill="none">
      <path
        d="M11 3 C12 6 15 7 15 11 C15 14.3 13 17 11 17 C9 17 7 14.3 7 11 C7 9 8 8 9 7 C9 9 10 10 11 10 C11 7.5 10.3 6 11 3 Z"
        stroke={COLOR.green}
        strokeWidth="1.3"
        fill="none"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconStar() {
  return (
    <svg viewBox="0 0 22 22" fill="none">
      <path
        d="M11 3 L13.3 8.7 L19 9.3 L14.8 13.1 L16 19 L11 15.8 L6 19 L7.2 13.1 L3 9.3 L8.7 8.7 Z"
        stroke={COLOR.purpleAlt}
        strokeWidth="1.3"
        fill="none"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconHeart({ color }: { color: string }) {
  return (
    <svg width="18" height="16" viewBox="0 0 18 16" fill="none">
      <path
        d="M9 14.5 S1 9.5 1 5.5 A3.5 3.5 0 0 1 9 4 A3.5 3.5 0 0 1 17 5.5 C17 9.5 9 14.5 9 14.5 Z"
        stroke={color}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconFocus({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
      <circle
        cx="10"
        cy="10"
        r="7"
        stroke={color}
        strokeWidth="1.5"
        fill="none"
      />
      <circle cx="10" cy="10" r="3" stroke={color} strokeWidth="1.5" fill="none" />
      <circle cx="10" cy="10" r="1" fill={color} />
    </svg>
  );
}

function IconShield({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
      <path
        d="M10 2 L16 4.5 V10 C16 14 13 17 10 18 C7 17 4 14 4 10 V4.5 L10 2 Z"
        stroke={color}
        strokeWidth="1.5"
        fill="none"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 10 L9 11.5 L12.5 8"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function IconSparkle({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path
        d="M9 2 L10.3 6.2 L14.5 7.5 L10.3 8.8 L9 13 L7.7 8.8 L3.5 7.5 L7.7 6.2 Z"
        fill={color}
      />
      <path
        d="M14 12 L14.6 13.6 L16 14 L14.6 14.4 L14 16 L13.4 14.4 L12 14 L13.4 13.6 Z"
        fill={color}
        opacity="0.75"
      />
    </svg>
  );
}

function IconWave({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
      <path
        d="M2 11 L5 11 L7 6 L9 14 L11 9 L13 11 L18 11"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

/* ---------- data helpers ---------- */

function computeStats(records: SessionRecord[]) {
  const totalCount = records.length;
  const totalMinutes = records.reduce(
    (s, r) => s + parseInt(r.duration, 10) || 0,
    0,
  );
  const avgComfort =
    totalCount > 0
      ? Math.round(
          records.reduce((s, r) => s + r.comfort, 0) / totalCount,
        )
      : 0;

  // Streak: how many consecutive days ending at "오늘" the user has a record.
  const now = new Date("2026-04-18");
  const days = new Set(records.map((r) => r.date));
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (days.has(key)) streak++;
    else if (i > 0) break;
  }

  // Mock insight: derive "time of day where 편안함 was highest" from records.
  const bucketLabel = (idx: number) =>
    ["오전", "점심", "오후", "밤"][idx] ?? "오전";
  const buckets = [0, 0, 0, 0].map(() => ({ sum: 0, n: 0 }));
  records.forEach((r, i) => {
    const bucket = i % 4;
    buckets[bucket].sum += r.comfort;
    buckets[bucket].n += 1;
  });
  const avgs = buckets.map((b) => (b.n ? b.sum / b.n : 0));
  const bestIdx = avgs.indexOf(Math.max(...avgs));
  const overall = avgs.filter((v) => v > 0).length
    ? avgs.reduce((s, v) => s + v, 0) /
      avgs.filter((v) => v > 0).length
    : 0;
  const insightPct =
    overall > 0 ? Math.max(3, Math.round(((avgs[bestIdx] - overall) / overall) * 100)) : 12;

  return {
    totalCount,
    totalMinutes,
    streak,
    avgComfort,
    insightTime: bucketLabel(bestIdx),
    insightPct,
  };
}

function computeAxis(records: SessionRecord[]) {
  if (records.length === 0) {
    return { stability: 0, focus: 0, resilience: 0 };
  }
  const avg = (key: keyof Pick<
    SessionRecord,
    "comfort" | "equanimity" | "clarity"
  >) =>
    Math.round(records.reduce((s, r) => s + r[key], 0) / records.length);
  return {
    stability: avg("comfort"),
    focus: avg("clarity"),
    resilience: avg("equanimity"),
  };
}

function computeTrend(records: SessionRecord[]) {
  const sorted = [...records].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : 0,
  );
  const points = sorted.map((r) => r.comfort);
  // Ensure at least a sensible series
  while (points.length < 6) points.unshift(60 + Math.round(Math.random() * 12));
  const first = points[0];
  const last = points[points.length - 1];
  const pctChange =
    first > 0 ? Math.max(1, Math.round(((last - first) / first) * 100)) : 15;
  return { points, pctChange };
}

function computeTimeOfDay(records: SessionRecord[]) {
  // Since records don't carry a timestamp yet, bucket by position as a stand-in.
  const buckets = [
    { label: "오전", sum: 0, n: 0 },
    { label: "점심", sum: 0, n: 0 },
    { label: "오후", sum: 0, n: 0 },
    { label: "밤", sum: 0, n: 0 },
  ];
  records.forEach((r, i) => {
    const b = buckets[i % 4];
    b.sum += r.comfort;
    b.n += 1;
  });
  return buckets.map((b) => ({
    label: b.label,
    count: b.n,
    value: b.n ? Math.round(b.sum / b.n) : 0,
  }));
}
