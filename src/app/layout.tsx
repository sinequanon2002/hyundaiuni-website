import type { Metadata } from "next";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Analytics } from "@/components/analytics/Analytics";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://hyundaiuni.kr";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: "%s | 현대유앤아이",
    default: "현대유앤아이 | 지정폐기물 수거·운반업 전문",
  },
  description: "신뢰성과 전문성을 최우선으로 하는 지정폐기물 수거·운반업 전문 기업입니다. 폐산, 폐유, 폐알칼리 등 안전한 처리 보장.",
  openGraph: {
    title: "현대유앤아이 | 지정폐기물 수거·운반업 전문",
    description: "신뢰성과 전문성을 최우선으로 하는 지정폐기물 수거·운반업 전문 기업입니다.",
    url: SITE_URL,
    siteName: "현대유앤아이",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "현대유앤아이 대표 이미지" }],
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "현대유앤아이 | 지정폐기물 수거·운반업 전문",
    description: "신뢰성과 전문성을 최우선으로 하는 지정폐기물 수거·운반업 전문 기업입니다.",
    images: ["/images/og-image.jpg"],
  },
  // 검색엔진·AI 크롤러 색인/인용 전면 차단 (전 페이지 상속, 페이지별 override 없음)
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      "max-snippet": -1,
      "max-image-preview": "none",
      "max-video-preview": -1,
    },
  },
  verification: {
    // Google Search Console: https://search.google.com/search-console
    // → 속성 추가 → URL 접두사 → HTML 태그 방식 → content 값 입력
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || "",
    other: {
      // 네이버 서치어드바이저: https://searchadvisor.naver.com
      // → 사이트 등록 → HTML 태그 방식 → content 값 입력
      "naver-site-verification": [process.env.NEXT_PUBLIC_NAVER_VERIFICATION || ""],
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        {/* Microsoft 스타일: Segoe UI는 시스템 서체로 사용 (웹폰트 불필요). 숫자용 JetBrains Mono만 로드 */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
        {/* Pretendard Variable — 한글 (dynamic subset, 성능 최적화) */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" />
        <link rel="stylesheet" as="style" crossOrigin="anonymous" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      </head>
      <body
        className={cn(
          "min-h-dvh bg-background font-pretendard antialiased flex flex-col"
        )}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
