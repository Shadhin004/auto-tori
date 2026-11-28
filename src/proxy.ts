import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LOCALES = ["fi", "sv", "en"] as const;
const DEFAULT_LOCALE = "fi";

function negotiateLocale(request: NextRequest): string {
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
  if (cookieLocale && (LOCALES as readonly string[]).includes(cookieLocale)) {
    return cookieLocale;
  }

  const acceptLang = request.headers.get("accept-language")?.toLowerCase() ?? "";
  if (acceptLang.includes("sv")) return "sv";
  if (acceptLang.includes("en") && !acceptLang.startsWith("fi")) return "en";
  return DEFAULT_LOCALE;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/cars/") ||
    pathname.startsWith("/brand/") ||
    pathname === "/icon" ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    /\.(png|jpg|jpeg|webp|svg|ico|xml|txt|json)$/i.test(pathname)
  ) {
    return NextResponse.next();
  }

  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );

  if (hasLocale) {
    return NextResponse.next();
  }

  const targetLocale = negotiateLocale(request);
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname =
    pathname === "/" ? `/${targetLocale}` : `/${targetLocale}${pathname}`;

  return NextResponse.redirect(redirectUrl);
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
