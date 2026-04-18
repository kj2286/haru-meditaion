"use client";

import { use, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { getMeditationDetail } from "@/lib/data";
import { StatusBar } from "@/components/StatusBar";
import {
  IconBack,
  IconBgm,
  IconShare,
  IconLike,
  IconDownload,
  IconAdd,
  IconPlayerStop,
  IconPlay,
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
  staggerContainer,
  softSpring,
  cardPress,
} from "@/lib/motion";

const expandTransition = { duration: 0.55, ease } as const;

export default function MeditationDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const detail = getMeditationDetail(id);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [viewportH, setViewportH] = useState(844);
  const [heartRate, setHeartRate] = useState(72);
  const [comfort, setComfort] = useState(68);
  const [equanimity, setEquanimity] = useState(71);
  const [clarity, setClarity] = useState(64);
  const [waveStyle, setWaveStyle] = useState<1 | 2>(1);
  const [waveMenuOpen, setWaveMenuOpen] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const historyRef = useRef<Array<{ t: number; mb: number }>>([]);
  const startTimeRef = useRef<number>(0);
  const sumsRef = useRef({ c: 0, e: 0, cl: 0, n: 0 });

  useEffect(() => {
    const sync = () => setViewportH(window.innerHeight);
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const tick = (v: number, min: number, max: number, spread: number) => {
      const bias = Math.random() < 0.1 ? spread : 0;
      return Math.round(
        Math.max(min, Math.min(max, v + (Math.random() * spread * 2 - spread) + bias)),
      );
    };
    const interval = setInterval(() => {
      setHeartRate((v) => tick(v, 60, 88, 1.5));
      setComfort((v) => {
        const nv = tick(v, 48, 96, 2.5);
        sumsRef.current.c += nv;
        return nv;
      });
      setEquanimity((v) => {
        const nv = tick(v, 45, 94, 2.5);
        sumsRef.current.e += nv;
        return nv;
      });
      setClarity((v) => {
        const nv = tick(v, 42, 92, 2.5);
        sumsRef.current.cl += nv;
        sumsRef.current.n += 1;
        const mb =
          (sumsRef.current.c + sumsRef.current.e + sumsRef.current.cl) /
          (sumsRef.current.n * 3);
        historyRef.current.push({
          t: Date.now() - startTimeRef.current,
          mb,
        });
        return nv;
      });
    }, 1100);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handlePlay = () => {
    if (!hasPlayed) {
      startTimeRef.current = Date.now();
      historyRef.current = [];
      sumsRef.current = { c: 0, e: 0, cl: 0, n: 0 };
    }
    setIsFullscreen(true);
    setIsPlaying(true);
    setHasPlayed(true);
    setIsEnded(false);
  };

  const handleEnd = () => {
    setIsPlaying(false);
    setIsEnded(true);
  };

  const handleCloseReport = () => {
    setIsEnded(false);
    setIsFullscreen(false);
    setHasPlayed(false);
    historyRef.current = [];
    sumsRef.current = { c: 0, e: 0, cl: 0, n: 0 };
  };

  const avgComfort =
    sumsRef.current.n > 0
      ? Math.round(sumsRef.current.c / sumsRef.current.n)
      : comfort;
  const avgEquanimity =
    sumsRef.current.n > 0
      ? Math.round(sumsRef.current.e / sumsRef.current.n)
      : equanimity;
  const avgClarity =
    sumsRef.current.n > 0
      ? Math.round(sumsRef.current.cl / sumsRef.current.n)
      : clarity;

  const handlePausePlay = () => {
    setIsPlaying((v) => {
      if (!v) setHasPlayed(true);
      return !v;
    });
  };

  const showBrainOverlay = isFullscreen && isPlaying;
  const showMiniBrain = isFullscreen && !isPlaying && hasPlayed;

  return (
    <div
      className="relative mx-auto w-full max-w-[375px] bg-black overflow-hidden"
      style={{ minHeight: "100vh" }}
    >
      <motion.div
        initial={false}
        animate={{ height: isFullscreen ? viewportH : 300 }}
        transition={expandTransition}
        className="relative w-full overflow-hidden"
      >
        <motion.img
          layoutId={`thumb-${id}`}
          src={detail.backgroundImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Playing: image dimmer (keeps photo subtly visible) */}
        <AnimatePresence>
          {showBrainOverlay && (
            <motion.div
              key="playing-dimmer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease }}
              className="absolute inset-0 pointer-events-none"
              style={{ zIndex: 3, background: "#050410" }}
            />
          )}
        </AnimatePresence>

        {/* Playing: bottom gradient breathing (reacts to heart rate) */}
        <AnimatePresence>
          {showBrainOverlay && (
            <motion.div
              key="playing-gradient"
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0.78, 1, 0.78],
                scale: [0.96, 1.05, 0.96],
                filter: `hue-rotate(${Math.max(-90, Math.min(55, (heartRate - 73) * 5))}deg) saturate(${(0.9 + (heartRate - 64) / 36).toFixed(2)})`,
              }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: {
                  duration: 5.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
                scale: {
                  duration: 5.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
                filter: { duration: 1.6, ease: "easeInOut" },
              }}
              className="absolute inset-x-0 bottom-0 pointer-events-none"
              style={{
                zIndex: 4,
                height: "62%",
                background:
                  "linear-gradient(180deg, rgba(6,4,20,0) 0%, rgba(124,74,212,0.38) 36%, rgba(209,89,200,0.65) 68%, rgba(255,74,136,0.92) 100%)",
                transformOrigin: "center bottom",
              }}
            />
          )}
        </AnimatePresence>

        <motion.div
          animate={{ opacity: isFullscreen ? 0.25 : 0.4 }}
          transition={expandTransition}
          className="absolute inset-0 bg-black pointer-events-none"
          style={{ zIndex: 1 }}
        />
        <div
          className="absolute top-0 left-0 right-0 h-[180px] opacity-30 pointer-events-none"
          style={{
            zIndex: 1,
            background: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0) 94%)",
          }}
        />
        <motion.div
          animate={{ opacity: isFullscreen ? 1 : 0 }}
          transition={expandTransition}
          className="absolute bottom-0 left-0 right-0 h-[440px] pointer-events-none"
          style={{
            zIndex: 1,
            background:
              "linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)",
          }}
        />

        <StatusBar />

        <motion.div
          layout
          transition={expandTransition}
          className="relative z-10 flex items-center justify-between px-[20px] py-[12px]"
        >
          <motion.div {...iconPress}>
            <button
              onClick={() => router.back()}
              className="w-[24px] h-[24px] flex items-center justify-center"
              aria-label="뒤로가기"
            >
              <IconBack />
            </button>
          </motion.div>
          <AnimatePresence mode="wait" initial={false}>
            {!isFullscreen && (
              <motion.div
                key="detail-actions"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease }}
                variants={staggerContainer(0.06)}
                className="flex gap-[6px]"
              >
                {[IconBgm, IconShare, IconLike].map((Icon, i) => (
                  <motion.button key={i} variants={fadeSlideUp} {...iconPress}>
                    <Icon />
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Right action rail - hidden when playing */}
        <AnimatePresence>
          {isFullscreen && !isPlaying && (
            <motion.div
              key="full-rail"
              variants={staggerContainer(0.07)}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.35, delay: 0.15 }}
              className="absolute top-[102px] right-[10px] flex flex-col gap-[21px] z-20"
            >
              {[IconBgm, IconAdd, IconShare, IconDownload, IconLike].map(
                (Icon, i) => (
                  <motion.button key={i} variants={fadeSlideUp} {...iconPress}>
                    <Icon />
                  </motion.button>
                ),
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Detail play buttons */}
        <AnimatePresence mode="wait" initial={false}>
          {!isFullscreen && (
            <motion.div
              key="detail-play"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.25, ease }}
              className="absolute top-[130px] left-1/2 -translate-x-1/2 w-[286px] flex items-center justify-between z-10"
            >
              <motion.div {...iconPress}>
                <IconPlayerStop />
              </motion.div>
              <motion.button
                whileTap={{ scale: 0.92 }}
                whileHover={{ scale: 1.05 }}
                transition={softSpring}
                aria-label="재생"
                onClick={handlePlay}
              >
                <IconPlay />
              </motion.button>
              <motion.div {...iconPress}>
                <IconRepeat />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chevron - hidden when playing */}
        <AnimatePresence>
          {isFullscreen && !isPlaying && (
            <motion.div
              key="full-chevron"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.35, delay: 0.2, ease }}
              className="absolute left-[20px] top-[540px] z-10"
            >
              <motion.div
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.94 }}
                transition={softSpring}
              >
                <IconChevronUp />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Title row - hidden when playing */}
        <AnimatePresence>
          {isFullscreen && !isPlaying && (
            <motion.div
              key="full-title"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.4, delay: 0.25, ease }}
              className="absolute left-[20px] top-[596px] w-[335px] z-10 flex items-center justify-between"
            >
              <h2 className="text-[22px] text-white font-medium leading-[28px]">
                {detail.title}
              </h2>
              <motion.button
                whileTap={{ scale: 0.95 }}
                transition={softSpring}
                className="flex items-center gap-[6px] bg-black/20 rounded-full pl-[12px] pr-[10px] h-[28px]"
              >
                <span className="text-[12px] text-[#ebebf5] opacity-90">
                  설명 Skip
                </span>
                <IconSkip />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* LINK connected indicator - top center, only when playing */}
        <AnimatePresence>
          {showBrainOverlay && (
            <motion.div
              key="link-indicator"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.35, delay: 0.15, ease }}
              className="absolute top-[58px] left-1/2 -translate-x-1/2 flex items-center gap-[5px] h-[22px] pl-[8px] pr-[10px] rounded-full"
              style={{
                zIndex: 26,
                background:
                  "linear-gradient(135deg, rgba(52,199,89,0.2) 0%, rgba(52,199,89,0.06) 100%)",
                border: "1px solid rgba(52,199,89,0.3)",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
              }}
            >
              <span
                className="w-[6px] h-[6px] rounded-full bg-[#34c759]"
                style={{ boxShadow: "0 0 6px rgba(52,199,89,0.7)" }}
              />
              <span className="text-[10px] font-semibold text-[#8affb4] tracking-[-0.1px] whitespace-nowrap">
                LINK 연결됨
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wave style dropdown - only when playing */}
        <AnimatePresence>
          {showBrainOverlay && (
            <motion.div
              key="wave-dropdown"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.3, delay: 0.2, ease }}
              className="absolute top-[56px] right-[16px]"
              style={{ zIndex: 26 }}
            >
              <motion.button
                onClick={() => setWaveMenuOpen((o) => !o)}
                whileTap={{ scale: 0.94 }}
                className="flex items-center gap-[5px] pl-[10px] pr-[8px] h-[24px] rounded-full"
                style={{
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  backdropFilter: "blur(10px)",
                  WebkitBackdropFilter: "blur(10px)",
                }}
                aria-label="뇌파 스타일"
              >
                <span className="text-[11px] font-medium text-white/85 tracking-[-0.1px]">
                  뇌파 {waveStyle}
                </span>
                <motion.svg
                  animate={{ rotate: waveMenuOpen ? 180 : 0 }}
                  transition={{ duration: 0.22, ease }}
                  width="9"
                  height="9"
                  viewBox="0 0 9 9"
                  aria-hidden
                >
                  <path
                    d="M2 3.3 L4.5 5.8 L7 3.3"
                    stroke="rgba(255,255,255,0.8)"
                    strokeWidth="1.3"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </motion.svg>
              </motion.button>

              <AnimatePresence>
                {waveMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.95 }}
                    transition={{ duration: 0.18, ease }}
                    className="absolute top-[30px] right-0 rounded-[12px] overflow-hidden"
                    style={{
                      background: "rgba(30,27,46,0.94)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      backdropFilter: "blur(16px)",
                      WebkitBackdropFilter: "blur(16px)",
                      boxShadow: "0 8px 22px rgba(0,0,0,0.4)",
                      minWidth: 100,
                      transformOrigin: "top right",
                    }}
                  >
                    {[1, 2].map((n) => (
                      <button
                        key={n}
                        onClick={() => {
                          setWaveStyle(n as 1 | 2);
                          setWaveMenuOpen(false);
                        }}
                        className={`block w-full text-left px-[12px] py-[8px] text-[12px] transition-colors ${waveStyle === n ? "text-white bg-white/[0.08]" : "text-white/60 hover:bg-white/[0.04]"}`}
                      >
                        뇌파 {n}
                      </button>
                    ))}
                    <div
                      aria-hidden
                      className="h-px mx-[10px] my-[2px] bg-white/[0.08]"
                    />
                    <button
                      onClick={() => {
                        setWaveMenuOpen(false);
                        handleEnd();
                      }}
                      className="block w-full text-left px-[12px] py-[8px] text-[12px] text-[#c8bcff] hover:bg-white/[0.04] transition-colors"
                    >
                      명상 완료
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Brain wave overlay - playing state */}
        <AnimatePresence>
          {showBrainOverlay && (
            <motion.div
              key="brain-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease }}
              className="absolute left-0 right-0 flex flex-col items-center"
              style={{ zIndex: 12, top: Math.round(viewportH * 0.26) }}
            >
              {/* Heart rate */}
              <div className="flex flex-col items-center">
                <div className="mb-[10px]">
                  <svg width="26" height="24" viewBox="0 0 26 24" fill="none">
                    <path
                      d="M13 21.5S2 14.6 2 8A5 5 0 0113 5a5 5 0 0111 3c0 6.6-11 13.5-11 13.5z"
                      stroke="rgba(255,255,255,0.9)"
                      strokeWidth="1.3"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="flex items-end gap-[8px]">
                  <span className="text-[72px] font-semibold text-white leading-none tracking-[-3px] tabular-nums">
                    {heartRate}
                  </span>
                  <span className="text-[14px] text-white/45 mb-[11px] tracking-[0.3px] font-medium">
                    BPM
                  </span>
                </div>
              </div>

              {/* Brain wave */}
              <div className="mt-[18px]">
                {waveStyle === 1 ? (
                  <BrainWave heartRate={heartRate} width={335} height={70} />
                ) : (
                  <BrainWave2 heartRate={heartRate} width={335} height={90} />
                )}
              </div>

              {/* Brain metrics — single glass card, divided */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2, ease }}
                className="flex mt-[26px] self-stretch mx-[20px] rounded-[16px] overflow-hidden"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255,250,240,0.08) 0%, rgba(255,246,232,0.03) 100%)",
                  backdropFilter: "blur(16px) saturate(140%)",
                  WebkitBackdropFilter: "blur(16px) saturate(140%)",
                }}
              >
                <MetricCell
                  label="편안함"
                  value={comfort}
                  icon={<IconComfort />}
                />
                <div
                  aria-hidden
                  className="w-px self-stretch my-[10px]"
                  style={{ background: "rgba(255,255,255,0.07)" }}
                />
                <MetricCell
                  label="평정심"
                  value={equanimity}
                  icon={<IconEquanimity />}
                />
                <div
                  aria-hidden
                  className="w-px self-stretch my-[10px]"
                  style={{ background: "rgba(255,255,255,0.07)" }}
                />
                <MetricCell
                  label="명료함"
                  value={clarity}
                  icon={<IconClarity />}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mini brain badge - paused state (after having played) */}
        <AnimatePresence>
          {showMiniBrain && (
            <motion.div
              key="mini-brain"
              initial={{ opacity: 0, x: -14, scale: 0.88 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -14, scale: 0.88 }}
              transition={{ ...softSpring }}
              className="absolute left-[20px] top-[104px] rounded-[14px] px-[13px] py-[10px]"
              style={{
                zIndex: 22,
                background: "rgba(16,13,28,0.88)",
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
                border: "1px solid rgba(255,255,255,0.1)",
                boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
              }}
            >
              <div className="flex items-center gap-[5px] mb-[7px]">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M6 10.5S1.5 7.7 1.5 4.3A2.63 2.63 0 016 2a2.63 2.63 0 014.5 2.3C10.5 7.7 6 10.5 6 10.5z"
                    fill="#ff2d55"
                  />
                </svg>
                <motion.span
                  key={heartRate}
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="text-[15px] font-bold text-white leading-none"
                >
                  {heartRate}
                </motion.span>
                <span className="text-[10px] text-white/45 leading-none">
                  BPM
                </span>
              </div>
              <div className="flex gap-[12px]">
                {[
                  { label: "편안함", value: comfort, color: "#34c759" },
                  { label: "평정심", value: equanimity, color: "#c8bcff" },
                  { label: "명료함", value: clarity, color: "#5ac8fa" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex flex-col items-center">
                    <motion.span
                      key={value}
                      initial={{ opacity: 0.6 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      className="text-[13px] font-semibold leading-none"
                      style={{ color }}
                    >
                      {value}
                    </motion.span>
                    <span className="text-[9px] text-white/40 mt-[3px]">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress bar */}
        <motion.div
          layout
          transition={expandTransition}
          className="absolute z-10"
          style={
            isFullscreen
              ? { left: 20, right: 20, top: 652 }
              : { left: 20, right: 20, bottom: 14 }
          }
        >
          <AnimatePresence mode="wait" initial={false}>
            {!isFullscreen && (
              <motion.p
                key="detail-time"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="text-[12px] text-[#ebebf5] opacity-70 leading-[14px]"
              >
                00:00 / {detail.duration}
              </motion.p>
            )}
          </AnimatePresence>
          <div className="relative mt-[6px] w-full h-[2px] bg-white/20 rounded-full">
            <motion.div
              animate={{ width: isFullscreen ? "33%" : "4%" }}
              transition={{ duration: 0.6, ease, delay: isFullscreen ? 0.2 : 0 }}
              className="absolute top-0 left-0 h-full bg-white rounded-full"
            />
            <motion.div
              animate={{ left: isFullscreen ? "33%" : "0%" }}
              transition={{ duration: 0.6, ease, delay: isFullscreen ? 0.2 : 0 }}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[10px] h-[10px] bg-white rounded-full shadow"
            />
          </div>
          <AnimatePresence>
            {isFullscreen && (
              <motion.div
                key="full-times"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, delay: 0.25 }}
                className="flex justify-between mt-[8px]"
              >
                <span className="text-[12px] text-[#ebebf5] opacity-70 leading-[14px]">
                  03:16
                </span>
                <span className="text-[12px] text-[#ebebf5] opacity-70 leading-[14px]">
                  {detail.duration}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
          <motion.button
            onClick={() => setIsFullscreen((v) => !v)}
            whileTap={{ scale: 0.88 }}
            transition={softSpring}
            className="absolute right-0 top-[2px] w-[22px] h-[22px] flex items-center justify-center"
            aria-label={isFullscreen ? "전체화면 종료" : "전체화면"}
          >
            <IconFullscreen />
          </motion.button>
        </motion.div>

        {/* Fullscreen player controls */}
        <AnimatePresence>
          {isFullscreen && (
            <motion.div
              key="full-controls"
              variants={staggerContainer(0.06)}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.35, delay: 0.2, ease }}
              className="absolute left-0 right-0 top-[690px] z-10 flex items-center justify-between px-[22px]"
            >
              <motion.button
                variants={fadeSlideUp}
                whileTap={{ scale: 0.88 }}
                transition={softSpring}
                onClick={handleEnd}
                aria-label="종료"
              >
                <IconPlayerStop />
              </motion.button>
              <motion.div variants={fadeSlideUp} {...iconPress}>
                <IconSkipBack />
              </motion.div>
              <motion.button
                variants={fadeSlideUp}
                whileTap={{ scale: 0.92 }}
                whileHover={{ scale: 1.05 }}
                transition={softSpring}
                aria-label={isPlaying ? "일시정지" : "재생"}
                onClick={handlePausePlay}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isPlaying ? (
                    <motion.div
                      key="pause"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.18 }}
                    >
                      <IconPause />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="play"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.18 }}
                    >
                      <IconPlay />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
              <motion.div variants={fadeSlideUp} {...iconPress}>
                <IconSkipForward />
              </motion.div>
              <motion.div variants={fadeSlideUp} {...iconPress}>
                <IconRepeat />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isFullscreen && (
            <motion.div
              key="home-indicator"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="absolute bottom-[8px] left-1/2 -translate-x-1/2 w-[134px] h-[5px] bg-white rounded-full z-10"
            />
          )}
        </AnimatePresence>

        {/* Ended: blur overlay + report */}
        <AnimatePresence>
          {isEnded && (
            <motion.div
              key="ended-blur"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease }}
              className="absolute inset-0"
              style={{
                zIndex: 40,
                backdropFilter: "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
                background: "rgba(6,4,16,0.55)",
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isEnded && (
            <ReportSheet
              key="report-sheet"
              comfort={avgComfort}
              equanimity={avgEquanimity}
              clarity={avgClarity}
              history={historyRef.current}
              onClose={handleCloseReport}
            />
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {!isFullscreen && (
          <motion.div
            key="detail-body"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <motion.div
              variants={staggerContainer(0.08)}
              initial="hidden"
              animate="show"
              className="flex flex-col gap-[16px] p-[20px]"
            >
              <motion.div
                variants={fadeSlideUp}
                className="flex items-center gap-[10px]"
              >
                <div className="w-[50px] h-[50px] rounded-full overflow-hidden bg-zinc-700">
                  <img
                    src={detail.teacherAvatar}
                    alt={detail.teacher}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-[18px] text-white">{detail.teacher}</p>
              </motion.div>

              <motion.div
                variants={fadeSlideUp}
                className="flex flex-col gap-[6px]"
              >
                <h1 className="text-[20px] font-semibold text-white leading-[20px]">
                  {detail.title}
                </h1>
                <p className="text-[13px] text-[#8e8e8e] leading-[1.3] whitespace-pre-line">
                  {detail.description}
                </p>
              </motion.div>
            </motion.div>

            <motion.div
              variants={staggerContainer(0.07)}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              className="flex flex-col"
            >
              {detail.days.map((day) => (
                <motion.div
                  key={day.day}
                  variants={fadeSlideUp}
                  whileTap={{ scale: 0.98 }}
                  transition={softSpring}
                  className="flex items-center gap-[14px] px-[20px] py-[6px] cursor-pointer"
                >
                  <div className="w-[63px] h-[63px] rounded-full overflow-hidden bg-zinc-800 shrink-0">
                    <img src={day.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <p className="text-[15px] font-semibold text-white leading-[27px]">
                      Day {day.day} {day.title}
                    </p>
                    <p className="text-[13px] text-white opacity-60 leading-[20px]">
                      {day.duration}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              variants={staggerContainer(0.06)}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-40px" }}
              className="flex flex-col gap-[15px] pl-[20px] py-[40px]"
            >
              <motion.h2
                variants={fadeSlideUp}
                className="text-[18px] font-semibold text-white leading-[24px]"
              >
                연관 콘텐츠 ({detail.related.length})
              </motion.h2>
              <div className="flex gap-[9px] overflow-x-auto no-scrollbar">
                {detail.related.map((r) => (
                  <motion.div
                    key={r.id}
                    variants={fadeSlideUp}
                    {...cardPress}
                    className="flex flex-col gap-[10px] shrink-0 w-[136px]"
                  >
                    <div className="w-[136px] h-[168px] overflow-hidden bg-zinc-800">
                      <img
                        src={r.image}
                        alt={r.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col gap-[1px]">
                      <p className="text-[15px] text-white leading-[18px] whitespace-pre-line">
                        {r.title}
                      </p>
                      <p className="text-[13px] text-white opacity-60 leading-[20px]">
                        {r.subtitle}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MetricCell({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex-1 flex flex-col justify-between px-[12px] py-[11px] h-[72px]">
      <div className="flex items-center justify-between">
        <span className="text-[10.5px] text-white/70 tracking-[-0.1px] font-medium">
          {label}
        </span>
        <span className="opacity-70">{icon}</span>
      </div>
      <span className="text-[22px] font-semibold text-white/95 tabular-nums leading-none tracking-[-0.7px]">
        {value}
      </span>
    </div>
  );
}

function IconComfort() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M1 7.5c1.5-3 3.5-3 5 0s3.5 3 5 0s2-2 3 0"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="1.1"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconEquanimity() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden>
      <circle
        cx="7"
        cy="7"
        r="5"
        stroke="rgba(255,255,255,0.8)"
        strokeWidth="1.1"
        fill="none"
      />
      <circle cx="7" cy="7" r="1.3" fill="rgba(255,255,255,0.9)" />
    </svg>
  );
}

function ReportSheet({
  comfort,
  equanimity,
  clarity,
  history,
  onClose,
}: {
  comfort: number;
  equanimity: number;
  clarity: number;
  history: Array<{ t: number; mb: number }>;
  onClose: () => void;
}) {
  const overall = Math.round((comfort + equanimity + clarity) / 3);
  return (
    <motion.div
      initial={{ y: 600, opacity: 0.6 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 600, opacity: 0 }}
      transition={{ ...softSpring, stiffness: 240, damping: 32 }}
      className="absolute left-0 right-0 bottom-0 rounded-t-[28px] overflow-hidden"
      style={{
        zIndex: 50,
        background:
          "linear-gradient(180deg, rgba(32,28,48,0.96) 0%, rgba(18,15,30,0.98) 100%)",
        border: "1px solid rgba(255,255,255,0.08)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        boxShadow: "0 -12px 40px rgba(0,0,0,0.5)",
      }}
    >
      <div className="pt-[10px] pb-[22px] px-[24px]">
        <div
          aria-hidden
          className="mx-auto w-[40px] h-[4px] rounded-full bg-white/15"
        />

        <div className="mt-[14px] flex items-center justify-between">
          <span className="text-[11px] font-medium text-white/45 tracking-[0.5px] uppercase">
            Meditation Report
          </span>
          <button
            onClick={onClose}
            aria-label="닫기"
            className="w-[24px] h-[24px] flex items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/10 transition-colors"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
              <path
                d="M2 2 L8 8 M8 2 L2 8"
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <h2 className="mt-[6px] text-[22px] font-semibold text-white leading-[28px] tracking-[-0.5px]">
          명상 분석 리포트
        </h2>
        <p className="mt-[2px] text-[12px] text-white/50 leading-[16px]">
          종합 점수{" "}
          <span className="text-[#c8bcff] font-semibold">{overall}</span>
          점 · 오늘 잘 집중했어요
        </p>

        <div className="mt-[18px] flex items-stretch">
          <Avg label="편안함" value={comfort} color="#7ce28e" />
          <div className="w-px self-stretch bg-white/[0.08] my-[4px]" />
          <Avg label="평정심" value={equanimity} color="#c8bcff" />
          <div className="w-px self-stretch bg-white/[0.08] my-[4px]" />
          <Avg label="명료함" value={clarity} color="#7cd8ff" />
        </div>

        <div className="mt-[18px]">
          <div className="flex items-baseline justify-between mb-[6px]">
            <span className="text-[13px] font-semibold text-white tracking-[-0.1px]">
              Mind · Body 변화
            </span>
            <span className="text-[10px] text-white/40">시간 →</span>
          </div>
          <MindBodyChart history={history} width={327} height={80} />
        </div>

        <button
          onClick={() => {
            onClose();
            window.location.href = "/my/records";
          }}
          className="mt-[18px] w-full h-[48px] rounded-[14px] flex items-center justify-between px-[16px] transition-colors"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <span className="text-[13px] font-medium text-white/85">
            지난 기록
          </span>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
            <path
              d="M5 3 L9 7 L5 11"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}

function Avg({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex-1 flex flex-col items-center py-[4px]">
      <span className="text-[11px] text-white/55 tracking-[-0.1px]">
        {label}
      </span>
      <span
        className="mt-[6px] text-[26px] font-bold tabular-nums leading-none tracking-[-0.8px]"
        style={{ color }}
      >
        {value}
      </span>
    </div>
  );
}

function MindBodyChart({
  history,
  width,
  height,
}: {
  history: Array<{ t: number; mb: number }>;
  width: number;
  height: number;
}) {
  const data =
    history.length >= 2
      ? history
      : [
          { t: 0, mb: 55 },
          { t: 1, mb: 58 },
          { t: 2, mb: 62 },
          { t: 3, mb: 68 },
          { t: 4, mb: 72 },
          { t: 5, mb: 75 },
          { t: 6, mb: 78 },
        ];

  const padY = 10;
  const values = data.map((d) => d.mb);
  const minV = Math.min(...values, 40);
  const maxV = Math.max(...values, 90);
  const range = Math.max(1, maxV - minV);

  const points = data.map((d, i) => ({
    x: (i / (data.length - 1)) * width,
    y:
      height -
      padY -
      ((d.mb - minV) / range) * (height - padY * 2),
  }));

  const pathD = points
    .map((p, i) =>
      i === 0
        ? `M${p.x.toFixed(1)},${p.y.toFixed(1)}`
        : `L${p.x.toFixed(1)},${p.y.toFixed(1)}`,
    )
    .join(" ");
  const fillPath = `${pathD} L${width},${height} L0,${height} Z`;

  const lastY = points[points.length - 1].y;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
    >
      <defs>
        <linearGradient id="mbFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(200,188,255,0.35)" />
          <stop offset="100%" stopColor="rgba(200,188,255,0)" />
        </linearGradient>
        <linearGradient id="mbStroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(200,188,255,0.4)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.95)" />
        </linearGradient>
      </defs>
      <path d={fillPath} fill="url(#mbFill)" />
      <path
        d={pathD}
        stroke="url(#mbStroke)"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={width} cy={lastY} r="8" fill="rgba(255,255,255,0.15)" />
      <circle cx={width} cy={lastY} r="3.5" fill="#ffffff" />
    </svg>
  );
}

function IconClarity() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M7 1.5 L7.9 6.1 L12.5 7 L7.9 7.9 L7 12.5 L6.1 7.9 L1.5 7 L6.1 6.1 Z"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="0.9"
        fill="rgba(255,255,255,0.18)"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BrainWave({
  heartRate,
  width = 335,
  height = 70,
}: {
  heartRate: number;
  width?: number;
  height?: number;
}) {
  const POINTS = 90;
  const INTERVAL = 55;
  const [, force] = useState(0);
  const bufferRef = useRef<number[]>(Array(POINTS).fill(0));
  const tickRef = useRef(0);

  useEffect(() => {
    const id = setInterval(() => {
      tickRef.current += 1;
      const t = tickRef.current;

      const base =
        Math.sin(t * 0.18) * 0.35 +
        Math.sin(t * 0.42 + 1.2) * 0.22 +
        Math.sin(t * 0.73 + 2.5) * 0.14 +
        (Math.random() - 0.5) * 0.1;

      const beatTicks = Math.max(
        8,
        Math.round(60000 / heartRate / INTERVAL),
      );
      const beatPhase = t % beatTicks;
      let pulse = 0;
      if (beatPhase < 4) {
        pulse = -1.6 * Math.sin((beatPhase / 4) * Math.PI);
      } else if (beatPhase < 6) {
        pulse = 0.4 * Math.sin(((beatPhase - 4) / 2) * Math.PI);
      }

      bufferRef.current = [
        ...bufferRef.current.slice(1),
        base + pulse,
      ];
      force((v) => v + 1);
    }, INTERVAL);
    return () => clearInterval(id);
  }, [heartRate]);

  const halfWidth = width / 2;
  const midY = height / 2;
  const points = bufferRef.current;
  const stepX = halfWidth / (points.length - 1);
  const amp = height / 3;

  const pathD = points
    .map((v, i) => {
      const x = i * stepX;
      const y = midY + v * amp;
      return i === 0
        ? `M${x.toFixed(1)},${y.toFixed(1)}`
        : `L${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const lastVal = points[points.length - 1];
  const dotY = midY + lastVal * amp;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      aria-hidden
    >
      <defs>
        <linearGradient id="bwGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(160,190,255,0)" />
          <stop offset="15%" stopColor="rgba(160,190,255,0.2)" />
          <stop offset="70%" stopColor="rgba(180,210,255,0.65)" />
          <stop offset="100%" stopColor="rgba(220,235,255,1)" />
        </linearGradient>
        <radialGradient id="bwGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="rgba(200,220,255,0.9)" />
          <stop offset="40%" stopColor="rgba(120,170,255,0.4)" />
          <stop offset="100%" stopColor="rgba(120,170,255,0)" />
        </radialGradient>
      </defs>

      <path
        d={pathD}
        stroke="url(#bwGrad)"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Center glow halo */}
      <circle cx={halfWidth} cy={dotY} r="18" fill="url(#bwGlow)" />
      <circle
        cx={halfWidth}
        cy={dotY}
        r="4.5"
        fill="rgba(200,220,255,0.9)"
      />
      <circle cx={halfWidth} cy={dotY} r="2" fill="#ffffff" />
    </svg>
  );
}

function BrainWave2({
  heartRate,
  width = 335,
  height = 90,
}: {
  heartRate: number;
  width?: number;
  height?: number;
}) {
  const [, force] = useState(0);
  const tRef = useRef(0);

  useEffect(() => {
    const id = setInterval(() => {
      tRef.current += 0.06 + (heartRate - 72) / 1200;
      force((v) => v + 1);
    }, 40);
    return () => clearInterval(id);
  }, [heartRate]);

  const numPoints = 70;
  const midY = height / 2;
  const amp = height * 0.22;
  const t = tRef.current;

  const waveAt = (x: number) => {
    const phase = (x / width) * Math.PI * 2.5;
    return (
      midY +
      Math.sin(phase + t * 1.1) * amp * 0.48 +
      Math.sin(phase * 1.7 + t * 0.75) * amp * 0.28 +
      Math.sin(phase * 0.55 + t * 1.6) * amp * 0.16
    );
  };

  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= numPoints; i++) {
    const x = (i / numPoints) * width;
    pts.push({ x, y: waveAt(x) });
  }

  const linePath = pts
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`,
    )
    .join(" ");
  const fillPath = linePath + ` L${width},${height} L0,${height} Z`;

  const centerY = waveAt(width / 2);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      aria-hidden
    >
      <defs>
        <linearGradient id="bw2line" x1="0" x2="1" y1="0.5" y2="0.5">
          <stop offset="0%" stopColor="rgba(255,255,255,0.25)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.75)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.95)" />
        </linearGradient>
        <radialGradient id="bw2glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
          <stop offset="55%" stopColor="rgba(255,255,255,0.18)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>

      <path
        d={linePath}
        stroke="url(#bw2line)"
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <circle cx={width / 2} cy={centerY} r="16" fill="url(#bw2glow)" />
      <circle
        cx={width / 2}
        cy={centerY}
        r="5"
        fill="#ffffff"
      />
    </svg>
  );
}
