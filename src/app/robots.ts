import { MetadataRoute } from 'next';

// 검색엔진(Google/Naver/Bing 등) 키워드 검색 + AI 학습·인용(GPTBot, Google-Extended,
// ClaudeBot, PerplexityBot 등 GEO/AEO 크롤러) 전면 차단. 사이트맵도 제공하지 않음.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        disallow: '/',
      },
    ],
  };
}
