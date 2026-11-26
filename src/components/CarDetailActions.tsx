"use client";

import React from "react";
import { Heart, GitCompareArrows } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { useClientStore } from "./ClientStoreProvider";

export function CarDetailActions({
  carId,
  dict,
}: {
  carId: string;
  dict: Dictionary;
}) {
  const { isFavorite, toggleFavorite, isCompared, toggleCompare, hydrated } =
    useClientStore();

  const fav = hydrated && isFavorite(carId);
  const compared = hydrated && isCompared(carId);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => toggleFavorite(carId)}
        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
          fav
            ? "border-copper bg-copper text-white"
            : "border-hairline bg-surface text-ink hover:border-copper"
        }`}
      >
        <Heart className={`h-4 w-4 ${fav ? "fill-current" : ""}`} />
        <span>{fav ? dict.card.favoriteRemove : dict.card.favoriteAdd}</span>
      </button>

      <button
        type="button"
        onClick={() => toggleCompare(carId)}
        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
          compared
            ? "border-fjord bg-fjord text-white"
            : "border-hairline bg-surface text-ink hover:border-fjord"
        }`}
      >
        <GitCompareArrows className="h-4 w-4" />
        <span>{compared ? dict.card.compareAdded : dict.card.compareAdd}</span>
      </button>
    </div>
  );
}
