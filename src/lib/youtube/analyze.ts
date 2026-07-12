/**
 * 유튜브 분석 로직 (순수 함수)
 * API 응답(VideoResource)을 받아 대시보드용 지표를 계산한다.
 * 시간대 집계는 한국 시간(KST, UTC+9) 기준.
 */

import type { ChannelResource, VideoResource } from "./api";
import type {
  ChannelAnalysis,
  FormatStats,
  HourPoint,
  KeywordPoint,
  MonthlyPoint,
  VideoAggregates,
  WeekdayPoint,
  YoutubeChannel,
  YoutubeVideo,
} from "./types";

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const SHORT_MAX_SEC = 61;

export const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"] as const;

/** ISO8601 재생시간(PT1H2M3S)을 초로 변환 */
export function parseIsoDuration(iso: string): number {
  const m = iso.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return 0;
  const [, d, h, min, s] = m;
  return (
    (Number(d) || 0) * 86400 +
    (Number(h) || 0) * 3600 +
    (Number(min) || 0) * 60 +
    (Number(s) || 0)
  );
}

function toKstDate(iso: string): Date {
  return new Date(new Date(iso).getTime() + KST_OFFSET_MS);
}

export function toYoutubeVideo(raw: VideoResource): YoutubeVideo {
  const durationSec = parseIsoDuration(raw.durationIso);
  const engagement =
    raw.viewCount > 0
      ? ((raw.likeCount ?? 0) + (raw.commentCount ?? 0)) / raw.viewCount
      : 0;
  return {
    id: raw.id,
    title: raw.title,
    publishedAt: raw.publishedAt,
    thumbnailUrl: raw.thumbnailUrl,
    durationSec,
    isShort: durationSec > 0 && durationSec <= SHORT_MAX_SEC,
    viewCount: raw.viewCount,
    likeCount: raw.likeCount,
    commentCount: raw.commentCount,
    tags: raw.tags,
    engagementRate: engagement,
  };
}

export function toYoutubeChannel(raw: ChannelResource): YoutubeChannel {
  return { ...raw };
}

function median(sorted: number[]): number {
  if (sorted.length === 0) return 0;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function avg(nums: number[]): number {
  return nums.length === 0 ? 0 : nums.reduce((a, b) => a + b, 0) / nums.length;
}

function formatStats(videos: YoutubeVideo[]): FormatStats {
  const totalViews = videos.reduce((a, v) => a + v.viewCount, 0);
  return {
    count: videos.length,
    totalViews,
    avgViews: videos.length ? totalViews / videos.length : 0,
    avgEngagementRate: avg(videos.map((v) => v.engagementRate)),
  };
}

export function computeAggregates(
  videos: YoutubeVideo[],
  now: Date
): VideoAggregates {
  const views = videos.map((v) => v.viewCount).sort((a, b) => a - b);
  const shorts = videos.filter((v) => v.isShort);
  const regular = videos.filter((v) => !v.isShort);

  const timestamps = videos.map((v) => new Date(v.publishedAt).getTime());
  const spanMs =
    timestamps.length >= 2 ? Math.max(...timestamps) - Math.min(...timestamps) : 0;
  const spanWeeks = spanMs / (7 * 86400 * 1000);

  const cutoff30d = now.getTime() - 30 * 86400 * 1000;

  return {
    sampleSize: videos.length,
    totalViews: views.reduce((a, b) => a + b, 0),
    avgViews: avg(views),
    medianViews: median(views),
    maxViews: views.length ? views[views.length - 1] : 0,
    avgLikes: avg(videos.map((v) => v.likeCount ?? 0)),
    avgComments: avg(videos.map((v) => v.commentCount ?? 0)),
    avgEngagementRate: avg(videos.map((v) => v.engagementRate)),
    avgDurationSec: avg(videos.map((v) => v.durationSec)),
    uploadsLast30d: timestamps.filter((t) => t >= cutoff30d).length,
    uploadsPerWeek: spanWeeks > 0 ? videos.length / spanWeeks : videos.length,
    shorts: formatStats(shorts),
    regular: formatStats(regular),
  };
}

/** 최근 12개월 월별 업로드/조회수 (빈 달은 0으로 채움) */
export function computeMonthly(videos: YoutubeVideo[], now: Date): MonthlyPoint[] {
  const kstNow = new Date(now.getTime() + KST_OFFSET_MS);
  const points = new Map<string, { uploads: number; views: number }>();

  for (let i = 11; i >= 0; i--) {
    const d = new Date(Date.UTC(kstNow.getUTCFullYear(), kstNow.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    points.set(key, { uploads: 0, views: 0 });
  }

  for (const v of videos) {
    const d = toKstDate(v.publishedAt);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    const p = points.get(key);
    if (p) {
      p.uploads += 1;
      p.views += v.viewCount;
    }
  }

  return Array.from(points.entries()).map(([month, p]) => ({
    month,
    uploads: p.uploads,
    views: p.views,
    avgViews: p.uploads ? p.views / p.uploads : 0,
  }));
}

export function computeWeekday(videos: YoutubeVideo[]): WeekdayPoint[] {
  const buckets = Array.from({ length: 7 }, () => ({ uploads: 0, views: 0 }));
  for (const v of videos) {
    const day = toKstDate(v.publishedAt).getUTCDay();
    buckets[day].uploads += 1;
    buckets[day].views += v.viewCount;
  }
  return buckets.map((b, i) => ({
    weekday: i,
    label: WEEKDAY_LABELS[i],
    uploads: b.uploads,
    avgViews: b.uploads ? b.views / b.uploads : 0,
  }));
}

export function computeHourly(videos: YoutubeVideo[]): HourPoint[] {
  const buckets = Array.from({ length: 24 }, () => 0);
  for (const v of videos) {
    buckets[toKstDate(v.publishedAt).getUTCHours()] += 1;
  }
  return buckets.map((uploads, hour) => ({ hour, uploads }));
}

/** 한국어/영어 불용어 (제목 키워드 추출용) */
const STOPWORDS = new Set([
  // 영어
  "the", "a", "an", "and", "or", "of", "in", "on", "to", "for", "with", "is",
  "are", "was", "how", "what", "why", "this", "that", "you", "your", "my", "we",
  "it", "at", "by", "from", "vs", "ft", "feat",
  // 한국어 조사/의존명사류 및 범용어
  "그리고", "하는", "하기", "있는", "없는", "때문에", "위한", "위해", "대한",
  "이유", "방법", "정리", "총정리", "완벽", "최고", "진짜", "충격", "결국",
  "영상", "구독", "채널", "유튜브", "쇼츠", "shorts",
]);

export function computeKeywords(videos: YoutubeVideo[], limit = 20): KeywordPoint[] {
  const counts = new Map<string, number>();

  for (const v of videos) {
    // 제목에서 한글/영문/숫자 토큰 추출 (2자 이상)
    const tokens = v.title
      .toLowerCase()
      .replace(/[\[\](){}|#@&*+=~^%$!?.,:;'"<>/\\_-]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !STOPWORDS.has(t) && !/^\d+$/.test(t));

    // 같은 영상 내 중복 토큰은 1회만 집계
    new Set(tokens).forEach((t) => {
      counts.set(t, (counts.get(t) ?? 0) + 1);
    });
  }

  return Array.from(counts.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([keyword, count]) => ({ keyword, count }));
}

export function buildChannelAnalysis(
  channelRaw: ChannelResource,
  videosRaw: VideoResource[],
  now: Date
): ChannelAnalysis {
  const videos = videosRaw
    .map(toYoutubeVideo)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return {
    channel: toYoutubeChannel(channelRaw),
    videos,
    aggregates: computeAggregates(videos, now),
    monthly: computeMonthly(videos, now),
    weekday: computeWeekday(videos),
    hourly: computeHourly(videos),
    keywords: computeKeywords(videos),
    topVideos: [...videos].sort((a, b) => b.viewCount - a.viewCount).slice(0, 10),
    analyzedAt: now.toISOString(),
  };
}
