import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ShieldCheck,
  Snowflake,
  Zap,
  Calculator,
  ArrowRight,
  BatteryCharging,
  CarFront,
  Mountain,
  Tag,
  Truck,
} from "lucide-react";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getAllCarsFromDb } from "@/lib/data/cars-db";
import { buildWebsiteJsonLd, createPageMetadata } from "@/lib/seo";
import { HeroSearch } from "@/components/HeroSearch";
import { CarCard } from "@/components/CarCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: Locale = hasLocale(locale) ? locale : "fi";
  const dict = getDictionary(safeLocale);

  return createPageMetadata({
    locale: safeLocale,
    pathWithoutLocale: "/",
    title: dict.meta.homeTitle,
    description: dict.meta.homeDescription,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const allCars = await getAllCarsFromDb();
  const featuredCars = allCars.filter((c) => c.featured).slice(0, 6);
  const latestCars = allCars.slice(0, 3);

  const brandCounts = Object.entries(
    allCars.reduce<Record<string, number>>((acc, car) => {
      acc[car.make] = (acc[car.make] ?? 0) + 1;
      return acc;
    }, {})
  );

  const quickCategories = [
    {
      label: dict.home.categories.electric,
      href: `/${locale}/cars?fuel=electric`,
      icon: <Zap className="h-5 w-5 text-spruce" />,
      count: allCars.filter((c) => c.fuel === "electric").length,
    },
    {
      label: dict.home.categories.pluginHybrid,
      href: `/${locale}/cars?fuel=plugin_hybrid`,
      icon: <BatteryCharging className="h-5 w-5 text-fjord" />,
      count: allCars.filter((c) => c.fuel === "plugin_hybrid").length,
    },
    {
      label: dict.home.categories.awd,
      href: `/${locale}/cars?drivetrain=awd`,
      icon: <Mountain className="h-5 w-5 text-fjord" />,
      count: allCars.filter((c) => c.drivetrain === "awd").length,
    },
    {
      label: dict.home.categories.under20k,
      href: `/${locale}/cars?maxPrice=20000`,
      icon: <Tag className="h-5 w-5 text-copper" />,
      count: allCars.filter((c) => c.priceEur <= 20000).length,
    },
    {
      label: dict.home.categories.wagon,
      href: `/${locale}/cars?bodyType=wagon`,
      icon: <CarFront className="h-5 w-5 text-fjord" />,
      count: allCars.filter((c) => c.bodyType === "wagon").length,
    },
    {
      label: dict.home.categories.vans,
      href: `/${locale}/cars?vatDeductible=true`,
      icon: <Truck className="h-5 w-5 text-spruce" />,
      count: allCars.filter((c) => c.vatDeductible).length,
    },
  ];

  const jsonLd = buildWebsiteJsonLd(locale, dict.meta.homeDescription);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Editorial Nordic Hero */}
      <section className="relative border-b border-hairline bg-gradient-to-b from-[#EAF1FB] via-canvas to-canvas">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-fjord/20 bg-fjord/5 px-3 py-1 text-xs font-semibold tracking-wide text-fjord">
                <span className="h-2 w-2 rounded-full bg-spruce" />
                {dict.home.eyebrow}
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-ink leading-[1.12]">
                {dict.home.heroTitle}
              </h1>
              <p className="text-base text-muted leading-relaxed">
                {dict.home.heroSubtitle}
              </p>

              {/* Finnish trust pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-start gap-2.5 text-xs text-ink/85">
                  <ShieldCheck className="h-4 w-4 text-spruce shrink-0 mt-0.5" />
                  <span>{dict.home.trust.traficom}</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-ink/85">
                  <Snowflake className="h-4 w-4 text-fjord shrink-0 mt-0.5" />
                  <span>{dict.home.trust.winterReady}</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-ink/85">
                  <ShieldCheck className="h-4 w-4 text-fjord shrink-0 mt-0.5" />
                  <span>{dict.home.trust.verifiedDealers}</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-ink/85">
                  <Calculator className="h-4 w-4 text-copper shrink-0 mt-0.5" />
                  <span>{dict.home.trust.transparentFinance}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <HeroSearch locale={locale} dict={dict} allCars={allCars} />
            </div>
          </div>
        </div>
      </section>

      {/* Quick Finnish Category Shortcuts */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
              {dict.home.categoriesTitle}
            </h2>
            <p className="text-sm text-muted mt-1">{dict.home.categoriesSubtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickCategories.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href}
              className="group rounded-2xl border border-hairline bg-surface p-4 transition-all hover:border-fjord/40 hover:shadow-sm flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-canvas group-hover:bg-fjord/5 transition-colors">
                  {cat.icon}
                </span>
                <span className="text-xs font-bold text-muted tabular-nums">
                  {cat.count}
                </span>
              </div>
              <span className="text-sm font-semibold text-ink group-hover:text-fjord leading-snug">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured & Inspected Cars */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
              {dict.home.featuredTitle}
            </h2>
            <p className="text-sm text-muted mt-1">{dict.home.featuredSubtitle}</p>
          </div>
          <Link
            href={`/${locale}/cars`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-fjord hover:underline"
          >
            {dict.home.viewAllCars}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredCars.map((car) => (
            <CarCard key={car.id} car={car} locale={locale} dict={dict} />
          ))}
        </div>
      </section>

      {/* Popular Brands Strip */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
          <div className="mb-5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
              {dict.home.brandsTitle}
            </h2>
            <p className="text-sm text-muted mt-1">{dict.home.brandsSubtitle}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {brandCounts.map(([brand, count]) => (
              <Link
                key={brand}
                href={`/${locale}/cars?make=${encodeURIComponent(brand)}`}
                className="flex items-center justify-between rounded-xl border border-hairline bg-canvas px-4 py-3 text-sm font-semibold text-ink hover:border-fjord hover:text-fjord transition-colors"
              >
                <span>{brand}</span>
                <span className="rounded-md bg-surface px-2 py-0.5 text-xs font-bold text-muted tabular-nums">
                  {count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Arrivals */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-3 mb-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
            {dict.home.latestTitle}
          </h2>
          <Link
            href={`/${locale}/cars?sort=newest`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-fjord hover:underline"
          >
            {dict.home.viewAllCars}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestCars.map((car) => (
            <CarCard key={car.id} car={car} locale={locale} dict={dict} />
          ))}
        </div>
      </section>

      {/* Sell & Valuation Banner */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-obsidian text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-fjord/25 blur-3xl" />
          <div className="max-w-2xl space-y-3 relative">
            <span className="inline-block rounded-full border border-sky-400/25 bg-fjord/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-300">
              {dict.home.sellBannerEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {dict.home.sellBannerTitle}
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              {dict.home.sellBannerBody}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              href={`/${locale}/sell`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-copper px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              {dict.home.sellBannerPrimary}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/${locale}/valuation`}
              className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
            >
              {dict.home.sellBannerSecondary}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
