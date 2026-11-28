"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Heart,
  GitCompareArrows,
  Plus,
  Menu,
  X,
  Zap,
  Globe,
  UserCircle2,
  Building2,
  Bell,
} from "lucide-react";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n";
import type { SafeUser } from "@/lib/auth";
import { useClientStore } from "./ClientStoreProvider";
import { useToast } from "./ToastProvider";

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
  currentUser?: SafeUser | null;
  unreadInquiriesCount?: number;
}

function persistLocaleCookie(targetLocale: Locale) {
  if (typeof document !== "undefined") {
    document.cookie = `NEXT_LOCALE=${targetLocale};path=/;max-age=31536000;SameSite=Lax`;
  }
}

export function Navbar({
  locale,
  dict,
  currentUser,
  unreadInquiriesCount = 0,
}: NavbarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { favorites, compareIds, hydrated } = useClientStore();
  const toast = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [polledUnread, setPolledUnread] = useState<{
    base: number;
    count: number;
  } | null>(null);
  const prevUnreadRef = useRef(unreadInquiriesCount);

  const unreadCount =
    polledUnread && polledUnread.base === unreadInquiriesCount
      ? polledUnread.count
      : unreadInquiriesCount;

  useEffect(() => {
    prevUnreadRef.current = unreadInquiriesCount;
  }, [unreadInquiriesCount]);

  useEffect(() => {
    persistLocaleCookie(locale);
  }, [locale]);

  useEffect(() => {
    if (!currentUser) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/dashboard", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const nextUnread = Number(data?.stats?.unreadInquiriesCount ?? 0);
        if (nextUnread > prevUnreadRef.current) {
          const msg =
            nextUnread === 1
              ? dict.dashboard.unreadSingle
              : dict.dashboard.unreadPlural.replace(
                  "{count}",
                  String(nextUnread)
                );
          toast.success(msg);
        }
        prevUnreadRef.current = nextUnread;
        setPolledUnread({ base: unreadInquiriesCount, count: nextUnread });
      } catch {
        // Ignore transient network errors during polling
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [currentUser, dict, toast, unreadInquiriesCount]);

  const unreadLabel =
    unreadCount === 1
      ? dict.dashboard.unreadSingle
      : dict.dashboard.unreadPlural.replace("{count}", String(unreadCount));

  const accountHref = currentUser
    ? unreadCount > 0
      ? `/${locale}/dashboard?tab=inquiries`
      : `/${locale}/dashboard`
    : `/${locale}/login`;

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
      icon: <Zap className="w-3.5 h-3.5 text-sky-400" />,
    },
    { href: `/${locale}/valuation`, label: dict.nav.valuation },
    { href: `/${locale}/dealers`, label: dict.nav.dealers },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-obsidian text-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 items-center justify-between gap-4">
          {/* Clean Brand Logo + Primary Navigation */}
          <div className="flex items-center gap-7 min-w-0">
            <Link
              href={`/${locale}`}
              className="flex items-center shrink-0"
              aria-label="Autotori"
            >
              <Image
                src="/brand/autotori-logo.jpg"
                alt="Autotori"
                width={195}
                height={66}
                priority
                className="h-10 sm:h-12 w-auto object-contain"
              />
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
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                      active
                        ? "bg-white/12 text-white"
                        : "text-slate-300 hover:bg-white/8 hover:text-white"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Desktop Right Controls (clean & uncluttered) */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <div
              className="flex items-center rounded-lg border border-white/15 bg-white/5 p-0.5"
              aria-label={dict.nav.language}
            >
              <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-slate-400" />
              {LOCALES.map((loc) => {
                const isCurrent = loc === locale;
                return (
                  <Link
                    key={loc}
                    href={switchLocaleHref(loc)}
                    onClick={() => handleLocaleCookie(loc)}
                    className={`rounded-md px-2 py-1 text-xs font-semibold tracking-wide transition-colors ${
                      isCurrent
                        ? "bg-fjord text-white shadow-2xs"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {LOCALE_META[loc].code}
                  </Link>
                );
              })}
            </div>

            <Link
              href={`/${locale}/favorites`}
              className="relative inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 text-slate-100 hover:bg-white/12 transition-colors"
              title={dict.nav.favorites}
              aria-label={dict.nav.favorites}
            >
              <Heart className="h-4 w-4 text-rose-400" />
              {hydrated && favorites.length > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-copper px-1 text-[10px] font-bold text-white tabular-nums">
                  {favorites.length}
                </span>
              )}
            </Link>

            <Link
              href={accountHref}
              className="relative inline-flex h-9 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 text-sm font-semibold text-white hover:border-sky-400/60 hover:bg-white/12 transition-colors whitespace-nowrap"
            >
              {currentUser?.role === "COMPANY" ? (
                <Building2 className="h-4 w-4 text-sky-400 shrink-0" />
              ) : (
                <UserCircle2 className="h-4 w-4 text-sky-300 shrink-0" />
              )}
              <span className="max-w-[130px] truncate">
                {currentUser
                  ? currentUser.role === "COMPANY" && currentUser.companyName
                    ? currentUser.companyName
                    : currentUser.name
                  : dict.nav.login}
              </span>
              {currentUser && unreadCount > 0 && (
                <span
                  className="inline-flex items-center gap-1 rounded-full bg-copper px-2 py-0.5 text-[11px] font-bold text-white tabular-nums"
                  title={unreadLabel}
                >
                  <Bell className="h-3 w-3" />
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              href={`/${locale}/sell`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-fjord px-3.5 text-sm font-semibold text-white shadow-xs hover:bg-fjord-dark transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>{dict.nav.postListing}</span>
            </Link>
          </div>

          {/* Mobile Right Controls (strictly 2 clean buttons, never wraps) */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <Link
              href={accountHref}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/12 transition-colors"
              aria-label={currentUser ? dict.nav.dashboard : dict.nav.login}
            >
              {currentUser?.role === "COMPANY" ? (
                <Building2 className="h-5 w-5 text-sky-400" />
              ) : (
                <UserCircle2 className="h-5 w-5 text-sky-300" />
              )}
              {currentUser && unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-copper px-1 text-[10px] font-bold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/12 transition-colors"
              aria-label={dict.nav.menu}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-obsidian px-4 py-4 space-y-4">
          <Link
            href={`/${locale}/sell`}
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-fjord px-4 py-3 text-sm font-semibold text-white hover:bg-fjord-dark transition-colors"
          >
            <Plus className="h-4 w-4" />
            {dict.nav.postListing}
          </Link>

          <div className="grid grid-cols-1 gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white"
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
            <Link
              href={`/${locale}/favorites`}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-100"
            >
              <span className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-rose-400" />
                {dict.nav.favorites}
              </span>
              {hydrated && favorites.length > 0 && (
                <span className="rounded-full bg-copper px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                  {favorites.length}
                </span>
              )}
            </Link>

            <Link
              href={`/${locale}/compare`}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-100"
            >
              <span className="flex items-center gap-2">
                <GitCompareArrows className="h-4 w-4 text-sky-400" />
                {dict.nav.compare}
              </span>
              {hydrated && compareIds.length > 0 && (
                <span className="rounded-full bg-fjord px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                  {compareIds.length}
                </span>
              )}
            </Link>
          </div>

          <Link
            href={accountHref}
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-semibold text-sky-300"
          >
            <span className="flex items-center gap-2">
              <UserCircle2 className="h-4 w-4" />
              {currentUser ? dict.nav.dashboard : dict.nav.login}
            </span>
            {currentUser && unreadCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-copper px-2 py-0.5 text-xs font-bold text-white">
                <Bell className="h-3 w-3" />
                {unreadLabel}
              </span>
            )}
          </Link>

          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <span className="text-xs font-medium text-slate-400">{dict.nav.language}</span>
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
                      : "bg-white/10 text-slate-200"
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
