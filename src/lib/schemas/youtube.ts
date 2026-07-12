import { z } from "zod";

/** 채널 분석 요청 */
export const channelAnalysisSchema = z.object({
  /** 채널 URL / @핸들 / 채널 ID / 검색어 */
  query: z
    .string()
    .trim()
    .min(2, "채널 URL, @핸들 또는 검색어를 2자 이상 입력하세요")
    .max(200, "입력이 너무 깁니다"),
  /** 분석할 최근 영상 수 */
  videoLimit: z.number().int().min(10).max(200).default(100),
  /** 사용자가 화면에서 직접 입력한 API 키 (선택) */
  apiKey: z.string().trim().max(100).optional(),
});

export type ChannelAnalysisInput = z.infer<typeof channelAnalysisSchema>;

/** 단일 영상 분석 요청 */
export const videoAnalysisSchema = z.object({
  /** 영상 URL 또는 videoId */
  query: z
    .string()
    .trim()
    .min(5, "영상 URL 또는 ID를 입력하세요")
    .max(300, "입력이 너무 깁니다"),
  apiKey: z.string().trim().max(100).optional(),
});

export type VideoAnalysisInput = z.infer<typeof videoAnalysisSchema>;
