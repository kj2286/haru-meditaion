import { icons } from "@/lib/icons";

export function StatusBar() {
  return (
    <div className="relative z-20 w-full h-[44px]">
      {/* Time + indicator dot (positioned at left:28, top:12 per Figma 1:117) */}
      <div className="absolute left-[28px] top-[12px] flex items-center gap-[2px] text-white">
        <span
          className="text-[16px] font-semibold leading-[21px] tracking-[-0.32px]"
          style={{
            fontFamily: "SF Pro Text, -apple-system, sans-serif",
            fontFeatureSettings: "'ss03' 1",
          }}
        >
          4:20
        </span>
        <span className="w-[16px] text-[12px] text-center leading-[21px]">
          {"\u{1002D2}"}
        </span>
      </div>

      {/* Indicators (right:11, top:13 per Figma 1:120) */}
      <div className="absolute right-[11px] top-[13px] flex items-center gap-[4px]">
        <img
          src={icons.statusSignal}
          alt=""
          className="w-[20px] h-[16px] shrink-0"
        />
        <img
          src={icons.statusWifi}
          alt=""
          className="w-[16px] h-[16px] shrink-0"
        />
        <div className="relative w-[28px] h-[16px] shrink-0 overflow-clip">
          <img
            src={icons.batteryOutline}
            alt=""
            className="absolute left-0 top-[2.5px] w-[26.5px] h-[12.5px]"
          />
          <img
            src={icons.batteryLevels}
            alt=""
            className="absolute left-[2px] top-[4.5px] w-[16px] h-[8.5px]"
          />
        </div>
      </div>
    </div>
  );
}
