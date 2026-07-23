import type { Metadata } from "next";
import { PropsWithChildren } from "react";
import "./globals.css";
import { SiteHeader } from "@/widgets/header";
import { appAsset } from "@/lib/app-assets";

export const metadata: Metadata = {
  title: "세모덕 Semoduck",
  description: "세상의 모든 덕질을 모으는 팬덤 커뮤니티 플랫폼",
  icons: {
    icon: appAsset("/semoduck-icon.png"),
    shortcut: appAsset("/semoduck-icon.png"),
    apple: appAsset("/semoduck-icon.png")
  }
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="ko">
      <body>
        <SiteHeader />
        <main className="mx-auto min-h-screen w-full max-w-5xl px-6 pb-14 pt-4 sm:px-8 xl:max-w-[68rem] 2xl:max-w-[74rem] 2xl:px-10 min-[1800px]:max-w-[86rem] min-[2200px]:max-w-[96rem]">
          {children}
        </main>
      </body>
    </html>
  );
}
