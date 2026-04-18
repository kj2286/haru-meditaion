"use client";

import { motion } from "motion/react";
import { fadeSlideUp, staggerContainer } from "@/lib/motion";

type Props = {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
};

export function StaggerSection({ children, className, stagger }: Props) {
  return (
    <motion.div
      className={className}
      variants={staggerContainer(stagger)}
      initial="hidden"
      animate="show"
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div variants={fadeSlideUp} className={className}>
      {children}
    </motion.div>
  );
}
