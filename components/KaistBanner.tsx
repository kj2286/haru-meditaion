import { assets } from "@/lib/data";

export function KaistBanner() {
  return (
    <div className="relative w-[335px] h-[80px] bg-[#19192a] rounded-[8px] overflow-hidden flex items-center">
      <div className="flex flex-col gap-[2px] pl-[20px] max-w-[200px]">
        <p className="text-[15px] font-semibold text-white leading-[20px]">
          KAIST 정재승 교수 연구실
        </p>
        <p className="text-[15px] font-semibold text-[#9aa8f3] leading-[20px]">
          뇌과학 실험 참가자 모집
        </p>
      </div>
      <div className="absolute right-[10px] top-1/2 -translate-y-1/2 w-[94px] h-[60px] bg-white rounded-[8px] overflow-hidden">
        <img
          src={assets.kaistBanner}
          alt="KAIST"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
}
