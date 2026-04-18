import { assets } from "@/lib/data";

export function BreathingSection() {
  return (
    <section className="w-full flex flex-col gap-[24px]">
      <div className="w-[335px] h-[20px] flex items-center">
        <h2 className="text-[18px] font-semibold text-white leading-[24px]">
          호흡 &amp; 자율명상
        </h2>
      </div>

      <div className="flex items-center justify-center gap-[16px] w-[335px]">
        {/* Breathe */}
        <div className="flex flex-col items-center gap-[8px] px-[10px]">
          <div
            className="relative w-[125px] h-[125px] rounded-[50px] overflow-hidden bg-[#1b1829]"
            style={{ boxShadow: "0px 4px 10px 0px #863c1f" }}
          >
            <img
              src={assets.breatheBg}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
            {/* Face drawing */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-[6px]">
              <div className="flex gap-[14px]">
                <span className="block w-[9px] h-[1.8px] bg-white rounded-full" />
                <span className="block w-[9px] h-[1.8px] bg-white rounded-full" />
              </div>
              <svg
                width="43"
                height="10"
                viewBox="0 0 43 10"
                fill="none"
                className="mt-[2px]"
              >
                <path
                  d="M1 1 Q21.5 12 42 1"
                  stroke="white"
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
          <div className="flex flex-col items-center gap-[4px]">
            <p
              className="text-[21px] text-white text-center"
              style={{ fontFamily: "Italiana, serif" }}
            >
              Breathe
            </p>
            <div className="text-[13px] text-white opacity-60 text-center w-[115px]">
              <p className="leading-[1.3]">호흡만 제대로 해도</p>
              <p className="leading-[1.3]">달라지는 하루</p>
            </div>
          </div>
        </div>

        {/* Self Calm */}
        <div className="flex flex-col items-center gap-[8px] px-[10px]">
          <div
            className="relative w-[125px] h-[125px] rounded-[50px] overflow-hidden bg-[#1b1829]"
            style={{ boxShadow: "0px 4px 10px 0px #3f2ba2" }}
          >
            <img
              src={assets.selfCalmBg}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
          </div>
          <div className="flex flex-col items-center gap-[4px]">
            <p
              className="text-[21px] text-white text-center"
              style={{ fontFamily: "Italiana, serif" }}
            >
              Self Calm
            </p>
            <div className="text-[13px] text-white opacity-60 text-center w-[115px]">
              <p className="leading-[1.3]">가이드 없이 원하는</p>
              <p className="leading-[1.3]">시간만큼 명상</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
