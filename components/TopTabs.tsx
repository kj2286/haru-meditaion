import { icons } from "@/lib/icons";

const tabs = [
  { label: "홈", active: true },
  { label: "하루스페이스", gradient: true },
  { label: "명상" },
  { label: "수면" },
  { label: "일상" },
  { label: "음악" },
  { label: "클래스" },
];

export function TopTabs() {
  return (
    <div className="relative z-20">
      {/* Logo (28x28, centered, Figma 1:444: left=calc(50%-0.5px), top=60) + Bell (24x24, Figma 1:446: left=331, top=62) */}
      <div className="relative w-full h-[50px]">
        <img
          src={icons.logo}
          alt="HARU"
          className="absolute left-1/2 -translate-x-1/2 top-[16px] w-[28px] h-[28px]"
        />
        <button
          className="absolute right-[20px] top-[18px] w-[24px] h-[24px]"
          aria-label="알림"
        >
          <img src={icons.bell} alt="" className="w-full h-full" />
        </button>
      </div>

      {/* Tabs (Figma 1:426: content-stretch flex items-start left-[11px]) */}
      <div className="w-full overflow-x-auto no-scrollbar pl-[16px]">
        <div className="flex items-center gap-[2px] pb-[6px]">
          {tabs.map((tab) => (
            <button
              key={tab.label}
              className="relative h-[30px] flex items-center justify-center px-[10px] shrink-0"
            >
              {tab.gradient ? (
                <span
                  className="text-[17px] font-semibold bg-clip-text text-transparent whitespace-nowrap"
                  style={{
                    backgroundImage:
                      "linear-gradient(100deg, #A494FF 12%, #548FFF 100%)",
                  }}
                >
                  {tab.label}
                </span>
              ) : (
                <span
                  className={`text-[18px] text-white whitespace-nowrap ${
                    tab.active ? "" : "opacity-40"
                  }`}
                  style={{
                    fontWeight: tab.active ? 700 : 600,
                  }}
                >
                  {tab.label}
                </span>
              )}
              {tab.active && (
                <span className="absolute -bottom-[2px] left-1/2 -translate-x-1/2 w-[24px] h-[10px] pointer-events-none">
                  <span className="absolute left-1/2 -translate-x-1/2 top-0 w-[24px] h-[3px] rounded-full bg-white" />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
