import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getAllCarsFromDb, getCarsByIdsFromDb } from "@/lib/data/cars-db";
import { createPageMetadata } from "@/lib/seo";
import { CompareClient } from "@/components/CompareClient";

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
    pathWithoutLocale: "/compare",
    title: dict.meta.compareTitle,
    description: dict.compare.subtitle,
  });
}

export default async function ComparePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const sp = await searchParams;
  const idsParam = typeof sp.ids === "string" ? sp.ids.split(",").filter(Boolean) : [];
  const ssrCars = idsParam.length > 0 ? await getCarsByIdsFromDb(idsParam) : [];

  const dict = getDictionary(locale);
  const allCars = await getAllCarsFromDb();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-fjord/10 px-3 py-1 text-xs font-semibold text-fjord">
          {dict.compare.eyebrow}
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          {dict.compare.title}
        </h1>
        <p className="text-sm sm:text-base text-muted max-w-2xl">
          {dict.compare.subtitle}
        </p>
      </div>

      <CompareClient
        locale={locale}
        dict={dict}
        allCars={allCars}
        ssrCars={ssrCars}
      />
    </div>
  );
}
