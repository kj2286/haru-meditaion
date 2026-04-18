"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { iconPress, softSpring } from "@/lib/motion";
import { icons } from "@/lib/icons";

const STROKE = "#BCBDFF";

type NavItem = {
  label: string;
  /** If undefined, the button is disabled (no navigation). */
  href?: string;
  icon: "home" | "search" | "learn" | "habit" | "sleep" | "my";
};

// Only 홈 and My have real pages. The rest render but don't navigate.
const navItems: NavItem[] = [
  { label: "홈", href: "/", icon: "home" },
  { label: "검색", icon: "search" },
  { label: "배우기", href: "/learn", icon: "learn" },
  { label: "습관", icon: "habit" },
  { label: "숙면", icon: "sleep" },
  { label: "My", href: "/my", icon: "my" },
];

function HomeIcon() {
  return (
    <svg
      className="w-[24px] h-[24px]"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M3.5 11L12 4l8.5 7v8.5a1 1 0 01-1 1h-4.5v-6.5h-6v6.5H4.5a1 1 0 01-1-1V11z"
        stroke={STROKE}
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="rgba(188,189,255,0.18)"
      />
      <circle cx="19" cy="5" r="2" fill="#FF5C5C" />
    </svg>
  );
}

function SearchIcon() {
  return <img src={icons.navSearch} alt="" className="w-[24px] h-[24px]" />;
}

function HabitIcon() {
  return <img src={icons.navHabit} alt="" className="w-[24px] h-[24px]" />;
}

function SleepIcon() {
  return <img src={icons.navSleep} alt="" className="w-[24px] h-[24px]" />;
}

function LearnIcon() {
  return (
    <svg className="w-[24px] h-[24px]" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="3.5" r="1.5" stroke={STROKE} strokeWidth="1.4" />
      <path
        d="M6 10.5c2 .8 4 1.2 6 1.2s4-.4 6-1.2"
        stroke={STROKE}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M12 7v4l-3 8M12 11l3 8"
        stroke={STROKE}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MyIcon() {
  return (
    <svg className="w-[24px] h-[24px]" viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="8.5" r="3" stroke={STROKE} strokeWidth="1.4" />
      <path
        d="M3.5 19c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5"
        stroke={STROKE}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M17.5 15.5v5M15 18h5"
        stroke={STROKE}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Icon({ type }: { type: NavItem["icon"] }) {
  switch (type) {
    case "home":
      return <HomeIcon />;
    case "search":
      return <SearchIcon />;
    case "learn":
      return <LearnIcon />;
    case "habit":
      return <HabitIcon />;
    case "sleep":
      return <SleepIcon />;
    case "my":
      return <MyIcon />;
  }
}

function NavContent({ item }: { item: NavItem }) {
  return (
    <motion.span
      {...(item.href ? iconPress : {})}
      className="flex flex-col items-center justify-center gap-[2px] w-[36px]"
    >
      <Icon type={item.icon} />
      <span className="text-[10px] font-medium text-[#BCBDFF] text-center leading-none whitespace-nowrap">
        {item.label}
      </span>
    </motion.span>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const activeIndex = navItems.findIndex(
    (item) => item.href && (pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))),
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...softSpring, delay: 0.2 }}
      className="fixed bottom-[20px] left-1/2 -translate-x-1/2 w-[340px] h-[71px] rounded-[100px] border border-[rgba(192,178,255,0.5)] overflow-hidden z-30"
    >
      <div
        className="absolute inset-0"
        style={{
          background: "rgba(50, 50, 90, 0.8)",
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
        }}
      />
      {activeIndex >= 0 && (
        <motion.div
          layoutId="bottom-nav-active"
          className="absolute top-[5px] w-[54px] h-[61px] rounded-full opacity-25"
          style={{
            background: "linear-gradient(to top, #9e9fec 1.64%, #5a5b86 100%)",
            left: `calc(${(activeIndex + 0.5) * (340 / navItems.length)}px - 27px)`,
          }}
          transition={softSpring}
        />
      )}
      <div className="relative h-full flex items-center justify-around px-[12px]">
        {navItems.map((item) =>
          item.href ? (
            <Link key={item.label} href={item.href} className="shrink-0">
              <NavContent item={item} />
            </Link>
          ) : (
            <div
              key={item.label}
              aria-disabled="true"
              className="shrink-0 cursor-default select-none"
            >
              <NavContent item={item} />
            </div>
          ),
        )}
      </div>
    </motion.div>
  );
}
