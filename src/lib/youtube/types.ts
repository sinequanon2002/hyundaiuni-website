/**
 * 유튜브 분석 프로그램 도메인 타입
 * YouTube Data API v3 응답을 가공한 내부 표현만 정의한다.
 */

/** 채널 기본 정보 */
export interface YoutubeChannel {
  id: string;
  title: string;
  handle: string | null;
  description: string;
  thumbnailUrl: string | null;
  country: string | null;
  publishedAt: string; // ISO
  subscriberCount: number;
  hiddenSubscriberCount: boolean;
  viewCount: number;
  videoCount: number;
  uploadsPlaylistId: string;
}

/** 영상 1건 (통계 포함) */
export interface YoutubeVideo {
  id: string;
  title: string;
  publishedAt: string; // ISO
  thumbnailUrl: string | null;
  durationSec: number;
  isShort: boolean; // 61초 이하를 쇼츠로 간주
  viewCount: number;
  likeCount: number | null; // 비공개일 수 있음
  commentCount: number | null;
  tags: string[];
  /** (좋아요+댓글)/조회수 — 조회수 0이면 0 */
  engagementRate: number;
}

/** 월별 시계열 포인트 */
export interface MonthlyPoint {
  /** YYYY-MM */
  month: string;
  uploads: number;
  views: number;
  avgViews: number;
}

/** 요일별 분포 (0=일 ~ 6=토, KST 기준) */
export interface WeekdayPoint {
  weekday: number;
  label: string;
  uploads: number;
  avgViews: number;
}

/** 시간대별 분포 (0~23시, KST 기준) */
export interface HourPoint {
  hour: number;
  uploads: number;
}

/** 제목 키워드 빈도 */
export interface KeywordPoint {
  keyword: string;
  count: number;
}

/** 쇼츠/일반 분리 통계 */
export interface FormatStats {
  count: number;
  totalViews: number;
  avgViews: number;
  avgEngagementRate: number;
}

/** 분석 대상 영상 집합에 대한 요약 통계 */
export interface VideoAggregates {
  sampleSize: number;
  totalViews: number;
  avgViews: number;
  medianViews: number;
  maxViews: number;
  avgLikes: number;
  avgComments: number;
  avgEngagementRate: number;
  avgDurationSec: number;
  /** 최근 30일 업로드 수 */
  uploadsLast30d: number;
  /** 표본 기간 내 주당 평균 업로드 수 */
  uploadsPerWeek: number;
  shorts: FormatStats;
  regular: FormatStats;
}

/** 채널 분석 결과 전체 */
export interface ChannelAnalysis {
  channel: YoutubeChannel;
  videos: YoutubeVideo[];
  aggregates: VideoAggregates;
  monthly: MonthlyPoint[];
  weekday: WeekdayPoint[];
  hourly: HourPoint[];
  keywords: KeywordPoint[];
  topVideos: YoutubeVideo[];
  /** 분석 시각 (ISO) */
  analyzedAt: string;
}

/** 단일 영상 분석 결과 */
export interface VideoAnalysis {
  video: YoutubeVideo;
  channel: Pick<YoutubeChannel, "id" | "title" | "thumbnailUrl" | "subscriberCount">;
  /** 채널 구독자 대비 조회수 비율 */
  viewsPerSubscriber: number | null;
  /** 업로드 후 경과 일수 */
  ageDays: number;
  /** 일평균 조회수 */
  viewsPerDay: number;
  analyzedAt: string;
}
