# Cloudflare Workers 배포 가이드

이 앱은 `@opennextjs/cloudflare`로 Cloudflare Workers에 배포할 수 있습니다. 도메인 전환 전까지 Vercel 배포(`next build`)는 그대로 동작합니다.

Worker 이름: `hyundai-uni-website`

`wrangler.jsonc`의 `main`은 `worker.js`입니다. OpenNext가 `/_next/image`를 미들웨어보다 먼저 처리하므로, 이 래퍼가 모든 Worker 응답에 `X-Robots-Tag`를 붙입니다.

## 소유자가 만들어야 하는 리소스

로컬 preview는 Wrangler가 R2/D1/DO/Images를 시뮬레이션합니다. **원격 배포 전에** 아래를 만드세요.

```bash
# R2 증분 캐시 (ISR / revalidatePath 결과 저장)
npx wrangler r2 bucket create hyundai-uni-website-opennext-cache

# D1 태그 캐시 (revalidatePath 온디맨드 무효화)
npx wrangler d1 create hyundai-uni-website-tag-cache
```

R2 버킷 `hyundai-uni-website-opennext-cache`와 D1 `hyundai-uni-website-tag-cache` (`04ae3ba2-2c10-4d05-ac47-f35b8adea389`)는 `wrangler.jsonc`에 반영되어 있습니다.

추가로 Cloudflare 대시보드에서 해당 계정/존에 **Cloudflare Images**를 켜야 `next/image` 최적화가 동작합니다. Images 바인딩 이름은 `IMAGES`입니다.

Durable Object 큐(`NEXT_CACHE_DO_QUEUE` / `DOQueueHandler`)는 Worker 배포 시 migration으로 생성됩니다. 별도 수동 생성은 필요 없습니다.

## 환경 변수 / 시크릿 (이름만)

값은 저장소에 넣지 않습니다. 템플릿: `.env.example`, `.env.local.example`, `.dev.vars.example`.

### 빌드 타임 (`NEXT_PUBLIC_*`)

클라이언트 번들에 인라인되므로 `opennextjs-cloudflare build` 시점에 필요합니다. Workers Builds를 쓰면 Build variables에 넣습니다.

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_BASE_URL`
- `NEXT_PUBLIC_GSC_VERIFICATION`
- `NEXT_PUBLIC_NAVER_VERIFICATION`
- `NEXT_PUBLIC_GA_ID`
- `NEXT_PUBLIC_NAVER_ANALYTICS_ID`
- `NEXT_PUBLIC_KAKAO_CHANNEL_URL`
- `NEXT_PUBLIC_KAKAO_MAP_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 런타임 시크릿

Worker Secrets로 등록합니다. 서버 액션·미들웨어·메일/SMS에서 사용합니다. 정적 생성 페이지가 빌드 중 이 값을 읽으면 빌드 환경에도 필요합니다.

- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `BROCHURE_PDF_URL` (선택)
- `SOLAPI_API_KEY`
- `SOLAPI_API_SECRET`
- `SOLAPI_SENDER_PHONE`
- `SOLAPI_KAKAO_PF_ID`
- `SOLAPI_KAKAO_TEMPLATE_ID`

대시보드에서 변수를 관리한다면 배포 시 `--keep-vars`를 사용합니다.

```bash
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
# 나머지 런타임 키도 동일하게 등록
```

## 배포 명령 (자격 증명이 있는 환경)

```bash
npm ci

# 빌드 타임 공개 변수를 현재 셸/CI에 설정한 뒤
npx opennextjs-cloudflare build

# 캐시 초기화 + 배포
npx opennextjs-cloudflare deploy -- --keep-vars
```

로컬 Workers 런타임 미리보기:

```bash
npm run preview
```

Vercel을 유지하는 동안에는 기존처럼 `npm run build` / Vercel Git 연동을 사용하면 됩니다.
