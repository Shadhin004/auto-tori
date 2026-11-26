"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, ArrowRight, RotateCcw } from "lucide-react";
import {
  BODY_TYPE_KEYS,
  FINNISH_REGIONS,
  FUEL_KEYS,
  MAKES_AND_MODELS,
  type BodyTypeKey,
  type CarListing,
  type FuelKey,
} from "@/lib/data/types";
import type { Locale } from "@/lib/i18n/config";
import { formatEur, type Dictionary } from "@/lib/i18n";

interface HeroSearchProps {
  locale: Locale;
  dict: Dictionary;
  allCars: CarListing[];
}

const PRICE_OPTIONS = [10000, 15000, 20000, 30000, 40000, 50000, 65000];

export function HeroSearch({ locale, dict, allCars }: HeroSearchProps) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [fuel, setFuel] = useState<FuelKey | "">("");
  const [bodyType, setBodyType] = useState<BodyTypeKey | "">("");
  const [maxPrice, setMaxPrice] = useState("");
  const [region, setRegion] = useState("");

  const availableModels = useMemo(() => {
    if (!make) return [];
    return MAKES_AND_MODELS[make] ?? [];
  }, [make]);

  const matchingCount = useMemo(() => {
    const query = q.trim().toLowerCase();
    return allCars.filter((car) => {
      if (query) {
        const hay = `${car.make} ${car.model} ${car.trim} ${car.plate} ${car.locationCity}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (make && car.make !== make) return false;
      if (model && car.model !== model) return false;
      if (fuel && car.fuel !== fuel) return false;
      if (bodyType && car.bodyType !== bodyType) return false;
      if (maxPrice && car.priceEur > Number(maxPrice)) return false;
      if (region && car.region !== region) return false;
      return true;
    }).length;
  }, [allCars, q, make, model, fuel, bodyType, maxPrice, region]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (make) params.set("make", make);
    if (model) params.set("model", model);
    if (fuel) params.set("fuel", fuel);
    if (bodyType) params.set("bodyType", bodyType);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (region) params.set("region", region);
    const qs = params.toString();
    router.push(`/${locale}/cars${qs ? `?${qs}` : ""}`);
  };

  const handleReset = () => {
    setQ("");
    setMake("");
    setModel("");
    setFuel("");
    setBodyType("");
    setMaxPrice("");
    setRegion("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-hairline bg-surface p-5 sm:p-6 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-hairline">
        <div className="flex items-center gap-2 text-sm font-bold text-ink">
          <SlidersHorizontal className="h-4 w-4 text-fjord" />
          <span>{dict.home.quickSearchTitle}</span>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {dict.home.reset}
        </button>
      </div>

      {/* Keyword search */}
      <div className="mt-4 relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={dict.home.searchPlaceholder}
          className="w-full rounded-xl border border-hairline bg-canvas pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-muted focus:border-fjord focus:bg-surface focus:outline-none"
        />
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* Make */}
        <select
          value={make}
          onChange={(e) => {
            setMake(e.target.value);
            setModel("");
          }}
          aria-label={dict.filters.make}
          className="rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink focus:border-fjord focus:bg-surface focus:outline-none"
        >
          <option value="">{dict.home.allMakes}</option>
          {Object.keys(MAKES_AND_MODELS).map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        {/* Model */}
        <select
          value={model}
          onChange={(e) => setModel(e.target.value)}
          disabled={!make}
          aria-label={dict.filters.model}
          className="rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink disabled:opacity-50 focus:border-fjord focus:bg-surface focus:outline-none"
        >
          <option value="">{dict.home.allModels}</option>
          {availableModels.map((mod) => (
            <option key={mod} value={mod}>
              {mod}
            </option>
          ))}
        </select>

        {/* Max Price */}
        <select
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          aria-label={dict.home.maxPriceLabel}
          className="rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink focus:border-fjord focus:bg-surface focus:outline-none"
        >
          <option value="">
            {dict.home.maxPriceLabel}: {dict.home.noPriceLimit}
          </option>
          {PRICE_OPTIONS.map((p) => (
            <option key={p} value={String(p)}>
              ≤ {formatEur(p, locale)}
            </option>
          ))}
        </select>

        {/* Fuel */}
        <select
          value={fuel}
          onChange={(e) => setFuel(e.target.value as FuelKey | "")}
          aria-label={dict.filters.fuel}
          className="rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink focus:border-fjord focus:bg-surface focus:outline-none"
        >
          <option value="">{dict.home.allFuels}</option>
          {FUEL_KEYS.map((f) => (
            <option key={f} value={f}>
              {dict.enums.fuel[f]}
            </option>
          ))}
        </select>

        {/* Body Type */}
        <select
          value={bodyType}
          onChange={(e) => setBodyType(e.target.value as BodyTypeKey | "")}
          aria-label={dict.filters.bodyType}
          className="rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink focus:border-fjord focus:bg-surface focus:outline-none"
        >
          <option value="">{dict.home.allBodyTypes}</option>
          {BODY_TYPE_KEYS.map((b) => (
            <option key={b} value={b}>
              {dict.enums.bodyType[b]}
            </option>
          ))}
        </select>

        {/* Region */}
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          aria-label={dict.filters.region}
          className="rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink focus:border-fjord focus:bg-surface focus:outline-none"
        >
          <option value="">{dict.home.allRegions}</option>
          {FINNISH_REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setFuel(fuel === "electric" ? "" : "electric")}
            className={`rounded-lg border px-2.5 py-1 font-medium transition-colors ${
              fuel === "electric"
                ? "border-spruce bg-spruce text-white"
                : "border-hairline bg-canvas text-ink/80 hover:border-spruce/50"
            }`}
          >
            {dict.enums.fuel.electric}
          </button>
          <button
            type="button"
            onClick={() =>
              setFuel(fuel === "plugin_hybrid" ? "" : "plugin_hybrid")
            }
            className={`rounded-lg border px-2.5 py-1 font-medium transition-colors ${
              fuel === "plugin_hybrid"
                ? "border-fjord bg-fjord text-white"
                : "border-hairline bg-canvas text-ink/80 hover:border-fjord/50"
            }`}
          >
            {dict.enums.fuel.plugin_hybrid}
          </button>
          <button
            type="button"
            onClick={() => setBodyType(bodyType === "wagon" ? "" : "wagon")}
            className={`rounded-lg border px-2.5 py-1 font-medium transition-colors ${
              bodyType === "wagon"
                ? "border-fjord bg-fjord text-white"
                : "border-hairline bg-canvas text-ink/80 hover:border-fjord/50"
            }`}
          >
            {dict.enums.bodyType.wagon}
          </button>
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-fjord px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-fjord-dark transition-colors tabular-nums"
        >
          <span>
            {dict.home.showResults} ({matchingCount})
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
