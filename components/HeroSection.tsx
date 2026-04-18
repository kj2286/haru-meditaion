"use client";

import { motion } from "motion/react";
import { assets } from "@/lib/data";
import { ease, fadeSlideUp, staggerContainer } from "@/lib/motion";

export function HeroSection() {
  return (
    <motion.div
      variants={staggerContainer(0.12)}
      initial="hidden"
      animate="show"
      className="relative z-10 px-[20px] pt-[20px]"
    >
      <motion.div
        variants={fadeSlideUp}
        className="relative w-[335px] h-[412px] mx-auto"
      >
        <motion.div
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease }}
          className="absolute inset-0 overflow-hidden bg-[#232323]"
          style={{
            borderTopLeftRadius: "167.5px",
            borderTopRightRadius: "167.5px",
          }}
        >
          <img
            src={assets.heroImage}
            alt="Meditation"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute bottom-0 left-0 right-0 h-[160px] bg-gradient-to-t from-black/80 to-transparent" />
        </motion.div>

        <motion.div
          variants={staggerContainer(0.15)}
          className="absolute top-[56px] left-1/2 -translate-x-1/2 flex flex-col items-center gap-[30px] w-[200px]"
        >
          <motion.p
            variants={fadeSlideUp}
            className="text-[15px] text-white opacity-60 text-center"
          >
            김경수
          </motion.p>
          <motion.div variants={fadeSlideUp} className="text-center text-white">
            <p className="text-[19px] leading-[1.4] font-medium">
              도심속 공항에서 즐기는
            </p>
            <p className="text-[19px] leading-[1.4] font-medium">
              우리만의 감성 명상
            </p>
          </motion.div>
        </motion.div>

        <motion.p
          variants={fadeSlideUp}
          className="absolute bottom-[20px] left-1/2 -translate-x-1/2 text-[18px] text-white opacity-60 whitespace-nowrap"
          style={{ fontFamily: "Italiana, serif" }}
        >
          HARU For you
        </motion.p>
      </motion.div>

      <motion.div
        variants={fadeSlideUp}
        className="flex justify-end pr-[20px] mt-[8px]"
      >
        <div className="flex gap-[4px] items-center">
          <motion.span
            layout
            className="w-[14px] h-[5px] rounded-full bg-white"
          />
          <span className="w-[5px] h-[5px] rounded-full bg-white opacity-40" />
          <span className="w-[5px] h-[5px] rounded-full bg-white opacity-40" />
          <span className="w-[5px] h-[5px] rounded-full bg-white opacity-40" />
        </div>
      </motion.div>
    </motion.div>
  );
}
