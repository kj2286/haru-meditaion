"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { StatusBar } from "@/components/StatusBar";
import { IconBack } from "@/components/PlayerIcons";
import {
  ease,
  fadeSlideUp,
  iconPress,
  softSpring,
  staggerContainer,
} from "@/lib/motion";

/**
 * LINK 밴드 착용 가이드 — Looxid Labs Link Band 2.0 공식 자료(linkband.store,
 * brunch.co.kr/@looxidlabs)와 동종 건식 EEG 헤드밴드(Muse, EMOTIV) 베스트
 * 프랙티스를 추려 사용자 친화적으로 재구성한 콘텐츠입니다.
 */

const before = [
  {
    title: "이마와 센서를 깨끗이",
    desc: "센서 면을 마른 천으로 닦고, 이마의 화장품·선크림·유분도 닦아내요. 얇은 막이 남으면 신호가 끊어져요.",
  },
  {
    title: "앞머리는 위로",
    desc: "이마 가운데~양쪽 위 영역(전전두엽)이 측정 부위예요. 앞머리가 끼면 신호가 잡히지 않아요.",
  },
  {
    title: "조용한 공간",
    desc: "EEG 신호는 마이크로볼트(μV) 단위로 약해요. 모니터·전기장판·형광등에서 한 걸음 떨어지면 잡음이 줄어요.",
  },
];

const steps = [
  {
    n: 1,
    title: "밴드를 머리 둘레에 맞추기",
    desc: "후면 고무 밴드를 손가락 두 마디 정도 늘려 잡고, 안쪽이 이마를 향하게 잡아요.",
  },
  {
    n: 2,
    title: "이마 정면에 수평으로",
    desc: "눈썹 위, 헤어라인 아래의 가운데 자리에 둡니다. 양쪽 센서가 같은 높이가 되도록 좌우 균형을 맞춰요.",
  },
  {
    n: 3,
    title: "센서를 피부에 직접",
    desc: "센서가 머리카락이 아닌 피부에 닿아야 해요. 피부가 너무 건조하면 살짝 물기를 묻히면 접촉이 좋아져요.",
  },
  {
    n: 4,
    title: "느슨하지도, 조이지도 않게",
    desc: "손가락 한 마디가 들어갈 정도로 부드럽게 고정. 너무 단단하면 흔들림이, 너무 느슨하면 신호 끊김이 생겨요.",
  },
  {
    n: 5,
    title: "30~60초 대기 후 시작",
    desc: "앱에서 신호 품질이 안정될 때까지 잠깐만 기다려요. 표시등이 초록이 되면 측정 준비 끝.",
  },
];

const troubleshoot = [
  {
    q: "신호가 자꾸 끊겨요",
    a: "센서 위치를 다시 잡아주세요. 머리카락이 끼지 않았는지, 피부가 너무 건조하지 않은지 확인하고, 천에 물을 살짝 묻혀 닿는 면을 닦아주면 좋아져요.",
  },
  {
    q: "그래프가 위아래로 튀어요",
    a: "표정근·턱 긴장·눈 깜빡임이 EEG에 잡혀 그래프를 흔들어요. 어깨와 턱에 힘을 빼고 시선을 한 곳에 두면 안정돼요.",
  },
  {
    q: "블루투스가 잡히지 않아요",
    a: "밴드 전원을 한 번 껐다 켜고, 앱을 종료 후 재실행해 보세요. 다른 BT 기기(이어폰·스피커)와 동시에 연결되어 있으면 끊고 시도하세요.",
  },
  {
    q: "충전 표시가 이상해요",
    a: "후면 USB-C/POGO 단자에 동봉된 케이블을 연결해요. 빨간불이 충전 중, 초록불이 완충. 충전 중에는 착용하지 말아주세요.",
  },
];

const edgeCases = [
  {
    icon: "👓",
    title: "안경 쓰는 경우",
    desc: "플라스틱 프레임은 영향이 거의 없어요. 금속 프레임·체인 안경은 신호에 약간 간섭할 수 있으니 측정 시작 후 신호 품질을 한 번 확인해 주세요.",
  },
  {
    icon: "💇",
    title: "머리숱이 많다면",
    desc: "이마 앞머리만 위로 빗어 올리면 충분해요. Link는 이마 측정이라 뒷머리·옆머리는 무관해요.",
  },
  {
    icon: "🧢",
    title: "모자·헤어밴드와 함께",
    desc: "센서 위치를 누르거나 밀어내기 때문에 동시 착용은 권하지 않아요. 측정 동안만 잠시 벗어주세요.",
  },
  {
    icon: "🏃",
    title: "운동 직후",
    desc: "땀이 많으면 전극 사이가 단락돼 잡음이 커져요. 가볍게 닦고 5분 정도 안정된 뒤 측정해요.",
  },
  {
    icon: "🚶",
    title: "움직이면서 측정",
    desc: "EEG는 정지된 상태가 가장 정확해요. 앉거나 눕는 자세에서 측정하면 노이즈가 거의 없어요.",
  },
];

const safety = [
  "두피에 상처·발진·피부질환이 있는 부위에는 사용하지 마세요.",
  "개두술(뇌수술) 이력이 있다면 의료진 상담 후 사용을 권장해요.",
  "측정값은 일상 자기 돌봄용 참고치이며 의료 진단 목적이 아닙니다.",
  "충전 중에는 착용하지 마세요. 물에 담그거나 세탁하지 마세요.",
  "직사광선·고온·다습한 곳에서 보관을 피해주세요.",
];

export default function LinkHowtoPage() {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/my");
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-[375px] min-h-screen bg-[#0e0c16] pb-[60px] overflow-hidden">
      <div
        aria-hidden
        className="absolute -top-[80px] -right-[80px] w-[280px] h-[280px] rounded-full pointer-events-none z-0"
        style={{
          background: "rgba(166,150,242,0.18)",
          filter: "blur(70px)",
        }}
      />

      <StatusBar />

      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease }}
        className="relative z-10 flex items-center justify-between px-[20px] pt-[8px] pb-[8px]"
      >
        <motion.div {...iconPress}>
          <button
            onClick={handleBack}
            className="w-[28px] h-[28px] flex items-center justify-center"
            aria-label="뒤로"
          >
            <IconBack />
          </button>
        </motion.div>
        <span className="text-[11px] font-semibold tracking-[0.5px] uppercase text-white/40">
          LINK Guide
        </span>
        <span className="w-[28px]" aria-hidden />
      </motion.div>

      <motion.div
        variants={staggerContainer(0.07)}
        initial="hidden"
        animate="show"
        className="relative z-10 px-[20px] pt-[12px]"
      >
        <motion.h1
          variants={fadeSlideUp}
          className="text-[28px] font-semibold text-white leading-[34px] tracking-[-0.6px]"
        >
          LINK 밴드 착용법
        </motion.h1>
        <motion.p
          variants={fadeSlideUp}
          className="mt-[8px] text-[13px] text-white/55 leading-[20px]"
        >
          이마에서 미세한 뇌파를 읽는 작은 헤드밴드예요. 다섯 단계만 익히면
          어렵지 않게 측정할 수 있어요.
        </motion.p>

        {/* Hero illustration */}
        <motion.div
          variants={fadeSlideUp}
          className="mt-[20px] rounded-[22px] overflow-hidden relative"
          style={{
            background:
              "linear-gradient(135deg, rgba(166,150,242,0.16) 0%, rgba(166,150,242,0.04) 100%)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div className="relative h-[200px] flex items-center justify-center">
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(166,150,242,0.35) 0%, rgba(166,150,242,0) 65%)",
              }}
            />
            <video
              src="/haru-link.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="relative z-10 w-[260px] h-[160px] object-contain"
              style={{ mixBlendMode: "screen" }}
            />
          </div>
          <div className="px-[18px] py-[14px] border-t border-white/[0.06] flex items-center gap-[10px]">
            <span
              className="text-[10px] font-bold tracking-[0.4px] uppercase px-[8px] h-[20px] rounded-full flex items-center"
              style={{
                background: "rgba(166,150,242,0.18)",
                color: "#c8bcff",
                border: "1px solid rgba(166,150,242,0.35)",
              }}
            >
              Link Band 2.0
            </span>
            <span className="text-[11px] text-white/55 leading-[14px]">
              건식 EEG · 2채널 · 50g · 8시간 배터리
            </span>
          </div>
        </motion.div>

        {/* Before-you-start tips */}
        <SectionTitle category="사용 전" title="이렇게 준비하면 측정이 잘 돼요" />
        <motion.div
          variants={fadeSlideUp}
          className="mt-[12px] flex flex-col gap-[10px]"
        >
          {before.map((b) => (
            <div
              key={b.title}
              className="rounded-[14px] p-[14px] flex gap-[12px]"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <span
                className="w-[6px] rounded-full shrink-0"
                style={{ background: "#c8bcff" }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-semibold text-white tracking-[-0.15px] leading-[19px]">
                  {b.title}
                </p>
                <p className="text-[12.5px] text-white/55 leading-[18px] mt-[2px]">
                  {b.desc}
                </p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* 5 steps */}
        <SectionTitle category="처음 착용" title="순서대로 따라해 봐요" />
        <motion.div
          variants={fadeSlideUp}
          className="mt-[12px] flex flex-col gap-[10px]"
        >
          {steps.map((s) => (
            <motion.div
              key={s.n}
              variants={fadeSlideUp}
              className="flex gap-[14px] rounded-[18px] p-[16px]"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <span
                className="w-[32px] h-[32px] rounded-full flex items-center justify-center shrink-0 text-[13px] font-bold text-[#c8bcff]"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(166,150,242,0.25) 0%, rgba(166,150,242,0.08) 100%)",
                  border: "1px solid rgba(166,150,242,0.4)",
                }}
              >
                {s.n}
              </span>
              <div className="flex-1 min-w-0 pt-[4px]">
                <p className="text-[15.5px] font-semibold text-white leading-[21px] tracking-[-0.2px]">
                  {s.title}
                </p>
                <p className="text-[12.5px] text-white/60 leading-[19px] mt-[3px] tracking-[-0.1px]">
                  {s.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Troubleshooting */}
        <SectionTitle category="신호가 흐릴 때" title="이렇게 해보세요" />
        <motion.div
          variants={fadeSlideUp}
          className="mt-[12px] rounded-[18px] overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          {troubleshoot.map((t, i) => (
            <FaqRow
              key={t.q}
              q={t.q}
              a={t.a}
              divider={i < troubleshoot.length - 1}
            />
          ))}
        </motion.div>

        {/* Edge cases */}
        <SectionTitle category="특수한 상황" title="이런 경우라면" />
        <motion.div
          variants={fadeSlideUp}
          className="mt-[12px] grid grid-cols-2 gap-[8px]"
        >
          {edgeCases.map((e) => (
            <div
              key={e.title}
              className="rounded-[14px] p-[12px]"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <span className="text-[18px] leading-none">{e.icon}</span>
              <p className="mt-[8px] text-[12.5px] font-semibold text-white tracking-[-0.1px] leading-[16px]">
                {e.title}
              </p>
              <p className="mt-[4px] text-[11px] text-white/55 leading-[15px]">
                {e.desc}
              </p>
            </div>
          ))}
        </motion.div>

        {/* Safety */}
        <SectionTitle category="안전·보관" title="꼭 알아두세요" />
        <motion.div
          variants={fadeSlideUp}
          className="mt-[12px] rounded-[18px] p-[16px]"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,159,71,0.1) 0%, rgba(255,159,71,0.02) 100%)",
            border: "1px solid rgba(255,159,71,0.22)",
          }}
        >
          <ul className="flex flex-col gap-[8px]">
            {safety.map((s) => (
              <li key={s} className="flex gap-[8px] items-start">
                <span
                  className="text-[#ffb079] mt-[8px] w-[3px] h-[3px] rounded-full shrink-0"
                  style={{ background: "#ffb079" }}
                />
                <span className="text-[12.5px] text-white/75 leading-[19px]">
                  {s}
                </span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Source note */}
        <motion.p
          variants={fadeSlideUp}
          className="mt-[18px] text-[10.5px] text-white/30 leading-[16px] tracking-[-0.05px]"
        >
          출처 · 룩시드랩스 Link Band 2.0 제품 안내(linkband.store), Looxid
          Labs EEG 기술 블로그(brunch), 동종 건식 EEG 헤드밴드(Muse·EMOTIV)
          공식 사용 가이드를 참고했어요.
        </motion.p>

        <motion.button
          variants={fadeSlideUp}
          whileTap={{ scale: 0.985 }}
          transition={softSpring}
          onClick={handleBack}
          className="mt-[22px] w-full h-[52px] rounded-[18px] text-[14px] font-semibold text-[#0b0718]"
          style={{
            background: "linear-gradient(135deg, #d6c8ff 0%, #a696f2 100%)",
            boxShadow: "0 6px 18px rgba(108,72,186,0.4)",
          }}
        >
          돌아가기
        </motion.button>
      </motion.div>
    </div>
  );
}

function SectionTitle({
  category,
  title,
}: {
  category: string;
  title: string;
}) {
  return (
    <motion.div variants={fadeSlideUp} className="mt-[32px]">
      <span
        className="inline-flex items-center h-[24px] px-[10px] rounded-full text-[11px] font-bold text-[#c8bcff] tracking-[-0.1px]"
        style={{
          background:
            "linear-gradient(135deg, rgba(166,150,242,0.18) 0%, rgba(166,150,242,0.06) 100%)",
          border: "1px solid rgba(166,150,242,0.36)",
        }}
      >
        {category}
      </span>
      <h2 className="mt-[10px] text-[18px] font-semibold text-white tracking-[-0.3px] leading-[24px]">
        {title}
      </h2>
    </motion.div>
  );
}

function FaqRow({
  q,
  a,
  divider,
}: {
  q: string;
  a: string;
  divider: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <button
      onClick={() => setOpen((o) => !o)}
      className="w-full px-[16px] py-[14px] text-left"
      style={
        divider
          ? { borderBottom: "1px solid rgba(255,255,255,0.05)" }
          : undefined
      }
    >
      <div className="flex items-center justify-between gap-[10px]">
        <p className="text-[13.5px] font-semibold text-white tracking-[-0.15px] flex-1">
          {q}
        </p>
        <motion.svg
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25, ease }}
          width="12"
          height="12"
          viewBox="0 0 12 12"
          aria-hidden
        >
          <path
            d="M3 4.5 L6 7.5 L9 4.5"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="1.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.p
            initial={{ height: 0, opacity: 0, marginTop: 0 }}
            animate={{ height: "auto", opacity: 1, marginTop: 8 }}
            exit={{ height: 0, opacity: 0, marginTop: 0 }}
            transition={{ duration: 0.25, ease }}
            className="text-[12.5px] text-white/60 leading-[19px] overflow-hidden tracking-[-0.05px]"
          >
            {a}
          </motion.p>
        )}
      </AnimatePresence>
    </button>
  );
}
