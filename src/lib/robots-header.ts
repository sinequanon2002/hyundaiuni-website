/** 사이트 전체 색인 차단 헤더. 미들웨어 리다이렉트와 이미지 응답에도 동일하게 붙인다. */
export const ROBOTS_TAG_VALUE =
  "noindex, nofollow, noarchive, nosnippet, noimageindex, nocache";

export function applyRobotsHeader(headers: Headers): void {
  headers.set("X-Robots-Tag", ROBOTS_TAG_VALUE);
}
