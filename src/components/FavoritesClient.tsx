"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Bell, Heart, Trash2, ArrowRight } from "lucide-react";
import type { CarListing } from "@/lib/data/types";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n";
import { useClientStore } from "./ClientStoreProvider";
import { CarCard } from "./CarCard";

export function FavoritesClient({
  locale,
  dict,
  allCars,
}: {
  locale: Locale;
  dict: Dictionary;
  allCars: CarListing[];
}) {
  const { favorites, savedSearches, removeSavedSearch, hydrated } =
    useClientStore();
  const [tab, setTab] = useState<"cars" | "searches">("cars");

  const favoriteCars = useMemo(() => {
    const set = new Set(favorites);
    return allCars.filter((c) => set.has(c.id));
  }, [allCars, favorites]);

  if (!hydrated) {
    return (
      <div className="rounded-2xl border border-hairline bg-surface p-10 text-center text-sm text-muted">
        ...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-xl border border-hairline bg-surface p-1">
        <button
          type="button"
          onClick={() => setTab("cars")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "cars"
              ? "bg-fjord text-white"
              : "text-muted hover:text-ink"
          }`}
        >
          <Heart className="h-4 w-4" />
          {dict.favorites.savedCarsTab} ({favoriteCars.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("searches")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "searches"
              ? "bg-fjord text-white"
              : "text-muted hover:text-ink"
          }`}
        >
          <Bell className="h-4 w-4" />
          {dict.favorites.savedSearchesTab} ({savedSearches.length})
        </button>
      </div>

      {tab === "cars" ? (
        favoriteCars.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-surface p-12 text-center space-y-4">
            <p className="text-sm text-muted max-w-md mx-auto">
              {dict.favorites.emptyCars}
            </p>
            <Link
              href={`/${locale}/cars`}
              className="inline-flex items-center gap-2 rounded-xl bg-fjord px-5 py-2.5 text-sm font-semibold text-white"
            >
              {dict.favorites.browseBtn}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoriteCars.map((car) => (
              <CarCard key={car.id} car={car} locale={locale} dict={dict} />
            ))}
          </div>
        )
      ) : savedSearches.length === 0 ? (
        <div className="rounded-2xl border border-hairline bg-surface p-12 text-center space-y-4">
          <p className="text-sm text-muted max-w-md mx-auto">
            {dict.favorites.emptySearches}
          </p>
          <Link
            href={`/${locale}/cars`}
            className="inline-flex items-center gap-2 rounded-xl bg-fjord px-5 py-2.5 text-sm font-semibold text-white"
          >
            {dict.favorites.browseBtn}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {savedSearches.map((srch) => (
            <div
              key={srch.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-hairline bg-surface p-5"
            >
              <div>
                <div className="text-base font-bold text-ink">{srch.label}</div>
                <div className="text-xs text-muted mt-0.5 font-mono">
                  /{locale}/cars{srch.queryString ? `?${srch.queryString}` : ""}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/${locale}/cars${
                    srch.queryString ? `?${srch.queryString}` : ""
                  }`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-fjord px-4 py-2 text-xs font-semibold text-white"
                >
                  {dict.favorites.openSearch}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => removeSavedSearch(srch.id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-hairline px-3 py-2 text-xs font-semibold text-muted hover:text-copper"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {dict.favorites.remove}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
