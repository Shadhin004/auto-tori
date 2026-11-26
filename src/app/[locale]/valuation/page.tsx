import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/seo";
import { ValuationCalculator } from "@/components/ValuationCalculator";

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
    pathWithoutLocale: "/valuation",
    title: dict.meta.valuationTitle,
    description: dict.meta.valuationDescription,
  });
}

export default async function ValuationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-fjord/10 px-3 py-1 text-xs font-semibold text-fjord">
          {dict.valuation.eyebrow}
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          {dict.valuation.title}
        </h1>
        <p className="text-sm sm:text-base text-muted max-w-2xl">
          {dict.valuation.subtitle}
        </p>
      </div>

      <ValuationCalculator locale={locale} dict={dict} />
    </div>
  );
}
