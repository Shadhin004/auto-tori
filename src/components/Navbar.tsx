"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Heart,
  GitCompareArrows,
  Plus,
  Menu,
  X,
  Zap,
  Globe,
} from "lucide-react";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n";
import { useClientStore } from "./ClientStoreProvider";

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
}

function persistLocaleCookie(targetLocale: Locale) {
  if (typeof document !== "undefined") {
    document.cookie = `NEXT_LOCALE=${targetLocale};path=/;max-age=31536000;SameSite=Lax`;
  }
}

export function Navbar({ locale, dict }: NavbarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { favorites, compareIds, hydrated } = useClientStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    persistLocaleCookie(locale);
  }, [locale]);

  const switchLocaleHref = (targetLocale: Locale) => {
    const segments = pathname.split("/");
    if (segments.length > 1 && LOCALES.includes(segments[1] as Locale)) {
      segments[1] = targetLocale;
    } else {
      segments.splice(1, 0, targetLocale);
    }
    const basePath = segments.join("/") || `/${targetLocale}`;
    const qs = searchParams.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const handleLocaleCookie = (targetLocale: Locale) => {
    persistLocaleCookie(targetLocale);
  };

  const navLinks = [
    { href: `/${locale}/cars`, label: dict.nav.buyCars },
    {
      href: `/${locale}/cars?fuel=electric`,
      label: dict.nav.electricCars,
      icon: <Zap className="w-3.5 h-3.5 text-spruce" />,
    },
    { href: `/${locale}/valuation`, label: dict.nav.valuation },
    { href: `/${locale}/dealers`, label: dict.nav.dealers },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-surface/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Finnish-native architectural brand mark */}
          <div className="flex items-center gap-8">
            <Link
              href={`/${locale}`}
              className="flex items-center gap-2.5 group"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-fjord text-white shadow-xs transition-transform group-hover:scale-[1.03]">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M4 15.5L7.2 8.5C7.6 7.6 8.5 7 9.5 7H14.5C15.5 7 16.4 7.6 16.8 8.5L20 15.5" />
                  <path d="M3 15.5H21V18C21 18.6 20.6 19 20 19H18.5C17.9 19 17.5 18.6 17.5 18V17H6.5V18C6.5 18.6 6.1 19 5.5 19H4C3.4 19 3 18.6 3 18V15.5Z" />
                  <circle cx="7" cy="14" r="0.8" fill="currentColor" />
                  <circle cx="17" cy="14" r="0.8" fill="currentColor" />
                </svg>
              </span>
              <div className="flex flex-col leading-none">
                <span className="text-[17px] font-bold tracking-tight text-ink">
                  Autotori<span className="text-fjord">.fi</span>
                </span>
                <span className="hidden sm:block text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                  Finland
                </span>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href === `/${locale}/cars` &&
                    pathname === `/${locale}/cars` &&
                    !searchParams.get("fuel"));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-subtle text-fjord"
                        : "text-ink/80 hover:bg-subtle hover:text-ink"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right tools: Locale switcher, Compare, Favorites, Sell CTA */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Trilingual FI | SV | EN Switcher */}
            <div
              className="hidden sm:flex items-center rounded-lg border border-hairline bg-canvas p-0.5"
              aria-label={dict.nav.language}
            >
              <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-muted" />
              {LOCALES.map((loc) => {
                const isCurrent = loc === locale;
                return (
                  <Link
                    key={loc}
                    href={switchLocaleHref(loc)}
                    onClick={() => handleLocaleCookie(loc)}
                    className={`rounded-md px-2 py-1 text-xs font-semibold tracking-wide transition-colors ${
                      isCurrent
                        ? "bg-surface text-fjord shadow-2xs"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {LOCALE_META[loc].code}
                  </Link>
                );
              })}
            </div>

            <Link
              href={`/${locale}/compare`}
              className="relative inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-2.5 py-2 text-xs sm:text-sm font-medium text-ink hover:bg-subtle transition-colors"
              title={dict.nav.compare}
            >
              <GitCompareArrows className="h-4 w-4 text-fjord" />
              <span className="hidden md:inline">{dict.nav.compare}</span>
              {hydrated && compareIds.length > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-fjord px-1 text-[10px] font-bold text-white tabular-nums">
                  {compareIds.length}
                </span>
              )}
            </Link>

            <Link
              href={`/${locale}/favorites`}
              className="relative inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-2.5 py-2 text-xs sm:text-sm font-medium text-ink hover:bg-subtle transition-colors"
              title={dict.nav.favorites}
            >
              <Heart className="h-4 w-4 text-copper" />
              <span className="hidden md:inline">{dict.nav.favorites}</span>
              {hydrated && favorites.length > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-copper px-1 text-[10px] font-bold text-white tabular-nums">
                  {favorites.length}
                </span>
              )}
            </Link>

            <Link
              href={`/${locale}/sell`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-fjord px-3.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-fjord-dark transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">{dict.nav.postListing}</span>
              <span className="sm:hidden">{dict.nav.sellCar}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center rounded-lg border border-hairline p-2 text-ink hover:bg-subtle"
              aria-label={dict.nav.menu}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-hairline bg-surface px-4 py-4 space-y-3">
          <div className="grid grid-cols-1 gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-subtle"
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-hairline pt-3">
            <span className="text-xs font-medium text-muted">{dict.nav.language}</span>
            <div className="flex items-center gap-1">
              {LOCALES.map((loc) => (
                <Link
                  key={loc}
                  href={switchLocaleHref(loc)}
                  onClick={() => {
                    handleLocaleCookie(loc);
                    setMobileOpen(false);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    loc === locale
                      ? "bg-fjord text-white"
                      : "bg-subtle text-ink"
                  }`}
                >
                  {LOCALE_META[loc].label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
