import "server-only";

/**
 * YouTube Data API v3 저수준 래퍼 (서버 전용)
 * - API 키는 절대 클라이언트로 노출하지 않는다
 * - 모든 호출은 Server Action(src/lib/actions/youtube.ts)을 경유한다
 */

// 테스트 시 목 서버로 대체할 수 있도록 env 오버라이드 허용
const API_BASE =
  process.env.YOUTUBE_API_BASE_URL || "https://www.googleapis.com/youtube/v3";

/** 사용자 친화적 메시지를 가진 에러 (액션 계층에서 그대로 노출 가능) */
export class YoutubeApiError extends Error {
  constructor(message: string, public readonly reason?: string) {
    super(message);
    this.name = "YoutubeApiError";
  }
}

export function resolveApiKey(userKey?: string): string {
  const key = userKey?.trim() || process.env.YOUTUBE_API_KEY;
  if (!key) {
    throw new YoutubeApiError(
      "YouTube API 키가 없습니다. 환경변수 YOUTUBE_API_KEY를 설정하거나 화면에서 키를 입력하세요.",
      "missing_key"
    );
  }
  return key;
}

async function ytFetch<T>(
  endpoint: string,
  params: Record<string, string>,
  apiKey: string
): Promise<T> {
  const search = new URLSearchParams({ ...params, key: apiKey });
  const res = await fetch(`${API_BASE}/${endpoint}?${search.toString()}`, {
    // 분석 도구 특성상 항상 최신 데이터 조회
    cache: "no-store",
  });

  if (!res.ok) {
    let reason = "";
    let message = "";
    try {
      const body = await res.json();
      reason = body?.error?.errors?.[0]?.reason ?? "";
      message = body?.error?.message ?? "";
    } catch {
      // JSON 파싱 실패 시 상태코드 기반 메시지 사용
    }

    if (reason === "quotaExceeded" || reason === "dailyLimitExceeded") {
      throw new YoutubeApiError(
        "YouTube API 일일 할당량을 초과했습니다. 내일 다시 시도하거나 다른 API 키를 사용하세요.",
        reason
      );
    }
    if (res.status === 400 || reason === "keyInvalid" || reason === "badRequest") {
      throw new YoutubeApiError(
        "YouTube API 키가 유효하지 않습니다. Google Cloud Console에서 키와 YouTube Data API v3 활성화 여부를 확인하세요.",
        reason || "invalid_key"
      );
    }
    if (res.status === 403) {
      throw new YoutubeApiError(
        `YouTube API 접근이 거부되었습니다${message ? `: ${message}` : ""}`,
        reason || "forbidden"
      );
    }
    throw new YoutubeApiError(
      `YouTube API 요청 실패 (HTTP ${res.status})${message ? `: ${message}` : ""}`,
      reason
    );
  }

  return (await res.json()) as T;
}

/* ------------------------------------------------------------------ */
/* 원시 응답 타입 (필요한 필드만)                                        */
/* ------------------------------------------------------------------ */

interface RawChannel {
  id: string;
  snippet: {
    title: string;
    description: string;
    customUrl?: string;
    publishedAt: string;
    country?: string;
    thumbnails?: Record<string, { url: string }>;
  };
  statistics: {
    viewCount?: string;
    subscriberCount?: string;
    hiddenSubscriberCount?: boolean;
    videoCount?: string;
  };
  contentDetails: {
    relatedPlaylists: { uploads: string };
  };
}

interface RawVideo {
  id: string;
  snippet: {
    title: string;
    publishedAt: string;
    channelId: string;
    channelTitle: string;
    tags?: string[];
    thumbnails?: Record<string, { url: string }>;
  };
  statistics: {
    viewCount?: string;
    likeCount?: string;
    commentCount?: string;
  };
  contentDetails: {
    duration: string; // ISO8601 (PT#M#S)
  };
}

export interface ChannelResource {
  id: string;
  title: string;
  handle: string | null;
  description: string;
  thumbnailUrl: string | null;
  country: string | null;
  publishedAt: string;
  subscriberCount: number;
  hiddenSubscriberCount: boolean;
  viewCount: number;
  videoCount: number;
  uploadsPlaylistId: string;
}

export interface VideoResource {
  id: string;
  title: string;
  publishedAt: string;
  channelId: string;
  channelTitle: string;
  tags: string[];
  thumbnailUrl: string | null;
  viewCount: number;
  likeCount: number | null;
  commentCount: number | null;
  durationIso: string;
}

function bestThumb(thumbs?: Record<string, { url: string }>): string | null {
  if (!thumbs) return null;
  return (
    thumbs.medium?.url ?? thumbs.high?.url ?? thumbs.default?.url ?? null
  );
}

function mapChannel(raw: RawChannel): ChannelResource {
  return {
    id: raw.id,
    title: raw.snippet.title,
    handle: raw.snippet.customUrl ?? null,
    description: raw.snippet.description,
    thumbnailUrl: bestThumb(raw.snippet.thumbnails),
    country: raw.snippet.country ?? null,
    publishedAt: raw.snippet.publishedAt,
    subscriberCount: Number(raw.statistics.subscriberCount ?? 0),
    hiddenSubscriberCount: raw.statistics.hiddenSubscriberCount ?? false,
    viewCount: Number(raw.statistics.viewCount ?? 0),
    videoCount: Number(raw.statistics.videoCount ?? 0),
    uploadsPlaylistId: raw.contentDetails.relatedPlaylists.uploads,
  };
}

function mapVideo(raw: RawVideo): VideoResource {
  return {
    id: raw.id,
    title: raw.snippet.title,
    publishedAt: raw.snippet.publishedAt,
    channelId: raw.snippet.channelId,
    channelTitle: raw.snippet.channelTitle,
    tags: raw.snippet.tags ?? [],
    thumbnailUrl: bestThumb(raw.snippet.thumbnails),
    viewCount: Number(raw.statistics.viewCount ?? 0),
    likeCount:
      raw.statistics.likeCount != null ? Number(raw.statistics.likeCount) : null,
    commentCount:
      raw.statistics.commentCount != null
        ? Number(raw.statistics.commentCount)
        : null,
    durationIso: raw.contentDetails.duration,
  };
}

/* ------------------------------------------------------------------ */
/* 입력 파싱                                                            */
/* ------------------------------------------------------------------ */

export type ChannelRef =
  | { kind: "id"; value: string }
  | { kind: "handle"; value: string }
  | { kind: "search"; value: string };

/**
 * 채널 입력을 해석한다. 지원 형식:
 * - 채널 ID (UC...)
 * - @핸들
 * - youtube.com/channel/UC... , /@handle , /user/이름, /c/이름 URL
 * - 그 외 문자열 → 채널 검색어
 */
export function parseChannelInput(input: string): ChannelRef {
  const value = input.trim();

  if (/^UC[\w-]{22}$/.test(value)) return { kind: "id", value };
  if (/^@[\w.\-가-힣]+$/.test(value)) return { kind: "handle", value };

  const urlMatch = value.match(/(?:youtube\.com|youtu\.be)\/(.+)/i);
  if (urlMatch) {
    const path = urlMatch[1].split(/[?#]/)[0].replace(/\/+$/, "");
    const channelId = path.match(/^channel\/(UC[\w-]{22})/i);
    if (channelId) return { kind: "id", value: channelId[1] };
    const handle = path.match(/^(@[^/]+)/);
    if (handle) return { kind: "handle", value: decodeURIComponent(handle[1]) };
    const legacy = path.match(/^(?:user|c)\/([^/]+)/i);
    if (legacy) return { kind: "search", value: decodeURIComponent(legacy[1]) };
  }

  return { kind: "search", value };
}

/** 영상 URL/ID에서 videoId 추출. 실패 시 null */
export function parseVideoInput(input: string): string | null {
  const value = input.trim();
  if (/^[\w-]{11}$/.test(value)) return value;

  try {
    const url = new URL(value.startsWith("http") ? value : `https://${value}`);
    if (!/(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(url.hostname)) return null;

    if (url.hostname.endsWith("youtu.be")) {
      const id = url.pathname.slice(1).split("/")[0];
      return /^[\w-]{11}$/.test(id) ? id : null;
    }
    const v = url.searchParams.get("v");
    if (v && /^[\w-]{11}$/.test(v)) return v;
    const shorts = url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/);
    if (shorts) return shorts[1];
    return null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* API 호출                                                             */
/* ------------------------------------------------------------------ */

const CHANNEL_PARTS = "snippet,statistics,contentDetails";

export async function fetchChannel(
  ref: ChannelRef,
  apiKey: string
): Promise<ChannelResource | null> {
  if (ref.kind === "id" || ref.kind === "handle") {
    const params: Record<string, string> = { part: CHANNEL_PARTS, maxResults: "1" };
    if (ref.kind === "id") params.id = ref.value;
    else params.forHandle = ref.value;

    const data = await ytFetch<{ items?: RawChannel[] }>("channels", params, apiKey);
    const item = data.items?.[0];
    return item ? mapChannel(item) : null;
  }

  // 검색어 → 채널 검색 후 첫 결과 사용
  const search = await ytFetch<{ items?: { id: { channelId: string } }[] }>(
    "search",
    { part: "id", type: "channel", q: ref.value, maxResults: "1" },
    apiKey
  );
  const channelId = search.items?.[0]?.id?.channelId;
  if (!channelId) return null;
  return fetchChannel({ kind: "id", value: channelId }, apiKey);
}

/** 업로드 재생목록에서 최신순 videoId 수집 (최대 maxCount개) */
export async function fetchUploadVideoIds(
  uploadsPlaylistId: string,
  maxCount: number,
  apiKey: string
): Promise<string[]> {
  const ids: string[] = [];
  let pageToken: string | undefined;

  while (ids.length < maxCount) {
    const params: Record<string, string> = {
      part: "contentDetails",
      playlistId: uploadsPlaylistId,
      maxResults: "50",
    };
    if (pageToken) params.pageToken = pageToken;

    const data = await ytFetch<{
      items?: { contentDetails: { videoId: string } }[];
      nextPageToken?: string;
    }>("playlistItems", params, apiKey);

    for (const item of data.items ?? []) {
      ids.push(item.contentDetails.videoId);
      if (ids.length >= maxCount) break;
    }
    if (!data.nextPageToken || (data.items?.length ?? 0) === 0) break;
    pageToken = data.nextPageToken;
  }

  return ids;
}

/** 영상 상세를 50개 단위 배치로 조회 */
export async function fetchVideos(
  videoIds: string[],
  apiKey: string
): Promise<VideoResource[]> {
  const result: VideoResource[] = [];
  for (let i = 0; i < videoIds.length; i += 50) {
    const batch = videoIds.slice(i, i + 50);
    const data = await ytFetch<{ items?: RawVideo[] }>(
      "videos",
      { part: "snippet,statistics,contentDetails", id: batch.join(","), maxResults: "50" },
      apiKey
    );
    result.push(...(data.items ?? []).map(mapVideo));
  }
  return result;
}
