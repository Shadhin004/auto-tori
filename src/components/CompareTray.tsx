"use client";

import React from "react";
import Link from "next/link";
import { GitCompareArrows, X } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n";
import { useClientStore } from "./ClientStoreProvider";

export function CompareTray({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { compareIds, clearCompare, hydrated } = useClientStore();

  if (!hydrated || compareIds.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 w-[calc(100%-2rem)] max-w-lg">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-obsidian px-4 py-3 text-white shadow-xl">
        <div className="flex items-center gap-2.5 text-sm font-medium">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-fjord text-white">
            <GitCompareArrows className="h-4 w-4" />
          </span>
          <div>
            <span className="font-semibold">{dict.compare.trayTitle}:</span>{" "}
            <span className="tabular-nums font-bold text-sky-300">
              {compareIds.length}/3
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            title={dict.compare.clear}
          >
            <X className="h-4 w-4" />
          </button>
          <Link
            href={`/${locale}/compare?ids=${encodeURIComponent(compareIds.join(","))}`}
            className="rounded-lg bg-copper px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:opacity-95 transition-opacity"
          >
            {dict.compare.openCompare}
          </Link>
        </div>
      </div>
    </div>
  );
}
