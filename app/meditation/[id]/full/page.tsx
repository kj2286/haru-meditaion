"use client";

import Link from "next/link";
import { use } from "react";
import { motion } from "motion/react";
import { getMeditationDetail, assets } from "@/lib/data";
import { StatusBar } from "@/components/StatusBar";
import {
  IconBack,
  IconBgm,
  IconShare,
  IconLike,
  IconDownload,
  IconAdd,
  IconPlayerStop,
  IconPause,
  IconRepeat,
  IconSkipBack,
  IconSkipForward,
  IconFullscreen,
  IconChevronUp,
  IconSkip,
} from "@/components/PlayerIcons";
import {
  ease,
  fadeSlideUp,
  iconPress,
  softSpring,
  staggerContainer,
} from "@/lib/motion";

export default function FullscreenPlayer({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  getMeditationDetail(id); // validate id

  return (
    <div className="relative mx-auto w-full max-w-[375px] bg-black min-h-screen h-screen overflow-hidden">
      <motion.img
        initial={{ scale: 1.1, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease }}
        src={assets.fullscreenBg}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />

      <div
        className="absolute top-0 left-0 right-0 h-[180px] opacity-30 pointer-events-none"
        style={{
          background: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0) 94%)",
        }}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="absolute bottom-0 left-0 right-0 h-[440px] pointer-events-none"
        style={{
          background:
            "linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)",
        }}
      />

      <div className="relative z-10">
        <StatusBar />
      </div>

      <motion.div
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        whileTap={{ scale: 0.88 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="absolute top-[56px] left-[20px] z-20"
      >
        <Link
          href={`/meditation/${id}`}
          className="w-[24px] h-[24px] flex items-center justify-center"
          aria-label="뒤로"
        >
          <IconBack />
        </Link>
      </motion.div>

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate="show"
        className="absolute top-[102px] right-[10px] flex flex-col gap-[21px] z-20"
      >
        {[IconBgm, IconAdd, IconShare, IconDownload, IconLike].map((Icon, i) => (
          <motion.button key={i} variants={fadeSlideUp} {...iconPress}>
            <Icon />
          </motion.button>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="absolute left-[20px] top-[540px] z-10"
      >
        <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.94 }} transition={softSpring}>
          <IconChevronUp />
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="absolute left-[20px] top-[596px] w-[335px] z-10 flex items-center justify-between"
      >
        <h1 className="text-[22px] text-white font-medium leading-[28px]">
          불안과 멀어지는 법
        </h1>
        <motion.button
          whileTap={{ scale: 0.95 }}
          transition={softSpring}
          className="flex items-center gap-[6px] bg-black/20 rounded-full pl-[12px] pr-[10px] h-[28px]"
        >
          <span className="text-[12px] text-[#ebebf5] opacity-90">설명 Skip</span>
          <IconSkip />
        </motion.button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="absolute left-[20px] top-[652px] w-[335px] h-[26px] z-10"
      >
        <div className="relative w-full h-[2px] bg-white/20 rounded-full mt-[4px]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "33%" }}
            transition={{ duration: 1, delay: 0.6, ease }}
            className="absolute top-0 left-0 h-full bg-white rounded-full"
          />
          <motion.div
            initial={{ left: 0 }}
            animate={{ left: "33%" }}
            transition={{ duration: 1, delay: 0.6, ease }}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[10px] h-[10px] bg-white rounded-full shadow"
          />
        </div>
        <div className="flex justify-between mt-[8px]">
          <span className="text-[12px] text-[#ebebf5] opacity-70 leading-[14px]">
            03:16
          </span>
          <span className="text-[12px] text-[#ebebf5] opacity-70 leading-[14px]">
            10:32
          </span>
        </div>
        <motion.div
          whileTap={{ scale: 0.88, rotate: 10 }}
          transition={softSpring}
          className="absolute -top-[9px] right-[-10px]"
        >
          <Link
            href={`/meditation/${id}`}
            className="w-[22px] h-[22px] flex items-center justify-center"
            aria-label="전체화면 종료"
          >
            <IconFullscreen />
          </Link>
        </motion.div>
      </motion.div>

      <motion.div
        variants={staggerContainer(0.06)}
        initial="hidden"
        animate="show"
        className="absolute left-0 right-0 top-[690px] z-10 flex items-center justify-between px-[22px]"
      >
        <motion.div variants={fadeSlideUp} {...iconPress}>
          <IconPlayerStop />
        </motion.div>
        <motion.div variants={fadeSlideUp} {...iconPress}>
          <IconSkipBack />
        </motion.div>
        <motion.button
          variants={fadeSlideUp}
          whileTap={{ scale: 0.92 }}
          whileHover={{ scale: 1.05 }}
          transition={softSpring}
          aria-label="일시정지"
        >
          <IconPause />
        </motion.button>
        <motion.div variants={fadeSlideUp} {...iconPress}>
          <IconSkipForward />
        </motion.div>
        <motion.div variants={fadeSlideUp} {...iconPress}>
          <IconRepeat />
        </motion.div>
      </motion.div>

      <div className="absolute bottom-[8px] left-1/2 -translate-x-1/2 w-[134px] h-[5px] bg-white rounded-full" />
    </div>
  );
}
