import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Building2,
  MapPin,
  Phone,
  Clock,
  ShieldCheck,
  Star,
  ArrowRight,
} from "lucide-react";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getDealersFromDb } from "@/lib/data/cars-db";
import { createPageMetadata } from "@/lib/seo";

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
    pathWithoutLocale: "/dealers",
    title: dict.meta.dealersTitle,
    description: dict.meta.dealersDescription,
  });
}

export default async function DealersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const dealers = await getDealersFromDb();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-spruce/10 px-3 py-1 text-xs font-semibold text-spruce">
          {dict.dealers.eyebrow}
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          {dict.dealers.title}
        </h1>
        <p className="text-sm sm:text-base text-muted max-w-2xl">
          {dict.dealers.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {dealers.map((dealer) => {
          const count = dealer.activeListings;
          return (
            <article
              key={dealer.id}
              className="rounded-2xl border border-hairline bg-surface p-6 flex flex-col justify-between gap-5 hover:border-fjord/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-fjord/10 text-fjord">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div className="flex items-center gap-1 rounded-lg bg-canvas px-2.5 py-1 text-xs font-bold text-ink tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {dealer.rating.toFixed(1)}
                    <span className="font-normal text-muted">
                      ({dealer.reviewCount})
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-spruce">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Y-tunnus {dealer.yId}
                  </div>
                  <h2 className="text-lg font-bold text-ink mt-1">
                    {dealer.name}
                  </h2>
                  <p className="text-xs text-muted mt-1">
                    {dealer.specialty[locale]}
                  </p>
                </div>

                <div className="space-y-1.5 text-xs text-ink/80 border-t border-hairline pt-3">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-muted shrink-0" />
                    {dealer.address} ({dealer.region})
                  </p>
                  <p className="flex items-center gap-2 tabular-nums">
                    <Phone className="h-3.5 w-3.5 text-muted shrink-0" />
                    {dealer.phone}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-muted shrink-0" />
                    {dealer.hours}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-hairline pt-4">
                <span className="text-xs font-semibold text-muted tabular-nums">
                  {count} {dict.dealers.activeCars}
                </span>
                <Link
                  href={`/${locale}/cars?region=${encodeURIComponent(
                    dealer.region
                  )}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-fjord hover:underline"
                >
                  {dict.dealers.browseInventory}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
