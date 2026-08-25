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
  // 검색엔진·AI 크롤러 색인/학습/인용 전면 차단 (사이트 전체, HTML 외 응답 포함)
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive, nosnippet, noimageindex, nocache",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
