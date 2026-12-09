import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const SESSION_COOKIES = [
  "__Secure-better-auth.session_token",
  "better-auth.session_token",
];

function hasSessionCookie(request: NextRequest) {
  return SESSION_COOKIES.some((name) => request.cookies.get(name)?.value);
}

function clearSessionCookies(response: NextResponse) {
  for (const name of SESSION_COOKIES) {
    response.cookies.set(name, "", { path: "/", maxAge: 0 });
  }
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  const onAuthPage =
    pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up");
  const onDashboard = pathname.startsWith("/dashboard");

  if (!onAuthPage && !onDashboard) {
    return NextResponse.next();
  }

  if (!hasSessionCookie(request)) {
    if (onDashboard) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
    return NextResponse.next();
  }

  let session = null;
  try {
    session = await auth.api.getSession({
      headers: request.headers,
    });
  } catch {
    session = null;
  }

  if (onAuthPage) {
    if (session) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return clearSessionCookies(NextResponse.next());
  }

  if (!session) {
    return clearSessionCookies(
      NextResponse.redirect(new URL("/sign-in", request.url))
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
