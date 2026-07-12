# 구글 애드센스(AdSense) 수익화 웹사이트 운영 종합 가이드

> 최종 업데이트: 2026-07-12
> 대상: 애드센스 광고 수익을 목적으로 콘텐츠 웹사이트를 직접 구축·운영하려는 개인/사업자
> 구현 플랫폼: **Next.js** / **Astro** (워드프레스 등 종속형 CMS 제외, 소스코드를 100% 소유하는 오픈소스 프레임워크만 선정)

---

## 목차

1. [애드센스 수익 구조 이해](#1-애드센스-수익-구조-이해)
2. [계정 개설 및 승인 요건 (2026년 기준)](#2-계정-개설-및-승인-요건-2026년-기준)
3. [법적 필수 요건 (개인정보·쿠키 동의·ads.txt)](#3-법적-필수-요건)
4. [승인을 위한 사이트 필수 구성 요소](#4-승인을-위한-사이트-필수-구성-요소)
5. [콘텐츠 전략과 SEO](#5-콘텐츠-전략과-seo)
6. [광고 배치 및 수익 최적화](#6-광고-배치-및-수익-최적화)
7. [절대 하지 말아야 할 것 (계정 정지 사유)](#7-절대-하지-말아야-할-것-계정-정지-사유)
8. [플랫폼 선정: Next.js vs Astro](#8-플랫폼-선정-nextjs-vs-astro)
9. [구현 가이드 A — Astro (콘텐츠 중심 사이트 최적)](#9-구현-가이드-a--astro)
10. [구현 가이드 B — Next.js (확장성 최적)](#10-구현-가이드-b--nextjs)
11. [배포 및 인프라](#11-배포-및-인프라)
12. [운영 체크리스트 및 성장 로드맵](#12-운영-체크리스트-및-성장-로드맵)

---

## 1. 애드센스 수익 구조 이해

### 수익 발생 방식
- **CPC (Cost Per Click)**: 방문자가 광고를 클릭할 때 수익 발생. 광고주 입찰가에 따라 클릭당 단가가 결정됨.
- **CPM (Cost Per Mille) / 조회 기반**: 광고 노출 1,000회당 수익. 2024년 이후 애드센스는 **노출 기준 지급(per-impression)** 비중을 확대함.
- **수익 배분율**: 콘텐츠용 애드센스 기준 게시자가 광고 수익의 **약 80%** 를 받는 구조 (디스플레이 광고 기준, 구매/판매 수수료 분리 체계).

### 핵심 지표
| 지표 | 의미 | 목표 감각 |
|---|---|---|
| **RPM (페이지 1,000회 노출당 수익)** | `(예상 수익 ÷ 페이지뷰) × 1000` | 한국어 콘텐츠 $1~5, 고단가 니치 $10+ |
| **CTR (클릭률)** | 노출 대비 클릭 비율 | 1~3%가 일반적. 비정상적으로 높으면 무효 트래픽 의심 |
| **CPC (클릭당 단가)** | 클릭 1회당 수익 | 주제·시즌·방문자 국가에 따라 크게 변동 |

### 지급 절차
1. 수익 **$10 도달** → 주소 확인용 **PIN 우편 발송** (실물 우편, 수령까지 2~4주)
2. 수익 **$100 도달** → 매월 21~26일경 등록 계좌로 지급 (한국은 외화 수취 가능한 은행 계좌 필요, SWIFT 코드 등록)
3. **결제 프로필(세금 정보 포함) 등록 필수** — 미등록 시 사이트 심사 자체가 지연될 수 있음
4. 연간 수익이 일정 수준을 넘으면 사업자 등록 및 종합소득세 신고 필요 (한국: 기타소득/사업소득 신고)

---

## 2. 계정 개설 및 승인 요건 (2026년 기준)

### 기본 자격
- **만 18세 이상** (미성년자는 보호자 계정으로 운영)
- 신청자가 사이트의 **실소유자이거나 코드 수정 권한 보유**
- 구글 계정 1개당 애드센스 계정 1개 (중복 계정 금지)
- 자신 소유의 **독립 도메인 권장** (`example.com`). 서브도메인만으로는 심사 불가한 경우가 많음

### 콘텐츠 요건
- **독창적이고 가치 있는 콘텐츠**: 타 사이트 복제·짜깁기·자동 생성 콘텐츠는 "가치가 별로 없는 콘텐츠(Low value content)" 사유로 거절됨
- **최소 분량 감각**: 공식 기준은 없으나 실무적으로 **1,500자 이상 고품질 글 20~30개** 이상 확보 후 신청 권장
- **AI 생성 콘텐츠**: 2026년 현재 정책이 크게 강화됨. AI로 초안을 만들더라도 **사람이 검수·편집하고 고유한 가치(경험, 데이터, 관점)를 추가**했음을 입증할 수 있어야 함. AI 대량 생산 사이트는 승인 거절 및 사후 정지 대상
- **YMYL(Your Money or Your Life) 주제** (의료·금융·법률 등): 전문 자격 표기, 책임 편집자/감수자 정보 명시가 사실상 필수
- **금지 콘텐츠**: 성인물, 저작권 침해물, 도박(지역 제한), 불법 약물, 폭력·혐오, 오해를 유발하는 건강 정보 등

### 기술 요건
- **모바일 반응형 필수** — 모바일에서 레이아웃이 깨지면 거절 사유
- **Core Web Vitals 충족** (LCP 2.5s 이하, INP 200ms 이하, CLS 0.1 이하) — 기술 품질 평가에 반영
- 깨진 링크, 공사 중 페이지, 콘텐츠를 가리는 팝업 없어야 함
- HTTPS 필수

### 심사 절차
1. [adsense.google.com](https://adsense.google.com) 가입 → 사이트 추가
2. 소유권 확인: `<head>`에 애드센스 코드 스니펫 삽입 또는 `ads.txt` 배치
3. 심사 기간: 보통 **2주~4주** (결제 프로필 미등록 시 4주 이상 지연 가능)
4. 거절 시: 사유 보완 후 재신청 가능 (재신청 제한 없음, 다만 2주 이상 간격 권장)

---

## 3. 법적 필수 요건

### 3-1. ads.txt (필수)
루트 도메인에 `https://example.com/ads.txt`로 접근 가능해야 함:

```
google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0
```

- `pub-XXXX`는 본인의 애드센스 게시자 ID로 교체
- 미설정 시 광고 게재 제한 및 수익 손실 발생

### 3-2. 개인정보처리방침 페이지 (필수)
애드센스는 쿠키를 사용해 맞춤 광고를 제공하므로 다음 내용을 반드시 명시:
- 제3자(Google 포함)가 쿠키를 사용해 광고를 게재한다는 사실
- Google의 광고 쿠키 사용으로 사용자 방문 기록 기반 광고가 표시된다는 사실
- 사용자가 [광고 설정](https://adssettings.google.com)에서 맞춤 광고를 비활성화할 수 있다는 안내
- 한국 사이트: **개인정보보호법·정보통신망법**에 따른 개인정보처리방침 요건 준수

### 3-3. 쿠키 동의 배너 / CMP (유럽 트래픽 대상 시 필수)
- **2024년 1월 16일부터** EEA(유럽경제지역)·영국·스위스 사용자에게 광고를 게재하려면 **구글 인증 CMP(Consent Management Platform) + IAB TCF 연동이 의무** ([Google 공식 안내](https://support.google.com/adsense/answer/13554116))
- 가장 간단한 방법: **애드센스 내장 Privacy & messaging(GDPR 메시지)** 기능 활성화 — 별도 비용 없이 구글 인증 CMP 요건 충족
- 2026년 현재 TCF 2.3이 표준화되는 중이며, 인증 CMP 사용 시 자동 대응됨
- 미준수 시: 유럽 트래픽에 맞춤 광고 게재 불가 → 해당 트래픽 수익 급감

### 3-4. 미국 트래픽
- 미국 주(州) 프라이버시법(CCPA/CPRA 등) 대응: 애드센스 Privacy & messaging의 **US states 메시지** 활성화 권장

### 3-5. 애드센스 투명성 요구사항
- 2026년 현재 광고 포함 사실 고지, 데이터 수집·사용 방식 안내가 필수 준수사항. 애드센스 계정 내 '개인 정보 보호 및 메시지' 섹션에서 설정

---

## 4. 승인을 위한 사이트 필수 구성 요소

승인 심사관과 방문자 모두에게 "실체 있는 사이트"임을 보여주는 최소 구성:

| 페이지 | 필수 여부 | 비고 |
|---|---|---|
| 홈 (콘텐츠 목록) | 필수 | 최신 글이 보이는 구조 |
| 개별 콘텐츠 페이지 20~30개+ | 필수 | 카테고리별 균형 있게 |
| 소개(About) | 필수 | 운영자/사이트 목적 소개, YMYL이면 전문성 근거 |
| 개인정보처리방침 | 필수 | 3-2 요건 포함 |
| 연락처(Contact) | 필수 | 이메일 또는 문의 폼 |
| 이용약관 | 권장 | |
| 카테고리/태그 페이지 | 권장 | 빈 카테고리는 만들지 말 것 |
| sitemap.xml + robots.txt | 필수 | Search Console 등록용 |
| 404 페이지 | 권장 | 깨진 링크 인상 방지 |

**추가 신뢰 요소**: 파비콘, OG 이미지, 작성자 프로필, 글 발행일/수정일 표기, HTTPS.

---

## 5. 콘텐츠 전략과 SEO

### 니치(주제) 선정
- **고단가 니치**: 금융(보험/대출/재테크), 법률, B2B SaaS, 건강(자격 필요), IT/개발, 부동산
- **선정 기준**: ① 내가 꾸준히 쓸 수 있는가 ② 검색 수요가 있는가 ③ 광고주 경쟁이 있는가(CPC) ④ YMYL 자격 요건을 충족할 수 있는가
- 한 사이트 = 한 주제 집중이 승인과 SEO 모두에 유리 (잡블로그는 승인 난이도 상승 추세)

### E-E-A-T (경험·전문성·권위·신뢰)
- 직접 경험 기반 콘텐츠(사진, 실측 데이터, 후기)가 AI 생성 콘텐츠 홍수 속에서 가장 강력한 차별화 요소
- 작성자 바이라인 + 프로필 페이지 + 근거 출처 링크

### 검색엔진 최적화 체크리스트
- **Google Search Console** 등록 + sitemap 제출 (필수, 승인 전부터)
- 네이버 서치어드바이저·Bing 웹마스터도 등록 (한국어 사이트는 네이버 유입 무시 못 함)
- 글마다: 검색 의도에 맞춘 제목(H1 1개), 메타 디스크립션, 구조화된 헤딩(H2/H3), 내부 링크 2~3개
- **구조화 데이터(JSON-LD)**: `Article`, `BreadcrumbList`, `FAQPage` 스키마
- 이미지: WebP/AVIF, `alt` 텍스트, lazy loading
- 발행 주기: 초기 3개월 주 2~3회 이상 꾸준히 → 이후 품질 유지하며 조절

### 트래픽 다변화
- 검색(구글/네이버) 60~80% + SNS/뉴스레터/커뮤니티 20~40% 구조가 안정적
- 구매한 트래픽, 트래픽 교환 프로그램은 **무효 트래픽으로 계정 정지 사유**

---

## 6. 광고 배치 및 수익 최적화

### 광고 유형
| 유형 | 설명 | 권장 용도 |
|---|---|---|
| 디스플레이 광고 | 반응형 배너 | 본문 상단/중간/하단 |
| 인아티클(In-article) | 문단 사이 네이티브 | 긴 글 본문 중간 |
| 인피드(In-feed) | 목록 사이 네이티브 | 글 목록 페이지 |
| 멀티플렉스 | 콘텐츠 추천형 그리드 | 글 하단 |
| 앵커/전면 광고 (자동광고) | 화면 고정/페이지 전환 시 | 트래픽 안정화 후 |

### 배치 원칙
- **첫 화면(Above the fold)에 광고가 콘텐츠보다 많으면 안 됨** — 정책 위반 + UX 악화
- 효과 좋은 위치: ① 본문 첫 문단 아래 ② 본문 중간 ③ 글 하단(멀티플렉스)
- 모바일 기준으로 먼저 설계 (트래픽의 70%+가 모바일)
- **자동 광고(Auto ads)** 는 초기에 켜고 데이터를 본 뒤, 수동 배치와 혼합 조정
- 광고와 콘텐츠를 혼동시키는 배치 금지 ("스폰서/광고" 라벨과 버튼 근접 배치 주의)

### 성능과 수익의 균형
- 광고 스크립트는 **지연 로딩** (초기 렌더 차단 금지) — Core Web Vitals의 CLS·LCP 방어
- 광고 슬롯에 **고정 높이(min-height) 예약**으로 CLS(레이아웃 이동) 방지 — 이것이 애드센스 사이트 최대 성능 이슈
- A/B 테스트: 애드센스 실험 기능으로 광고 밀도·형식 비교

---

## 7. 절대 하지 말아야 할 것 (계정 정지 사유)

1. **자기 클릭 / 가족·지인에게 클릭 요청** — 최다 정지 사유. 본인 사이트 광고는 절대 클릭 금지
2. "광고를 클릭해주세요" 등 **클릭 유도 문구·화살표·이미지 근접 배치**
3. **트래픽 구매, 봇 트래픽, 트래픽 교환**
4. 저작권 침해 콘텐츠 (이미지 포함 — 무료 라이선스 확인)
5. 정책 금지 콘텐츠 게재 (성인물, 무면허 의약품 등)
6. 애드센스 코드 무단 변형
7. 팝업/새 창으로 광고 강제 노출, 이메일·소프트웨어 내 광고 삽입
8. 검수 없는 AI 대량 생성 콘텐츠 (2026년 집중 단속 영역)
9. 한 페이지 과도한 광고 밀도로 콘텐츠보다 광고가 많은 상태
10. 무효 트래픽 발생 시 자진 대응: 애드센스 **무효 클릭 신고 양식** 제출로 선제 소명

---

## 8. 플랫폼 선정: Next.js vs Astro

워드프레스(호스팅·플러그인·테마 생태계에 종속)를 제외하고, **소스코드를 완전히 소유**하면서 2026년 현재 콘텐츠 사이트 구축에 가장 검증된 오픈소스 프레임워크 2가지:

| 항목 | **Astro** | **Next.js** |
|---|---|---|
| 성격 | 콘텐츠 특화 정적 우선 프레임워크 | 범용 풀스택 React 프레임워크 |
| 기본 JS 전송량 | **0 KB** (Zero-JS by default) | ~45 KB+ (React 런타임) |
| 실측 성능(모바일 LCP) | ~0.8s 수준, Lighthouse 90~100 상시 | ~2.1s (최적화하면 Astro급 도달 가능하나 노력 필요) |
| 콘텐츠 관리 | Content Collections (마크다운/MDX 내장, 타입 안전) | MDX/외부 헤드리스 CMS 조합 |
| 학습 곡선 | 낮음 (HTML+약간의 JS) | 중간 (React + 서버 컴포넌트 이해 필요) |
| 확장성 | 아일랜드 아키텍처로 부분 인터랙션 | 회원제, 대시보드, API, 커머스까지 무제한 |
| 최적 용도 | **블로그·콘텐츠 퍼블리싱·애드센스 사이트** | 콘텐츠 + 웹앱 기능이 함께 필요한 사이트 |
| 배포 | Cloudflare Pages / Netlify / Vercel (무료 시작) | Vercel / Cloudflare (무료 시작) |

**선택 기준 요약**
- 순수 콘텐츠 + 애드센스 수익화가 목적 → **Astro** (Core Web Vitals에서 구조적 우위 = SEO 우위 = 트래픽 우위)
- 향후 회원제, 유료 구독, 커뮤니티, 관리자 도구 등 앱 기능 확장 계획 → **Next.js**
- 두 프레임워크 모두 순수 오픈소스이며, 마크다운 콘텐츠는 서로 이전이 쉬움 (락인 없음)

---

## 9. 구현 가이드 A — Astro

### 9-1. 프로젝트 생성

```bash
npm create astro@latest my-blog -- --template blog --typescript strict
cd my-blog && npm install @astrojs/sitemap @astrojs/rss
```

### 9-2. 기본 설정 (`astro.config.mjs`)

```js
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://example.com',        // 실제 도메인
  integrations: [sitemap()],
  output: 'static',                    // 정적 생성 = 최고 성능
});
```

### 9-3. 콘텐츠 컬렉션 (`src/content.config.ts`)

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z.string().optional(),
    category: z.string(),
  }),
});

export const collections = { blog };
```

### 9-4. 애드센스 스크립트 삽입 (공통 레이아웃 `<head>`)

```astro
---
// src/layouts/BaseLayout.astro
const ADSENSE_ID = 'ca-pub-0000000000000000'; // 본인 게시자 ID
---
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{Astro.props.title}</title>
  <meta name="description" content={Astro.props.description} />
  <!-- 승인 심사용 + 자동광고: 사이트 전역 1회만 삽입 -->
  <script
    async
    src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_ID}`}
    crossorigin="anonymous"
  ></script>
</head>
```

### 9-5. 수동 광고 유닛 컴포넌트 (`src/components/AdUnit.astro`)

```astro
---
interface Props {
  slot: string;          // 애드센스에서 발급받은 슬롯 ID
  format?: string;
}
const { slot, format = 'auto' } = Astro.props;
const ADSENSE_ID = 'ca-pub-0000000000000000';
---
<!-- min-height 예약으로 CLS 방지 -->
<div class="ad-container" style="min-height: 280px; text-align: center;">
  <ins
    class="adsbygoogle"
    style="display:block"
    data-ad-client={ADSENSE_ID}
    data-ad-slot={slot}
    data-ad-format={format}
    data-full-width-responsive="true"
  ></ins>
  <script is:inline>
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  </script>
</div>
```

### 9-6. ads.txt 및 robots.txt (`public/` 폴더)

```
# public/ads.txt
google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0
```

```
# public/robots.txt
User-agent: *
Allow: /
Sitemap: https://example.com/sitemap-index.xml
```

### 9-7. 구조화 데이터 (글 페이지에 JSON-LD)

```astro
<script type="application/ld+json" set:html={JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: post.data.title,
  datePublished: post.data.pubDate.toISOString(),
  dateModified: (post.data.updatedDate ?? post.data.pubDate).toISOString(),
  author: { '@type': 'Person', name: '작성자명' },
})} />
```

### 9-8. 배포 (Cloudflare Pages 예시 — 무료·무제한 대역폭)

```bash
npm run build          # dist/ 생성
# GitHub 연동 후 Cloudflare Pages에서:
#   Build command: npm run build
#   Output directory: dist
```

---

## 10. 구현 가이드 B — Next.js

### 10-1. 프로젝트 생성

```bash
npx create-next-app@latest my-blog --typescript --app --tailwind
cd my-blog && npm install next-mdx-remote gray-matter
```

### 10-2. 애드센스 스크립트 (App Router 루트 레이아웃)

```tsx
// src/app/layout.tsx
import Script from 'next/script';

const ADSENSE_ID = 'ca-pub-0000000000000000';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        {children}
        {/* afterInteractive: 초기 렌더를 차단하지 않음 → LCP 방어 */}
        <Script
          id="adsense-init"
          async
          strategy="afterInteractive"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_ID}`}
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
```

### 10-3. 광고 유닛 컴포넌트 (클라이언트 컴포넌트)

```tsx
// src/components/AdUnit.tsx
'use client';

import { useEffect, useRef } from 'react';

const ADSENSE_ID = 'ca-pub-0000000000000000';

export default function AdUnit({ slot }: { slot: string }) {
  const pushed = useRef(false);

  useEffect(() => {
    if (pushed.current) return; // SPA 라우팅 중복 push 방지
    try {
      ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      pushed.current = true;
    } catch {
      // 광고 차단기 사용 환경에서 조용히 실패
    }
  }, []);

  return (
    <div style={{ minHeight: 280, textAlign: 'center' }}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_ID}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
```

> **주의(SPA 이슈)**: Next.js는 클라이언트 라우팅이라 페이지 이동 시 광고가 자동 갱신되지 않음. 글 페이지는 서버 컴포넌트 + 정적 생성(`generateStaticParams`)으로 만들고, `AdUnit`을 `key={pathname}`으로 리마운트하는 패턴을 사용.

### 10-4. sitemap / robots / ads.txt

```ts
// src/app/sitemap.ts
import type { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/posts';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://example.com';
  return [
    { url: baseUrl, changeFrequency: 'daily', priority: 1 },
    ...getAllPosts().map((p) => ({
      url: `${baseUrl}/blog/${p.slug}`,
      lastModified: p.updatedAt ?? p.publishedAt,
    })),
  ];
}
```

```ts
// src/app/robots.ts
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: 'https://example.com/sitemap.xml',
  };
}
```

```
# public/ads.txt
google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0
```

### 10-5. 메타데이터 & 구조화 데이터

```tsx
// src/app/blog/[slug]/page.tsx
export async function generateMetadata({ params }: Props) {
  const post = getPost(params.slug);
  return {
    title: post.title,
    description: post.description,
    openGraph: { title: post.title, description: post.description, type: 'article' },
  };
}

// 페이지 본문에 JSON-LD
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    datePublished: post.publishedAt,
    author: { '@type': 'Person', name: '작성자명' },
  }) }}
/>
```

### 10-6. 정적 생성으로 성능 확보

```tsx
// 글 페이지는 빌드 타임에 전부 정적 생성 → Astro에 근접한 성능
export async function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}
export const dynamic = 'force-static';
```

---

## 11. 배포 및 인프라

| 항목 | 권장 | 비용 |
|---|---|---|
| 도메인 | 가비아/Cloudflare Registrar 등 `.com`/`.co.kr` | 연 1.5~2.5만 원 |
| 호스팅 (Astro) | **Cloudflare Pages** (무제한 대역폭) 또는 Netlify | 무료로 시작 |
| 호스팅 (Next.js) | **Vercel** (제작사 직영) 또는 Cloudflare | 무료로 시작, 트래픽 성장 시 $20/월 |
| CDN/보안 | Cloudflare (DNS + HTTPS + 캐싱) | 무료 |
| 분석 | Google Analytics 4 + Search Console | 무료 |
| 이미지 | 빌드 타임 최적화 (Astro `<Image/>` / next/image) | - |

**운영 흐름**: 로컬에서 마크다운 작성 → GitHub push → 자동 빌드·배포 (CI/CD 기본 제공). 별도 서버·DB·보안 패치 관리가 전혀 필요 없음 — 이것이 워드프레스 대비 정적 프레임워크의 운영상 최대 장점.

---

## 12. 운영 체크리스트 및 성장 로드맵

### 승인 신청 전 체크리스트
- [ ] 독립 도메인 + HTTPS
- [ ] 고품질 글 20~30개 이상 (한 주제 집중, 1,500자+)
- [ ] 소개 / 연락처 / 개인정보처리방침 페이지
- [ ] 모바일 반응형 + Lighthouse 성능 90점 이상
- [ ] sitemap.xml, robots.txt, 404 페이지
- [ ] Google Search Console 등록 + 색인 확인
- [ ] 애드센스 코드 `<head>` 삽입 + ads.txt 배치
- [ ] 결제 프로필(주소·세금 정보) 등록

### 승인 후 첫 3개월
- [ ] 자동 광고 활성화 → 2주 데이터 관찰 → 수동 배치 혼합
- [ ] Privacy & messaging에서 GDPR(EEA/UK)·US states 메시지 활성화
- [ ] 주 2~3회 발행 유지, Search Console 색인/CTR 모니터링
- [ ] $10 도달 시 PIN 우편 수령 → 주소 인증

### 성장 단계 (수익 확대)
- [ ] RPM 낮은 페이지 광고 배치 실험 (애드센스 실험 기능)
- [ ] 고단가 키워드 콘텐츠 비중 확대
- [ ] 트래픽 월 10만 PV+ 도달 시: 애드센스 → **Google Ad Manager / 미디어바인(header bidding) / Ezoic·Mediavine류 수익화 파트너** 검토 (RPM 2~4배 가능)
- [ ] 애드센스 단일 의존 탈피: 제휴 마케팅(쿠팡 파트너스 등), 뉴스레터, 디지털 상품 병행

### 월간 정기 점검
- [ ] 정책 센터에 위반 경고 없는지 확인
- [ ] Core Web Vitals (Search Console > 페이지 경험) 확인
- [ ] ads.txt 상태 "승인됨" 유지 확인
- [ ] 무효 트래픽 급증 여부 (CTR 이상치) 확인

---

## 참고 자료

- [애드센스 자격 요건 (Google 공식)](https://support.google.com/adsense/answer/9724?hl=ko)
- [애드센스 프로그램 정책 (Google 공식)](https://support.google.com/adsense/answer/48182?hl=ko)
- [애드센스 정책 변경 로그](https://support.google.com/adsense/answer/9336650?hl=ko)
- [EEA/UK/스위스 동의 관리(CMP) 요건 (Google 공식)](https://support.google.com/adsense/answer/13554116)
- [Google CMP 요건 발표 블로그](https://blog.google/products/adsense/new-consent-management-platform-requirements-for-serving-ads-in-the-eea-and-uk/)
- [2026 애드센스 승인 기준 분석](https://jeff-info.co.kr/sidehustle/adsense-approval-guide-2026/)
- [Astro vs Next.js 2026 비교](https://www.cosmicjs.com/blog/astro-vs-nextjs-2026)
- [콘텐츠 사이트에서 Astro가 앞서는 이유 (2026)](https://dev.to/polliog/astro-in-2026-why-its-beating-nextjs-for-content-sites-and-what-cloudflares-acquisition-means-6kl)
- [SEO 관점 프레임워크 순위 2026](https://vaza.ai/blog/best-web-framework-for-seo)
