# Supabase `hyundaiuni` 스키마 이전 메모

다음 단계에서 데이터가 중앙 에이전시 Supabase 프로젝트의 `hyundaiuni` 스키마로 옮겨질 예정입니다. 이번 PR에서는 구현하지 않았습니다.

## 현재 클라이언트 생성 위치

모두 기본 스키마 `public`을 사용합니다. `db: { schema }` 옵션은 없습니다.

| 파일 | 생성 함수 | 용도 |
| --- | --- | --- |
| `src/lib/supabase/client.ts` | `createBrowserClient` | 브라우저 (`/support/inquiry` 로그인 여부 확인) |
| `src/lib/supabase/server.ts` | `createServerClient` | 서버 컴포넌트·서버 액션 |
| `src/lib/supabase/middleware.ts` | `createServerClient` | 세션 갱신 |
| `src/lib/supabase/admin.ts` | `createClient` + service role | RLS 우회 관리 작업 |
| `src/lib/supabase.ts` | `createClient` | 레거시 모듈. 현재 `src`에서 import 없음 |
| `scripts/create-admin.mjs` | `createClient` + service role | 초기 관리자 생성 |

## 코드에서 바꿔야 할 것

1. 위 클라이언트 전부에 `db: { schema: "hyundaiuni" }`를 넣습니다. `@supabase/ssr`의 `createBrowserClient` / `createServerClient`도 같은 옵션을 받습니다.
2. 타입이 있으면 `createClient<Database, "hyundaiuni">`처럼 두 번째 제네릭이 필요합니다. 현재 저장소에는 `src/lib/supabase/types.ts`가 없습니다.
3. `.from("테이블")` 호출은 스키마 옵션만 맞으면 테이블 이름을 유지할 수 있습니다. 사용 테이블: `profiles`, `inquiries`, `inquiry_activities`, `quotations`, `customers`, `dispatches`, `invoices`, `notices`, `site_settings`, `portfolio_items`, `brochure_requests`, `checklist_leads`.
4. RPC는 스키마 안의 함수로 옮겨야 합니다. 현재 호출: `generate_dispatch_number`, `generate_quote_number`, `increment_notice_views`. DB 트리거 함수(`handle_new_user`, `generate_invoice_number`, `auto_create_invoice_on_dispatch_complete` 등)도 `hyundaiuni`로 옮기고 `search_path`를 맞춰야 합니다. `handle_new_user`는 지금 `public.profiles`와 `SET search_path = public`을 사용합니다.
5. Auth는 프로젝트 단위입니다. `auth.getUser()`, `signInWithPassword`, `auth.admin.createUser`는 스키마와 무관합니다. 다만 `auth.users` 트리거가 `hyundaiuni.profiles`를 보도록 바꿔야 합니다.
6. Storage 버킷은 스키마가 아니라 프로젝트 단위입니다. 코드 버킷: `content-images`, `inquiry-attachments`, `quotes`. 중앙 프로젝트에서 버킷 이름·공개 URL·`next.config.mjs`의 `remotePatterns` hostname을 맞춰야 합니다. 버킷 이름을 바꾸지 않으면 `storage.from(...)` 호출은 그대로 둘 수 있습니다.
7. 중앙 프로젝트 API 설정에서 `hyundaiuni` 스키마를 Exposed schemas에 넣고, `anon` / `authenticated` / `service_role`에 USAGE 및 테이블·시퀀스·루틴 권한을 부여해야 합니다.
8. 환경 변수 이름(`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)은 유지하고 값만 중앙 프로젝트로 바꿉니다.
9. 기존 `supabase/migrations/*.sql`은 수정 금지 규칙이 있으므로, 스키마 이전은 새 마이그레이션으로 작성해야 합니다.

---

## 중앙 에이전시 DB 이전 현황 (Phase 1, 2026-12-30)

- **중앙 Supabase 프로젝트**: `pglixwciwmixsdqoxxrx` (`https://pglixwciwmixsdqoxxrx.supabase.co`)
- **전용 스키마**: `hyundaiuni` (`supabase/migrations/20261230180000_hyundaiuni_schema.sql`)
- **일감 허브 등록**: `ilgam.projects`에 `slug='hyundaiuni'`, `db_schema='hyundaiuni'`, `domain='hyundaiuni.kr'`로 등록
- **클라이언트 설정**: `src/lib/supabase/{client,server,middleware,admin}.ts` 및 `scripts/create-admin.mjs`에 `db: { schema: "hyundaiuni" }` 적용
- **Auth 트리거 격리**:
  - `hyundaiuni.handle_new_user()` (`on_auth_user_created_hyundaiuni`): `raw_app_meta_data->>'project' = 'hyundaiuni'` 또는 `raw_user_meta_data->>'app_project' = 'hyundaiuni'`인 가입만 `hyundaiuni.profiles`에 적재
  - `public.handle_new_user()` (`on_auth_user_created`): 위 조건이면 조기 반환해 waste-biz `public.profiles`에 hyundaiuni 가입자가 들어가지 않도록 격리
  - 코드 측 `signUp` / `admin.createUser` 호출에 `project: "hyundaiuni"` / `app_project: "hyundaiuni"` 메타데이터 추가
- **Storage 버킷 (충돌 방지 접두어)**:
  - `content-images` → `hyundaiuni-content-images`
  - `inquiry-attachments` → `hyundaiuni-inquiry-attachments`
  - `quotes` → `hyundaiuni-quotes`
  - `next.config.mjs`의 `images.remotePatterns` hostname을 `pglixwciwmixsdqoxxrx.supabase.co`로 변경
- **컷오버 시 잔여 작업**:
  - `auth.users` 이메일 충돌(`zeal4one@gmail.com`) 해소 후 `admin@hyundaiuni.kr` 등 계정 및 `hyundaiuni.profiles` / `author_id` / `actor_id` 복원
  - `hyundaiuni.kr`(Vercel) 운영 트래픽이 구 DB(`lborhajspajikknfyyfi`)에 기록한 신규 데이터·스토리지 델타 동기화 후 환경 변수 전환
