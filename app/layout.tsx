import type { Metadata } from "next";
import "./globals.css";
import { MotionProvider } from "@/components/MotionProvider";
import { BrainConnection } from "@/components/BrainConnection";

export const metadata: Metadata = {
  title: "HARU",
  description: "도심속 공항에서 즐기는 우리만의 감성 명상",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Italiana&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col bg-black">
        <MotionProvider>{children}</MotionProvider>
        {/*
         * Global overlay for LINK band connection state.
         * - Wraps BrainConnection in a fixed, viewport-centered 375-wide shell
         *   so the badge and demo affordances sit at the same coordinates on
         *   every route (home, meditation, my, records, learn, …).
         * - `pointer-events-none` lets page content underneath remain clickable;
         *   the badge and buttons inside re-enable pointer events themselves.
         */}
        <div className="pointer-events-none fixed inset-0 z-40 mx-auto max-w-[375px]">
          <BrainConnection />
        </div>
      </body>
    </html>
  );
}
