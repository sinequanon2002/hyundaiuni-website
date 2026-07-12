import type { Metadata } from "next";
import Link from "next/link";
import { YoutubeAnalyzer } from "@/components/youtube/YoutubeAnalyzer";

export const metadata: Metadata = {
  title: "유튜브 채널 분석",
  description: "YouTube Data API 기반 채널·영상 분석 도구",
  // 내부 업무용 도구 — 검색엔진 노출 차단
  robots: { index: false, follow: false },
};

export default function YoutubeAnalyticsPage() {
  return (
    <main className="min-h-dvh bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-xl font-bold text-neutral-900">유튜브 분석</h1>
            <p className="mt-0.5 text-xs text-neutral-500">
              채널·영상 성과 분석 도구 (YouTube Data API v3)
            </p>
          </div>
          <Link
            href="/"
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50"
          >
            ← 홈으로
          </Link>
        </div>
      </header>

      <div className="pt-6">
        <YoutubeAnalyzer />
      </div>
    </main>
  );
}
