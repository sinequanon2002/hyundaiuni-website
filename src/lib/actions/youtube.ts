"use server";

/**
 * 유튜브 분석 Server Actions
 * 클라이언트는 이 액션만 호출한다. API 키는 서버에서만 사용된다.
 */

import {
  fetchChannel,
  fetchUploadVideoIds,
  fetchVideos,
  parseChannelInput,
  parseVideoInput,
  resolveApiKey,
  YoutubeApiError,
} from "@/lib/youtube/api";
import { buildChannelAnalysis, toYoutubeVideo } from "@/lib/youtube/analyze";
import type { ChannelAnalysis, VideoAnalysis } from "@/lib/youtube/types";
import {
  channelAnalysisSchema,
  videoAnalysisSchema,
  type ChannelAnalysisInput,
  type VideoAnalysisInput,
} from "@/lib/schemas/youtube";
import type { ActionResult } from "./inquiry";

function toErrorResult(err: unknown): { success: false; error: string } {
  if (err instanceof YoutubeApiError) {
    return { success: false, error: err.message };
  }
  console.error("[youtube action]", err);
  return {
    success: false,
    error: "분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
  };
}

/** 채널 종합 분석: 채널 정보 + 최근 영상 표본 기반 지표 계산 */
export async function analyzeChannel(
  input: ChannelAnalysisInput
): Promise<ActionResult<ChannelAnalysis>> {
  const parsed = channelAnalysisSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "입력값이 올바르지 않습니다",
    };
  }

  try {
    const apiKey = resolveApiKey(parsed.data.apiKey);
    const ref = parseChannelInput(parsed.data.query);

    const channel = await fetchChannel(ref, apiKey);
    if (!channel) {
      return {
        success: false,
        error: "채널을 찾을 수 없습니다. URL 또는 @핸들을 확인해주세요.",
      };
    }

    const videoIds = await fetchUploadVideoIds(
      channel.uploadsPlaylistId,
      parsed.data.videoLimit,
      apiKey
    );
    if (videoIds.length === 0) {
      return { success: false, error: "이 채널에는 공개된 영상이 없습니다." };
    }

    const videos = await fetchVideos(videoIds, apiKey);
    const analysis = buildChannelAnalysis(channel, videos, new Date());
    return { success: true, data: analysis };
  } catch (err) {
    return toErrorResult(err);
  }
}

/** 단일 영상 분석 */
export async function analyzeVideo(
  input: VideoAnalysisInput
): Promise<ActionResult<VideoAnalysis>> {
  const parsed = videoAnalysisSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "입력값이 올바르지 않습니다",
    };
  }

  try {
    const apiKey = resolveApiKey(parsed.data.apiKey);
    const videoId = parseVideoInput(parsed.data.query);
    if (!videoId) {
      return {
        success: false,
        error: "영상 URL을 해석할 수 없습니다. youtube.com/watch?v=... 형식인지 확인해주세요.",
      };
    }

    const [videoRaw] = await fetchVideos([videoId], apiKey);
    if (!videoRaw) {
      return { success: false, error: "영상을 찾을 수 없습니다 (삭제/비공개일 수 있음)." };
    }

    const channel = await fetchChannel({ kind: "id", value: videoRaw.channelId }, apiKey);
    const video = toYoutubeVideo(videoRaw);

    const now = new Date();
    const ageDays = Math.max(
      1,
      Math.floor((now.getTime() - new Date(video.publishedAt).getTime()) / 86400000)
    );

    return {
      success: true,
      data: {
        video,
        channel: {
          id: videoRaw.channelId,
          title: channel?.title ?? videoRaw.channelTitle,
          thumbnailUrl: channel?.thumbnailUrl ?? null,
          subscriberCount: channel?.subscriberCount ?? 0,
        },
        viewsPerSubscriber:
          channel && channel.subscriberCount > 0 && !channel.hiddenSubscriberCount
            ? video.viewCount / channel.subscriberCount
            : null,
        ageDays,
        viewsPerDay: video.viewCount / ageDays,
        analyzedAt: now.toISOString(),
      },
    };
  } catch (err) {
    return toErrorResult(err);
  }
}
