import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { parseSearchParamsToFilters } from "@/lib/data/cars";
import { queryCarsFromDb } from "@/lib/data/cars-db";
import {
  buildBreadcrumbJsonLd,
  buildItemListJsonLd,
  createPageMetadata,
} from "@/lib/seo";
import { CarsExplorer } from "@/components/CarsExplorer";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { locale } = await params;
  const sp = await searchParams;
  const safeLocale: Locale = hasLocale(locale) ? locale : "fi";
  const dict = getDictionary(safeLocale);
  const filters = parseSearchParamsToFilters(sp);

  const titleParts: string[] = [];
  if (filters.make) titleParts.push(filters.make);
  if (filters.model) titleParts.push(filters.model);
  if (filters.fuel) titleParts.push(dict.enums.fuel[filters.fuel]);
  if (filters.region) titleParts.push(filters.region);

  const dynamicTitle =
    titleParts.length > 0
      ? `${titleParts.join(" · ")} — ${dict.meta.carsTitle}`
      : dict.meta.carsTitle;

  return createPageMetadata({
    locale: safeLocale,
    pathWithoutLocale: "/cars",
    title: dynamicTitle,
    description: dict.meta.carsDescription,
  });
}

export default async function CarsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const sp = await searchParams;
  const dict = getDictionary(locale);
  const filters = parseSearchParamsToFilters(sp);
  const cars = await queryCarsFromDb(filters);

  const titleParts: string[] = [];
  if (filters.make) titleParts.push(filters.make);
  if (filters.model) titleParts.push(filters.model);
  if (filters.fuel) titleParts.push(dict.enums.fuel[filters.fuel]);
  if (filters.region) titleParts.push(filters.region);

  const heading =
    titleParts.length > 0
      ? `${titleParts.join(" · ")} — ${dict.nav.buyCars}`
      : dict.meta.carsTitle;

  const itemListLd = buildItemListJsonLd(cars, locale);
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Autotori.fi", url: `/${locale}` },
    { name: dict.nav.buyCars, url: `/${locale}/cars` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          {heading}
        </h1>
        <p className="text-sm text-muted">{dict.meta.carsDescription}</p>
      </div>

      <CarsExplorer
        locale={locale}
        dict={dict}
        initialCars={cars}
        initialFilters={filters}
      />
    </div>
  );
}
