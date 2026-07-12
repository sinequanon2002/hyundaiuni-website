"use client";

import Image from "next/image";
import { useEffect, useState, useTransition } from "react";
import { analyzeChannel, analyzeVideo } from "@/lib/actions/youtube";
import type { ChannelAnalysis, VideoAnalysis } from "@/lib/youtube/types";
import {
  HourlyChart,
  MonthlyUploadsChart,
  MonthlyViewsChart,
  TopVideosChart,
  WeekdayChart,
} from "./ChannelCharts";
import { StatCard } from "./StatCard";
import { VideoTable } from "./VideoTable";
import {
  formatCompactKo,
  formatDateKo,
  formatDuration,
  formatNumber,
  formatPercent,
} from "./format";

type Mode = "channel" | "video";
const API_KEY_STORAGE = "yt-analytics-api-key";

export function YoutubeAnalyzer() {
  const [mode, setMode] = useState<Mode>("channel");
  const [query, setQuery] = useState("");
  const [videoLimit, setVideoLimit] = useState(100);
  const [apiKey, setApiKey] = useState("");
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [channelResult, setChannelResult] = useState<ChannelAnalysis | null>(null);
  const [videoResult, setVideoResult] = useState<VideoAnalysis | null>(null);
  const [isPending, startTransition] = useTransition();

  // API 키는 브라우저에만 저장 (localStorage)
  useEffect(() => {
    const saved = localStorage.getItem(API_KEY_STORAGE);
    if (saved) setApiKey(saved);
  }, []);

  function saveApiKey(value: string) {
    setApiKey(value);
    if (value.trim()) localStorage.setItem(API_KEY_STORAGE, value.trim());
    else localStorage.removeItem(API_KEY_STORAGE);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim() || isPending) return;
    setError(null);

    startTransition(async () => {
      try {
        if (mode === "channel") {
          const res = await analyzeChannel({
            query,
            videoLimit,
            apiKey: apiKey || undefined,
          });
          if (res.success && res.data) {
            setChannelResult(res.data);
            setVideoResult(null);
          } else {
            setError(res.error ?? "분석에 실패했습니다");
          }
        } else {
          const res = await analyzeVideo({ query, apiKey: apiKey || undefined });
          if (res.success && res.data) {
            setVideoResult(res.data);
            setChannelResult(null);
          } else {
            setError(res.error ?? "분석에 실패했습니다");
          }
        }
      } catch {
        setError("서버와 통신 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
      }
    });
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16">
      {/* ── 검색 폼 ── */}
      <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <div className="flex gap-1 rounded-lg bg-neutral-100 p-1 text-sm font-medium sm:w-fit">
          {(
            [
              { key: "channel", label: "채널 분석" },
              { key: "video", label: "영상 분석" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setMode(t.key);
                setError(null);
              }}
              className={`flex-1 rounded-md px-4 py-1.5 transition sm:flex-none ${
                mode === t.key
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-neutral-500 hover:text-neutral-800"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === "channel"
                ? "채널 URL, @핸들, 채널명 (예: @channel 또는 youtube.com/@channel)"
                : "영상 URL (예: youtube.com/watch?v=... 또는 youtu.be/...)"
            }
            className="flex-1 rounded-md border border-neutral-300 px-4 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          {mode === "channel" && (
            <select
              value={videoLimit}
              onChange={(e) => setVideoLimit(Number(e.target.value))}
              className="rounded-md border border-neutral-300 px-3 py-2.5 text-sm text-neutral-700 outline-none focus:border-primary"
              aria-label="분석할 영상 수"
            >
              <option value={50}>최근 50개</option>
              <option value={100}>최근 100개</option>
              <option value={200}>최근 200개</option>
            </select>
          )}
          <button
            type="submit"
            disabled={isPending || !query.trim()}
            className="rounded-md bg-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "분석 중…" : "분석하기"}
          </button>
        </form>

        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowKeyPanel((s) => !s)}
            className="text-xs text-neutral-500 underline-offset-2 hover:text-neutral-800 hover:underline"
          >
            {apiKey ? "API 키 설정됨 · 변경" : "API 키 설정"} {showKeyPanel ? "▴" : "▾"}
          </button>
          {isPending && (
            <span className="text-xs text-neutral-500">
              YouTube API에서 데이터를 수집하고 있습니다…
            </span>
          )}
        </div>

        {showKeyPanel && (
          <div className="mt-2 rounded-md border border-neutral-200 bg-neutral-50 p-3">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => saveApiKey(e.target.value)}
              placeholder="YouTube Data API v3 키 (AIza...)"
              className="w-full rounded-md border border-neutral-300 px-3 py-2 font-mono text-xs outline-none focus:border-primary"
            />
            <p className="mt-2 text-[11px] leading-relaxed text-neutral-500">
              키는 이 브라우저(localStorage)에만 저장되며 분석 요청 시 서버를 통해 YouTube API
              호출에만 사용됩니다. 서버 환경변수 <code className="font-mono">YOUTUBE_API_KEY</code>가
              설정되어 있으면 비워두어도 됩니다. 키 발급: Google Cloud Console → API 및 서비스 →
              YouTube Data API v3 사용 설정 → 사용자 인증 정보에서 API 키 생성.
            </p>
          </div>
        )}

        {error && (
          <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
      </div>

      {/* ── 결과 ── */}
      {channelResult && <ChannelDashboard analysis={channelResult} />}
      {videoResult && <VideoDashboard analysis={videoResult} />}

      {!channelResult && !videoResult && !isPending && (
        <div className="mt-12 text-center text-sm text-neutral-400">
          <p>채널 URL이나 영상 URL을 입력하면 조회수·업로드 패턴·참여율 분석 결과가 표시됩니다.</p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 채널 대시보드                                                        */
/* ------------------------------------------------------------------ */

function ChannelDashboard({ analysis }: { analysis: ChannelAnalysis }) {
  const { channel, aggregates: agg } = analysis;

  return (
    <div className="mt-6 space-y-4">
      {/* 채널 헤더 */}
      <div className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-5">
        {channel.thumbnailUrl && (
          <Image
            src={channel.thumbnailUrl}
            alt={channel.title}
            width={64}
            height={64}
            className="rounded-full"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <h2 className="text-lg font-bold text-neutral-900">{channel.title}</h2>
            {channel.handle && (
              <span className="text-sm text-neutral-500">{channel.handle}</span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-neutral-500">
            개설 {formatDateKo(channel.publishedAt)} · 전체 영상 {formatNumber(channel.videoCount)}개
            {channel.country ? ` · ${channel.country}` : ""}
          </p>
        </div>
        <a
          href={`https://www.youtube.com/channel/${channel.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50"
        >
          채널 열기 ↗
        </a>
      </div>

      {/* 핵심 지표 */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard
          label="구독자"
          value={channel.hiddenSubscriberCount ? "비공개" : formatCompactKo(channel.subscriberCount)}
        />
        <StatCard label="채널 총 조회수" value={formatCompactKo(channel.viewCount)} />
        <StatCard
          label="평균 조회수"
          value={formatCompactKo(agg.avgViews)}
          sub={`중앙값 ${formatCompactKo(agg.medianViews)}`}
        />
        <StatCard
          label="평균 참여율"
          value={formatPercent(agg.avgEngagementRate)}
          sub="(좋아요+댓글)/조회수"
        />
        <StatCard
          label="주당 업로드"
          value={`${agg.uploadsPerWeek.toFixed(1)}개`}
          sub={`최근 30일 ${agg.uploadsLast30d}개`}
        />
        <StatCard
          label="평균 길이"
          value={formatDuration(agg.avgDurationSec)}
          sub={`표본 ${agg.sampleSize}개 기준`}
        />
      </div>

      {/* 쇼츠 vs 일반 */}
      <div className="grid gap-3 sm:grid-cols-2">
        {(
          [
            { label: "일반 영상", stats: agg.regular },
            { label: "쇼츠 (61초 이하)", stats: agg.shorts },
          ] as const
        ).map(({ label, stats }) => (
          <div key={label} className="rounded-lg border border-neutral-200 bg-white p-4">
            <p className="text-xs font-medium text-neutral-600">{label}</p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="font-mono text-lg font-bold tabular-nums text-neutral-900">
                  {stats.count}
                </p>
                <p className="text-[11px] text-neutral-500">개수</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold tabular-nums text-neutral-900">
                  {formatCompactKo(stats.avgViews)}
                </p>
                <p className="text-[11px] text-neutral-500">평균 조회수</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold tabular-nums text-neutral-900">
                  {formatPercent(stats.avgEngagementRate)}
                </p>
                <p className="text-[11px] text-neutral-500">평균 참여율</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 차트 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <MonthlyUploadsChart data={analysis.monthly} />
        <MonthlyViewsChart data={analysis.monthly} />
        <WeekdayChart data={analysis.weekday} />
        <HourlyChart data={analysis.hourly} />
      </div>

      <TopVideosChart videos={analysis.topVideos} />

      {/* 제목 키워드 */}
      {analysis.keywords.length > 0 && (
        <div className="rounded-lg border border-neutral-200 bg-white p-4">
          <h3 className="text-sm font-semibold text-neutral-900">자주 쓰는 제목 키워드</h3>
          <p className="mt-0.5 text-xs text-neutral-500">2회 이상 등장한 단어 (영상당 1회 집계)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {analysis.keywords.map((k) => (
              <span
                key={k.keyword}
                className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs text-neutral-700"
              >
                {k.keyword}
                <span className="ml-1.5 font-mono text-[11px] text-neutral-400">{k.count}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      <VideoTable videos={analysis.videos} channelTitle={channel.title} />

      <p className="text-right text-[11px] text-neutral-400">
        분석 시각 {new Date(analysis.analyzedAt).toLocaleString("ko-KR")} · 데이터 출처: YouTube Data API v3
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 단일 영상 대시보드                                                    */
/* ------------------------------------------------------------------ */

function VideoDashboard({ analysis }: { analysis: VideoAnalysis }) {
  const { video, channel } = analysis;

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-5 sm:flex-row">
        {video.thumbnailUrl && (
          <a
            href={`https://www.youtube.com/watch?v=${video.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0"
          >
            <Image
              src={video.thumbnailUrl}
              alt={video.title}
              width={240}
              height={135}
              className="rounded-lg"
            />
          </a>
        )}
        <div className="min-w-0">
          <h2 className="text-lg font-bold leading-snug text-neutral-900">{video.title}</h2>
          <p className="mt-1 text-sm text-neutral-600">
            {channel.title}
            {channel.subscriberCount > 0 && (
              <span className="text-neutral-400"> · 구독자 {formatCompactKo(channel.subscriberCount)}</span>
            )}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            게시 {formatDateKo(video.publishedAt)} · 길이 {formatDuration(video.durationSec)}
            {video.isShort && " · 쇼츠"}
          </p>
          {video.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {video.tags.slice(0, 8).map((t) => (
                <span key={t} className="rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] text-neutral-600">
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="조회수" value={formatCompactKo(video.viewCount)} sub={formatNumber(video.viewCount)} />
        <StatCard label="좋아요" value={video.likeCount != null ? formatCompactKo(video.likeCount) : "비공개"} />
        <StatCard label="댓글" value={video.commentCount != null ? formatCompactKo(video.commentCount) : "비공개"} />
        <StatCard label="참여율" value={formatPercent(video.engagementRate)} sub="(좋아요+댓글)/조회수" />
        <StatCard label="일평균 조회수" value={formatCompactKo(analysis.viewsPerDay)} sub={`${analysis.ageDays}일 경과`} />
        <StatCard
          label="구독자 대비 조회"
          value={analysis.viewsPerSubscriber != null ? `${(analysis.viewsPerSubscriber * 100).toFixed(0)}%` : "-"}
          sub="조회수/구독자"
        />
      </div>

      <p className="text-right text-[11px] text-neutral-400">
        분석 시각 {new Date(analysis.analyzedAt).toLocaleString("ko-KR")} · 데이터 출처: YouTube Data API v3
      </p>
    </div>
  );
}
