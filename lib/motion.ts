/**
 * Shared motion tokens for the HARU app.
 * See `.claude/skills/motion-interactions/SKILL.md` for usage guidance.
 */

export const ease = [0.22, 1, 0.36, 1] as const;
export const easeOut = [0.25, 0.46, 0.45, 0.94] as const;

export const spring = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
};

export const softSpring = {
  type: "spring" as const,
  stiffness: 260,
  damping: 28,
};

export const gentleSpring = {
  type: "spring" as const,
  stiffness: 200,
  damping: 25,
};

export const fadeSlideUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } },
};

export const staggerContainer = (stagger = 0.06) => ({
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: stagger, delayChildren: 0.08 },
  },
});

export const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.28, ease },
};

export const tapScale = {
  whileTap: { scale: 0.96 },
  transition: spring,
};

export const cardPress = {
  whileHover: { scale: 1.02, y: -2 },
  whileTap: { scale: 0.97 },
  transition: spring,
};

export const iconPress = {
  whileTap: { scale: 0.88 },
  transition: spring,
};
