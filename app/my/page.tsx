"use client";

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

// December 2024 calendar grid: [date, state]
// state: "past" | "this" | "next" | "solo" (single day circle) | "range" (range circle)
type CellState = "past" | "this" | "next" | "solo" | "range" | "rangeEnd" | "selected";
const calendar: Array<[number, CellState]> = [
  [29, "past"], [30, "past"], [31, "past"], [1, "solo"], [2, "this"], [3, "this"], [4, "this"],
  [5, "this"], [6, "this"], [7, "this"], [8, "range"], [9, "range"], [10, "rangeEnd"], [11, "this"],
  [12, "this"], [13, "this"], [14, "solo"], [15, "selected"], [16, "this"], [17, "this"], [18, "this"],
  [19, "this"], [20, "this"], [21, "this"], [22, "this"], [23, "this"], [24, "this"], [25, "this"],
  [26, "this"], [27, "this"], [28, "this"], [29, "this"], [30, "this"], [1, "next"], [2, "next"],
];

function CalendarCell({ day, state }: { day: number; state: CellState }) {
  const base = "w-[28px] h-[30px] flex items-center justify-center text-[13px] leading-[24px] text-center relative";
  switch (state) {
    case "past":
    case "next":
      return <span className={`${base} text-black opacity-25`}>{day}</span>;
    case "this":
      return <span className={`${base} text-black opacity-60`}>{day}</span>;
    case "solo":
      return (
        <span className={base}>
          <span className="absolute inset-0 m-auto w-[30px] h-[30px] rounded-full bg-[#715FFF]" />
          <span className="relative text-white">{day}</span>
        </span>
      );
    case "range":
      return (
        <span className={base}>
          <span className="absolute inset-y-0 -inset-x-[11px] bg-[#715FFF]/70" />
          <span className="relative text-white">{day}</span>
        </span>
      );
    case "rangeEnd":
      return (
        <span className={base}>
          <span className="absolute inset-y-0 -left-[11px] right-0 bg-[#715FFF]/70 rounded-r-full" />
          <span className="absolute inset-0 m-auto w-[30px] h-[30px] rounded-full bg-[#715FFF]" />
          <span className="relative text-white">{day}</span>
        </span>
      );
    case "selected":
      return (
        <span className={base}>
          <span className="absolute inset-0 m-auto w-[30px] h-[30px] rounded-full border-[1.5px] border-[#715FFF]" />
          <span className="relative text-[#715FFF] font-semibold">{day}</span>
        </span>
      );
  }
}

export default function MyPage() {
  return (
    <div className="relative mx-auto w-full max-w-[375px] min-h-screen bg-[#f2f2f2] pb-[120px] overflow-hidden">
      {/* ── Top dark purple hero background (360px) ── */}
      <div
        className="absolute top-0 left-0 w-full h-[420px] z-0"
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

        {/* ── Hero "103 연속 명상일" ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="relative flex flex-col items-center justify-center gap-[14px] mt-[24px]"
        >
          {/* decorative laurel (left) */}
          <DecorLeaf className="absolute left-[107px] top-[4px] -rotate-[8deg]" />
          <DecorLeaf className="absolute right-[107px] top-[4px] scale-x-[-1] rotate-[8deg]" />

          <p className="text-[44px] font-semibold text-white leading-[30px]">
            103
          </p>
          <div className="flex flex-col items-center tracking-[-0.5px] text-white">
            <p className="text-[14px] leading-[18px]">연속 명상일</p>
            <p className="text-[11px] leading-[18px] opacity-90">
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
            <div className="bg-white rounded-[8px] shadow-[0px_4px_9px_0px_rgba(0,0,0,0.04)] py-[20px] px-[8px] flex flex-col items-center gap-[7px]">
              {/* Month selector */}
              <div className="flex items-center gap-[95px]">
                <motion.button {...iconPress} className="rotate-180">
                  <ArrowRight />
                </motion.button>
                <p className="text-[20px] text-black text-center leading-[28px] w-[80px]">
                  12월
                </p>
                <motion.button {...iconPress}>
                  <ArrowRight />
                </motion.button>
              </div>
              {/* Day headers */}
              <div className="grid grid-cols-7 text-[13px] text-black opacity-60 w-[332px]">
                {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
                  <span key={d} className="w-[28px] h-[24px] flex items-center justify-center mx-[11px]">
                    {d}
                  </span>
                ))}
              </div>
              {/* Day grid */}
              <div className="grid grid-cols-7 gap-y-[5px] w-[332px]">
                {calendar.map(([d, s], i) => (
                  <div key={i} className="mx-[11px] flex items-center justify-center">
                    <CalendarCell day={d} state={s} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* 하루명상 서비스 */}
        <Section title="하루명상 서비스" titleOpacity={0.5}>
          <div className="px-[15px]">
            <div className="bg-white rounded-[8px] p-[12px] flex flex-col gap-[12px]">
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

/* Decorative laurel leaf (simplified placeholder) */
function DecorLeaf({ className }: { className?: string }) {
  return (
    <svg
      className={className ?? "absolute w-[27px] h-[79px]"}
      width="27"
      height="79"
      viewBox="0 0 27 79"
      fill="none"
      style={{ opacity: 0.3 }}
    >
      {Array.from({ length: 7 }).map((_, i) => {
        const y = 6 + i * 10;
        return (
          <path
            key={i}
            d={`M13 ${y} Q5 ${y + 3} 2 ${y + 7} Q10 ${y + 8} 13 ${y + 5}z`}
            fill="white"
          />
        );
      })}
    </svg>
  );
}
