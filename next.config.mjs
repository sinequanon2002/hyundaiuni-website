/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lborhajspajikknfyyfi.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  // Next 15 기본값은 클라이언트 캐시 재사용을 끄므로, 기존 탐색 동작을 유지한다.
  experimental: {
    staleTimes: {
      dynamic: 30,
      static: 300,
    },
  },
  // 검색엔진·AI 크롤러 색인/학습/인용 전면 차단 (사이트 전체, HTML 외 응답 포함)
  async headers() {
    const robots = {
      key: "X-Robots-Tag",
      value: "noindex, nofollow, noarchive, nosnippet, noimageindex, nocache",
    };
    return [
      {
        source: "/:path*",
        headers: [robots],
      },
      {
        source: "/_next/image",
        headers: [robots],
      },
    ];
  },
};

export default nextConfig;

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
