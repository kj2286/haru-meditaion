"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { softSpring } from "@/lib/motion";

/**
 * Replaces the original KAIST research banner with an inline LINK band intro
 * card. Acts as the entry point to the LINK detail / howto page when the
 * device is not yet paired. Kept under the same export name so the home page
 * doesn't need to be rewired.
 */
export function KaistBanner() {
  return (
    <motion.div whileTap={{ scale: 0.985 }} transition={softSpring}>
      <Link
        href="/purchase"
        aria-label="LINK 밴드 자세히 알아보기"
        className="relative w-[335px] h-[88px] rounded-[18px] overflow-hidden flex items-center"
        style={{
          background:
            "linear-gradient(135deg, rgba(166,150,242,0.32) 0%, rgba(110,89,207,0.12) 55%, rgba(124,226,142,0.14) 100%)",
          boxShadow:
            "0 10px 28px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.06) inset",
        }}
      >
        {/* ambient glow */}
        <span
          aria-hidden
          className="pointer-events-none absolute -top-[40px] -right-[40px] w-[160px] h-[160px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(158,255,200,0.22) 0%, rgba(158,255,200,0) 70%)",
            filter: "blur(8px)",
          }}
        />

        <div className="relative flex flex-col gap-[3px] pl-[18px] max-w-[210px] z-10">
          <span className="text-[10px] font-bold text-[#9effc8] tracking-[0.6px] uppercase">
            HARU LINK
          </span>
          <p className="text-[15px] font-semibold text-white leading-[20px] tracking-[-0.2px]">
            이마에 두는 작은 EEG 밴드
          </p>
          <p className="text-[11.5px] text-white/65 leading-[15px] tracking-[-0.05px]">
            명상하며 뇌파를 기록하고, 셀프 측정도 가능해요
          </p>
        </div>

        {/* Headband illustration on the right */}
        <div className="absolute right-[16px] top-1/2 -translate-y-1/2 w-[80px] h-[60px] flex items-center justify-center z-10">
          <svg
            width="76"
            height="48"
            viewBox="0 0 76 48"
            fill="none"
            aria-hidden
          >
            {/* head silhouette */}
            <ellipse
              cx="38"
              cy="28"
              rx="26"
              ry="20"
              fill="rgba(220,210,255,0.16)"
            />
            <ellipse
              cx="38"
              cy="28"
              rx="26"
              ry="20"
              stroke="rgba(220,210,255,0.4)"
              strokeWidth="1"
              fill="none"
            />
            {/* headband strap */}
            <path
              d="M14 24 C14 14 26 8 38 8 C50 8 62 14 62 24"
              stroke="#e0d6ff"
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M14 24 C14 14 26 8 38 8 C50 8 62 14 62 24"
              stroke="#a696f2"
              strokeWidth="1.8"
              fill="none"
              strokeLinecap="round"
            />
            {/* sensors */}
            <circle cx="14" cy="26" r="4" fill="#e0d6ff" />
            <circle cx="14" cy="26" r="2" fill="#9effc8" />
            <circle cx="62" cy="26" r="4" fill="#e0d6ff" />
            <circle cx="62" cy="26" r="2" fill="#9effc8" />
            {/* breath wave inside head */}
            <path
              d="M22 36 C 26 32, 30 40, 34 36 C 38 32, 42 40, 46 36 C 50 32, 54 40, 58 36"
              stroke="#9effc8"
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.85"
            />
          </svg>
        </div>

        {/* arrow chevron */}
        <span
          aria-hidden
          className="absolute right-[8px] top-1/2 -translate-y-1/2 z-10 opacity-70"
        >
          <svg width="6" height="10" viewBox="0 0 6 10" fill="none">
            <path
              d="M1 1 L5 5 L1 9"
              stroke="#ffffff"
              strokeOpacity="0.6"
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </Link>
    </motion.div>
  );
}
