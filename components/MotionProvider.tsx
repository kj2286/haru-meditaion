"use client";

import { MotionConfig, AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { pageTransition } from "@/lib/motion";

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        <motion.div
          key={pathname}
          initial={pageTransition.initial}
          animate={pageTransition.animate}
          exit={pageTransition.exit}
          transition={pageTransition.transition}
          className="flex-1"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}
