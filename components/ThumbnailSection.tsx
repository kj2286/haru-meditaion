"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { MeditationItem } from "@/lib/data";
import { cardPress, fadeSlideUp, staggerContainer } from "@/lib/motion";

type Props = {
  title: string;
  items: MeditationItem[];
  showMore?: boolean;
  twoColumn?: boolean;
};

export function ThumbnailSection({ title, items, showMore, twoColumn }: Props) {
  return (
    <motion.section
      className="w-full flex flex-col gap-[16px]"
      variants={staggerContainer(0.08)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
    >
      <motion.div
        variants={fadeSlideUp}
        className="flex items-center justify-between h-[20px] w-[335px]"
      >
        <h2 className="text-[19px] font-semibold text-white leading-[24px]">
          {title}
        </h2>
        {showMore && (
          <button className="text-[13px] text-white opacity-50 leading-[20px]">
            더보기
          </button>
        )}
      </motion.div>

      {twoColumn ? (
        <motion.div
          variants={staggerContainer(0.08)}
          className="flex items-center justify-between w-[335px]"
        >
          {items.map((item) => (
            <ThumbnailCard key={item.id} item={item} />
          ))}
        </motion.div>
      ) : (
        <motion.div
          variants={staggerContainer(0.06)}
          className="flex gap-[11px] items-center overflow-x-auto no-scrollbar"
        >
          {items.map((item) => (
            <ThumbnailCard key={item.id} item={item} />
          ))}
        </motion.div>
      )}
    </motion.section>
  );
}

function ThumbnailCard({ item }: { item: MeditationItem }) {
  return (
    <motion.div variants={fadeSlideUp} className="shrink-0 w-[162px]">
      <motion.div {...cardPress} className="will-change-transform">
        <Link href={`/meditation/${item.id}`} className="flex flex-col gap-[8px]">
          <motion.div
            layoutId={`thumb-${item.id}`}
            className="relative w-[162px] h-[200px] overflow-hidden"
          >
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/10" />
          </motion.div>
          <div className="flex flex-col">
            <p className="text-[15px] text-white leading-[20px]">{item.title}</p>
            <p className="text-[13px] text-white opacity-60 leading-[20px]">
              {item.duration}
            </p>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}
