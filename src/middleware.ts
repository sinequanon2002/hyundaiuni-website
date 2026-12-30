import { createMiddlewareClient } from "@/lib/supabase/middleware";
import { applyRobotsHeader } from "@/lib/robots-header";
import { type NextRequest, NextResponse } from "next/server";

/** 관리자 백오피스: /admin/* 전체 보호 */
const ADMIN_PATHS = ["/admin"];
const CUSTOMER_PATHS = ["/my"];

function isAdminPath(pathname: string): boolean {
  return ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

function isCustomerPath(pathname: string): boolean {
  return CUSTOMER_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

function withRobots(response: NextResponse): NextResponse {
  applyRobotsHeader(response.headers);
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 이미지 최적화 응답은 next.config headers가 Cloudflare에서 빠질 수 있어 여기서 직접 붙인다.
  if (pathname.startsWith("/_next/image")) {
    return withRobots(NextResponse.next());
  }

  const { supabase, supabaseResponse } = createMiddlewareClient(request);

  // 세션 갱신 (SSR 쿠키 동기화 — 반드시 호출해야 함)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 관리자 라우트: 미인증 시 로그인으로 리다이렉트
  if (isAdminPath(pathname) && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return withRobots(NextResponse.redirect(loginUrl));
  }

  // 고객 마이페이지 라우트: 미인증 시 로그인으로 리다이렉트
  if (isCustomerPath(pathname) && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return withRobots(NextResponse.redirect(loginUrl));
  }

  // 로그인/회원가입 페이지: 이미 로그인된 경우 리다이렉트
  if ((pathname === "/login" || pathname === "/register") && user) {
    const next = request.nextUrl.searchParams.get("next") ?? "/my";
    const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/my";
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = safeNext;
    redirectUrl.search = "";
    return withRobots(NextResponse.redirect(redirectUrl));
  }

  return withRobots(supabaseResponse);
}

export const config = {
  matcher: [
    /*
     * 다음 경로를 제외한 모든 요청에 미들웨어 적용
     * - _next/static (정적 파일)
     * - favicon.ico, 이미지 파일
     * _next/image 는 포함해 X-Robots-Tag 를 붙인다.
     */
    "/((?!_next/static|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    "/_next/image",
  ],
};
