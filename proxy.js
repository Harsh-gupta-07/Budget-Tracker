import { NextResponse } from "next/server";

// Cheap first gate: send visitors without a session cookie straight to login
// instead of rendering the app shell first. The API still verifies the session.
export function proxy(request) {
  if (!request.cookies.has("bt_session")) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/onboarding"],
};
