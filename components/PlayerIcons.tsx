/**
 * Player-control icons — Figma vector assets at exact Figma sizes.
 * Figma container sizes preserved: 24x24 (back), 32x32 (controls), 62x62 (play/pause), 22x22 (fullscreen), 14x14 (skip)
 */
import { icons } from "@/lib/icons";

type IconProps = { className?: string };

const boxes: Record<number, string> = {
  14: "relative inline-flex items-center justify-center w-[14px] h-[14px]",
  22: "relative inline-flex items-center justify-center w-[22px] h-[22px]",
  24: "relative inline-flex items-center justify-center w-[24px] h-[24px]",
  32: "relative inline-flex items-center justify-center w-[32px] h-[32px]",
  62: "relative inline-flex items-center justify-center w-[62px] h-[62px]",
};
function box(size: 14 | 22 | 24 | 32 | 62) {
  return boxes[size];
}

/** 24x24 — back arrow */
export function IconBack({ className }: IconProps) {
  return (
    <span className={className ?? box(24)}>
      <img src={icons.playerBack} alt="" className="w-[14px] h-[18px]" />
    </span>
  );
}

/** 32x32 — BGM / music note */
export function IconBgm({ className }: IconProps) {
  return (
    <span className={className ?? box(32)}>
      <img src={icons.playerBgm} alt="" className="w-[17px] h-[18px]" />
    </span>
  );
}

/** 32x32 — share */
export function IconShare({ className }: IconProps) {
  return (
    <span className={className ?? box(32)}>
      <img src={icons.playerShare} alt="" className="w-[16px] h-[20px]" />
    </span>
  );
}

/** 32x32 — like (heart) */
export function IconLike({ className }: IconProps) {
  return (
    <span className={className ?? box(32)}>
      <img src={icons.playerLike} alt="" className="w-[18px] h-[15px]" />
    </span>
  );
}

/** 32x32 — download */
export function IconDownload({ className }: IconProps) {
  return (
    <span className={className ?? box(32)}>
      <img src={icons.playerDownload} alt="" className="w-[18px] h-[19px]" />
    </span>
  );
}

/** 32x32 — add to playlist */
export function IconAdd({ className }: IconProps) {
  return (
    <span className={className ?? box(32)}>
      <img src={icons.playerAdd} alt="" className="w-[26px] h-[26px]" />
    </span>
  );
}

/** 32x32 — stop square */
export function IconPlayerStop({ className }: IconProps) {
  return (
    <span className={className ?? box(32)}>
      <span className="block w-[14px] h-[14px] bg-white opacity-70" />
    </span>
  );
}

/** 62x62 — play button (circle + triangle) */
export function IconPlay({ className }: IconProps) {
  return (
    <span className={className ?? box(62)}>
      <img src={icons.playerCircle} alt="" className="absolute inset-0 w-full h-full" />
      <img
        src={icons.playerTriangle}
        alt=""
        className="relative w-[18px] h-[22px] ml-[3px] rotate-90"
      />
    </span>
  );
}

/** 62x62 — pause button */
export function IconPause({ className }: IconProps) {
  return (
    <span className={className ?? box(62)}>
      <img src={icons.pauseCircle} alt="" className="absolute inset-0 w-full h-full" />
      <span className="relative flex gap-[3px]">
        <span className="block w-[3px] h-[18px] bg-white" />
        <span className="block w-[3px] h-[18px] bg-white" />
      </span>
    </span>
  );
}

/** 32x32 — repeat */
export function IconRepeat({ className }: IconProps) {
  return (
    <span className={className ?? box(32)}>
      <span className="relative block w-[16px] h-[18px] opacity-70">
        <img
          src={icons.playerRepeatTop}
          alt=""
          className="absolute top-0 left-0 w-full h-[9px]"
        />
        <img
          src={icons.playerRepeatBot}
          alt=""
          className="absolute bottom-0 left-0 w-full h-[9px] rotate-180"
        />
      </span>
    </span>
  );
}

/** 32x32 — skip back 10s */
export function IconSkipBack({ className }: IconProps) {
  return (
    <span className={className ?? `${box(32)} relative`}>
      <img src={icons.player10sBack} alt="" className="w-[24px] h-[28px]" />
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-white translate-y-[1px]">
        10
      </span>
    </span>
  );
}

/** 32x32 — skip forward 10s */
export function IconSkipForward({ className }: IconProps) {
  return (
    <span className={className ?? `${box(32)} relative`}>
      <img
        src={icons.player10sForward}
        alt=""
        className="w-[24px] h-[28px] -scale-x-100"
      />
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-white translate-y-[1px]">
        10
      </span>
    </span>
  );
}

/** 22x22 — fullscreen toggle */
export function IconFullscreen({ className }: IconProps) {
  return (
    <img
      src={icons.fullIcon}
      alt=""
      className={className ?? "block w-[22px] h-[22px]"}
    />
  );
}

/** 32x32 — chevron up circle */
export function IconChevronUp({ className }: IconProps) {
  return (
    <span className={className ?? box(32)}>
      <img src={icons.chevronCircle} alt="" className="absolute inset-0 w-full h-full" />
      <img
        src={icons.chevronArrow}
        alt=""
        className="relative w-[13px] h-[7px] rotate-180"
      />
    </span>
  );
}

/** 14x14 — skip-to-next */
export function IconSkip({ className }: IconProps) {
  return (
    <img
      src={icons.skipIcon}
      alt=""
      className={className ?? "block w-[14px] h-[14px]"}
    />
  );
}
