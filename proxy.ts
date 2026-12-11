import { NextResponse, type NextRequest } from "next/server";

const protectedRoots = [
  "/home", "/expenses", "/add", "/budget", "/transactions", "/accounts", "/reports",
  "/bills", "/targets", "/recap", "/shared", "/premium", "/settings", "/help", "/assistant",
];

export function proxy(request: NextRequest) {
  if (process.env.NEXT_PUBLIC_REPOSITORY_MODE !== "api") return NextResponse.next();
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/shared/view/")) return NextResponse.next();
  const isProtected = protectedRoots.some((root) => pathname === root || pathname.startsWith(`${root}/`));
  if (!isProtected) return NextResponse.next();
  const hasSessionCookie = request.cookies.getAll().some(({ name }) => name.endsWith("session_token"));
  if (hasSessionCookie) return NextResponse.next();
  const signIn = new URL("/masuk", request.url);
  signIn.searchParams.set("next", pathname);
  return NextResponse.redirect(signIn);
}

export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icons/|.*\\..*).*)"] };
