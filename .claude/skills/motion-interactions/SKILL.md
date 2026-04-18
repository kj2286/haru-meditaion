---
name: motion-interactions
description: Apply Framer-style motion interactions using the Motion library (formerly Framer Motion). Use when adding page transitions, gesture feedback, staggered reveals, scroll-triggered animations, shared-layout transitions, or high-impact micro-interactions to a React/Next.js app.
version: 1.0.0
scope: project
---

# Motion Interactions

Framer-quality motion for the HARU Next.js app, built on the **Motion** library (formerly Framer Motion, v11+). Applies the motion guidance from the official `frontend-design` skill: focus on a few high-impact moments rather than scattering micro-interactions.

## Install

```bash
npm install motion
```

Import from `motion/react` in client components:

```tsx
"use client";
import { motion, AnimatePresence } from "motion/react";
```

## Design Principles

1. **High-impact over scatter** — one well-orchestrated page load with staggered reveals beats ten tiny bounces. Pick two or three moments per screen.
2. **Physical, not mechanical** — prefer spring physics for gestures (`type: "spring"`), ease curves for scheduled motion (`ease: [0.22, 1, 0.36, 1]`).
3. **Respect reduced motion** — wrap with `MotionConfig reducedMotion="user"` at the layout.
4. **Mobile-first restraint** — short durations (150–450ms), subtle travel (4–16px), opacity + transform only.
5. **Choreography** — use `staggerChildren` for list reveals, shared `layoutId` for thumbnail→detail transitions.

## Motion Vocabulary (HARU-specific)

| Interaction | Technique | Token |
|---|---|---|
| Tab press | `whileTap={{ scale: 0.96 }}` | `tap` |
| Thumbnail press | `whileTap={{ scale: 0.97 }}` + hover lift | `card-press` |
| Hero reveal | stagger children, `y: 16→0`, `opacity: 0→1` | `hero-reveal` |
| List reveal | `staggerChildren: 0.06` | `list-stagger` |
| Page enter/exit | `AnimatePresence mode="wait"` | `page-transition` |
| Play/Pause swap | `AnimatePresence` with crossfade+scale | `player-toggle` |
| Progress thumb | `layout` prop | `progress-thumb` |
| Thumbnail → detail | shared `layoutId="meditation-{id}"` | `shared-hero` |
| Fullscreen icon | `whileTap={{ scale: 0.9, rotate: 5 }}` | `icon-press` |

## Easing / Spring Presets

Define once in `lib/motion.ts`:

```ts
export const ease = [0.22, 1, 0.36, 1] as const;         // gentle out
export const easeOut = [0.25, 0.46, 0.45, 0.94] as const; // snappy out
export const spring = { type: "spring", stiffness: 400, damping: 30 } as const;
export const softSpring = { type: "spring", stiffness: 260, damping: 28 } as const;
```

## Patterns

### 1. Staggered list reveal
```tsx
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } },
};
```

### 2. Tap + hover (thumbnail card)
```tsx
<motion.a
  whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
  whileTap={{ scale: 0.97 }}
  transition={spring}
/>
```

### 3. Page transition
```tsx
<AnimatePresence mode="wait">
  <motion.div
    key={pathname}
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.3, ease }}
  />
</AnimatePresence>
```

### 4. Icon tap feedback
```tsx
<motion.button whileTap={{ scale: 0.88 }} transition={spring}>
```

### 5. Shared layout (thumbnail → detail hero)
```tsx
<motion.img layoutId={`thumb-${id}`} src={...} />
```

## Application Plan (this repo)

- [x] Add `MotionConfig` with reduced-motion support to `app/layout.tsx`
- [x] Create `lib/motion.ts` shared tokens
- [x] Wrap home sections with staggered reveal (`StaggerSection`)
- [x] Add `whileHover`/`whileTap` to thumbnail cards
- [x] Bottom nav icons get `whileTap`
- [x] Detail page: Play button crossfade, back/full icon press
- [x] Fullscreen page: right-rail staggered entrance, chevron bounce

## Anti-Patterns

- Don't animate `width`/`height`/`top`/`left` — use `transform` + `layout`.
- Don't stack more than 3 simultaneous animations on one element.
- Don't use bounce for serious UI (play/pause, progress).
- Don't forget `will-change` on long-running animations — Motion handles it.
- Don't animate across route changes without `AnimatePresence mode="wait"`.

## Verification

1. `npm run dev` → home page: hero block fades+lifts in, sections stagger.
2. Tap a thumbnail → card dips (scale 0.97), detail page slides in.
3. Tap fullscreen icon → icon scale-rotates, fullscreen slides in.
4. Reduce motion in OS settings → all animations collapse to opacity only.
