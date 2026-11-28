import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getAllCarsFromDb } from "@/lib/data/cars-db";
import { createPageMetadata } from "@/lib/seo";
import { FavoritesClient } from "@/components/FavoritesClient";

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
    pathWithoutLocale: "/favorites",
    title: dict.meta.favoritesTitle,
    description: dict.meta.carsDescription,
  });
}

export default async function FavoritesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const allCars = await getAllCarsFromDb();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-copper/10 px-3 py-1 text-xs font-semibold text-copper">
          {dict.favorites.eyebrow}
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          {dict.favorites.title}
        </h1>
      </div>

      <FavoritesClient locale={locale} dict={dict} allCars={allCars} />
    </div>
  );
}
