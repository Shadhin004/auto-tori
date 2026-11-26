"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Heart,
  GitCompareArrows,
  MapPin,
  Gauge,
  Calendar,
  Zap,
  ShieldCheck,
  Snowflake,
} from "lucide-react";
import type { CarListing } from "@/lib/data/types";
import type { Locale } from "@/lib/i18n/config";
import { formatEur, formatNumber, type Dictionary } from "@/lib/i18n";
import { useClientStore } from "./ClientStoreProvider";

interface CarCardProps {
  car: CarListing;
  locale: Locale;
  dict: Dictionary;
  layout?: "grid" | "list";
}

export function CarCard({ car, locale, dict, layout = "grid" }: CarCardProps) {
  const { isFavorite, toggleFavorite, isCompared, toggleCompare, hydrated } =
    useClientStore();

  const fav = hydrated && isFavorite(car.id);
  const compared = hydrated && isCompared(car.id);

  const badgeStyle =
    car.badge === "verified"
      ? "bg-spruce/90 text-white"
      : car.badge === "price_drop"
      ? "bg-copper/95 text-white"
      : car.badge === "nordic_pack"
      ? "bg-fjord/90 text-white"
      : "bg-ink/85 text-white";

  const isList = layout === "list";

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border border-hairline bg-surface transition-all duration-200 hover:border-fjord/35 hover:shadow-md ${
        isList ? "flex flex-col sm:flex-row" : "flex flex-col"
      }`}
    >
      {/* Image stage */}
      <div
        className={`relative overflow-hidden bg-subtle ${
          isList ? "sm:w-72 md:w-80 shrink-0 aspect-[16/10] sm:aspect-auto" : "aspect-[16/10] w-full"
        }`}
      >
        <Link href={`/${locale}/cars/${car.slug}`} className="relative block h-full w-full">
          <Image
            src={car.images[0] || "/cars/suv-harbor.jpg"}
            alt={`${car.make} ${car.model} ${car.trim} ${car.year}`}
            fill
            sizes={isList ? "(max-width: 640px) 100vw, 320px" : "(max-width: 768px) 100vw, 33vw"}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top-left badge */}
        {car.badge && (
          <span
            className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide backdrop-blur-xs ${badgeStyle}`}
          >
            {car.badge === "verified" && <ShieldCheck className="h-3 w-3" />}
            {car.badge === "nordic_pack" && <Snowflake className="h-3 w-3" />}
            {dict.enums.badges[car.badge]}
          </span>
        )}

        {/* Top-right favorite button */}
        <button
          type="button"
          onClick={() => toggleFavorite(car.id)}
          aria-label={fav ? dict.card.favoriteRemove : dict.card.favoriteAdd}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
            fav
              ? "border-copper bg-copper text-white"
              : "border-white/40 bg-black/35 text-white hover:bg-black/55"
          }`}
        >
          <Heart className={`h-4 w-4 ${fav ? "fill-current" : ""}`} />
        </button>

        {/* Bottom-left WLTP electric / plate tag */}
        <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5">
          <span className="fin-plate shadow-xs">
            <span className="fin-plate-band">FIN</span>
            <span className="fin-plate-code">{car.plate}</span>
          </span>
          {car.wltpRangeKm && car.fuel === "electric" && (
            <span className="inline-flex items-center gap-1 rounded-md bg-black/65 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-xs tabular-nums">
              <Zap className="h-3 w-3 text-emerald-300" />
              {car.wltpRangeKm} km WLTP
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link
                href={`/${locale}/cars/${car.slug}`}
                className="block text-base sm:text-[17px] font-bold tracking-tight text-ink group-hover:text-fjord transition-colors truncate"
              >
                {car.make} {car.model}
              </Link>
              <p className="text-xs sm:text-sm text-muted truncate mt-0.5">
                {car.trim}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-lg sm:text-xl font-bold tracking-tight text-ink tabular-nums">
                {formatEur(car.priceEur, locale)}
              </div>
              <div className="text-[11px] font-medium text-muted tabular-nums">
                {dict.card.fromMonthly} {formatEur(car.monthlyFromEur, locale)}{" "}
                {dict.card.perMonth}
              </div>
            </div>
          </div>

          {/* Core specs strip */}
          <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-hairline pt-3 text-xs text-ink/80">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-muted" />
              {car.year}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Gauge className="h-3.5 w-3.5 text-muted" />
              {formatNumber(car.mileageKm, locale)} {dict.card.km}
            </span>
            <span className="truncate font-medium text-fjord">
              {dict.enums.fuel[car.fuel]}
            </span>
            <span className="truncate text-muted">
              {dict.enums.transmission[car.transmission]} · {dict.enums.drivetrain[car.drivetrain]}
            </span>
          </div>

          {/* Finnish value badges */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {car.twoSetsOfTires && (
              <span className="rounded-md bg-subtle px-2 py-0.5 text-[11px] font-medium text-ink/80">
                {dict.card.twoTiresBadge}
              </span>
            )}
            {car.vatDeductible && (
              <span className="rounded-md bg-spruce/10 px-2 py-0.5 text-[11px] font-medium text-spruce">
                {dict.card.vatBadge}
              </span>
            )}
          </div>
        </div>

        {/* Footer: location, seller, compare toggle */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-hairline pt-3">
          <div className="flex items-center gap-1.5 text-xs text-muted min-w-0">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-muted" />
            <span className="truncate">
              {car.locationCity} · {car.sellerName}
            </span>
          </div>

          <button
            type="button"
            onClick={() => toggleCompare(car.id)}
            className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
              compared
                ? "border-fjord bg-fjord text-white"
                : "border-hairline bg-canvas text-muted hover:border-fjord/50 hover:text-ink"
            }`}
          >
            <GitCompareArrows className="h-3 w-3" />
            {compared ? dict.card.compareAdded : dict.card.compareAdd}
          </button>
        </div>
      </div>
    </article>
  );
}
