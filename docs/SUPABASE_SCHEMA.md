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
