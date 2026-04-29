import { StatusBar } from "@/components/StatusBar";
import { TopTabs } from "@/components/TopTabs";
import { HeroSection } from "@/components/HeroSection";
import { KaistBanner } from "@/components/KaistBanner";
import { ThumbnailSection } from "@/components/ThumbnailSection";
import { BreathingSection } from "@/components/BreathingSection";
import { TeachersSection } from "@/components/TeachersSection";
import { BottomNav } from "@/components/BottomNav";
import { BrainHomeBanner } from "@/components/BrainHomeBanner";
import { LinkStatusIcon } from "@/components/LinkStatusIcon";
import {
  assets,
  springMeditations,
  newMeditations,
  popularMeditations,
  mindfulnessMeditations,
} from "@/lib/data";

export default function Home() {
  return (
    <div className="relative mx-auto w-full max-w-[375px] bg-black min-h-screen overflow-hidden pb-[120px]">
      {/* Status bar area background - radial gradient */}
      <div
        className="absolute top-0 left-0 w-full h-[700px] opacity-60 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse 500px 360px at 90% 5%, rgba(110,89,207,0.7) 0%, rgba(166,150,242,0) 70%)",
        }}
      />

      <StatusBar />
      <LinkStatusIcon />
      <TopTabs />
      <BrainHomeBanner />
      <HeroSection />

      <div
        id="home-meditation-list"
        className="relative z-10 flex flex-col gap-[40px] items-center px-[20px] pt-[40px] scroll-mt-[20px]"
      >
        <KaistBanner />

        <ThumbnailSection
          title="봄에 좋은 명상"
          items={springMeditations}
          showMore
        />

        <ThumbnailSection
          title="새로 나온 명상"
          items={newMeditations}
          showMore
        />

        <BreathingSection />

        <ThumbnailSection
          title="인기 명상"
          items={popularMeditations}
          showMore
          twoColumn
        />

        <TeachersSection />

        <ThumbnailSection
          title="마음챙김 명상이 궁금하다면"
          items={mindfulnessMeditations}
          showMore
        />
      </div>

      <BottomNav />
    </div>
  );
}
