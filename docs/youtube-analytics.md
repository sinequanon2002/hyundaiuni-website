# 유튜브 분석 프로그램

`/tools/youtube-analytics` 경로에서 사용하는 채널·영상 성과 분석 도구입니다.
YouTube Data API v3를 사용하며, 검색엔진에는 노출되지 않습니다(noindex).

## 기능

### 채널 분석
채널 URL / `@핸들` / 채널 ID / 채널명 검색어를 입력하면 최근 업로드 영상
(50 / 100 / 200개 선택)을 표본으로 아래 지표를 계산합니다.

- **핵심 지표**: 구독자, 총 조회수, 평균·중앙값 조회수, 평균 참여율,
  주당 업로드 수, 평균 영상 길이
- **쇼츠 vs 일반**: 개수·평균 조회수·평균 참여율 비교 (61초 이하 = 쇼츠)
- **차트** (KST 기준)
  - 월별 업로드 수 / 월별 조회수 (최근 12개월)
  - 요일별 업로드 분포 (+ 요일별 평균 조회수 툴팁)
  - 시간대별 업로드 분포 (0~23시)
  - 조회수 TOP 10 영상
- **제목 키워드**: 2회 이상 등장한 단어 빈도 (한/영 불용어 제외)
- **영상 목록 테이블**: 게시일·조회수·좋아요·댓글·참여율 정렬, **CSV 내보내기**
  (UTF-8 BOM 포함 — Excel에서 한글 정상 표시)

### 영상 분석
영상 URL(`watch?v=`, `youtu.be/`, `shorts/`)을 입력하면 조회수, 좋아요, 댓글,
참여율, 일평균 조회수, 구독자 대비 조회 비율을 보여줍니다.

## 설정

### API 키
둘 중 하나만 있으면 됩니다. 우선순위는 화면 입력 키 > 환경변수입니다.

1. **서버 환경변수** — `.env.local`에 `YOUTUBE_API_KEY=AIza...` 설정
2. **화면 입력** — "API 키 설정"에서 직접 입력 (브라우저 localStorage에만 저장)

키 발급: [Google Cloud Console](https://console.cloud.google.com) → API 및 서비스
→ 라이브러리에서 **YouTube Data API v3** 사용 설정 → 사용자 인증 정보 → API 키 생성.

### API 할당량
기본 할당량은 일 10,000 유닛입니다. 채널 분석 1회당 대략:
채널 조회 1 + 재생목록 페이지당 1 (100개 = 2) + 영상 상세 배치당 1 (100개 = 2)
= **약 5~7 유닛** (검색어로 채널을 찾는 경우 검색 100 유닛 추가).
URL이나 @핸들로 입력하면 할당량을 크게 아낄 수 있습니다.

## 코드 구조

| 파일 | 역할 |
|------|------|
| `src/lib/youtube/api.ts` | YouTube Data API v3 래퍼 (서버 전용, `server-only`) |
| `src/lib/youtube/analyze.ts` | 지표 계산 순수 함수 (KST 집계, 참여율, 키워드 등) |
| `src/lib/youtube/types.ts` | 도메인 타입 |
| `src/lib/schemas/youtube.ts` | zod 입력 검증 스키마 |
| `src/lib/actions/youtube.ts` | Server Actions (`analyzeChannel`, `analyzeVideo`) |
| `src/components/youtube/` | 대시보드 UI (recharts 차트, 테이블, 폼) |
| `src/app/tools/youtube-analytics/page.tsx` | 페이지 (noindex) |

API 키는 서버에서만 사용되며 클라이언트로 노출되지 않습니다.
모든 API 호출은 Server Action을 경유합니다 (프로젝트 규칙 준수).
