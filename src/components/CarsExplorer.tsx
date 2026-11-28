"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  SlidersHorizontal,
  X,
  BellPlus,
  Check,
  LayoutGrid,
  List,
  Search,
} from "lucide-react";
import {
  BODY_TYPE_KEYS,
  COLOR_KEYS,
  DRIVETRAIN_KEYS,
  ENGINE_SIZE_OPTIONS,
  FINNISH_REGIONS,
  FUEL_KEYS,
  MAKES_AND_MODELS,
  TRANSMISSION_KEYS,
  type BodyTypeKey,
  type CarListing,
  type ColorKey,
  type DrivetrainKey,
  type FuelKey,
  type SearchFilters,
  type SellerTypeKey,
  type SortOption,
  type TransmissionKey,
} from "@/lib/data/types";
import { filtersToQueryString } from "@/lib/data/cars";
import type { Locale } from "@/lib/i18n/config";
import { formatEur, type Dictionary } from "@/lib/i18n";
import { CarCard } from "./CarCard";
import { useClientStore } from "./ClientStoreProvider";

interface CarsExplorerProps {
  locale: Locale;
  dict: Dictionary;
  initialCars: CarListing[];
  initialFilters: SearchFilters;
}

export function CarsExplorer({
  locale,
  dict,
  initialCars,
  initialFilters,
}: CarsExplorerProps) {
  const router = useRouter();
  const { saveSearch, savedSearches } = useClientStore();
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const pushFilters = (next: SearchFilters) => {
    setFilters(next);
    const qs = filtersToQueryString(next);
    router.push(`/${locale}/cars${qs ? `?${qs}` : ""}`);
  };

  const updateField = <K extends keyof SearchFilters>(
    key: K,
    value: SearchFilters[K]
  ) => {
    const next: SearchFilters = { ...filters, [key]: value };
    if (key === "make") {
      next.model = undefined;
    }
    pushFilters(next);
  };

  const clearAll = () => {
    pushFilters({ sort: "newest" });
  };

  const currentQueryString = useMemo(
    () => filtersToQueryString(filters),
    [filters]
  );

  const isCurrentSearchSaved = savedSearches.some(
    (s) => s.queryString === currentQueryString
  );

  const activeChips = useMemo(() => {
    const chips: Array<{ key: keyof SearchFilters; label: string }> = [];
    if (filters.q) chips.push({ key: "q", label: `"${filters.q}"` });
    if (filters.make) chips.push({ key: "make", label: filters.make });
    if (filters.model) chips.push({ key: "model", label: filters.model });
    if (filters.fuel)
      chips.push({ key: "fuel", label: dict.enums.fuel[filters.fuel] });
    if (filters.bodyType)
      chips.push({
        key: "bodyType",
        label: dict.enums.bodyType[filters.bodyType],
      });
    if (filters.transmission)
      chips.push({
        key: "transmission",
        label: dict.enums.transmission[filters.transmission],
      });
    if (filters.drivetrain)
      chips.push({
        key: "drivetrain",
        label: dict.enums.drivetrain[filters.drivetrain],
      });
    if (filters.region) chips.push({ key: "region", label: filters.region });
    if (filters.sellerType)
      chips.push({
        key: "sellerType",
        label:
          filters.sellerType === "dealer"
            ? dict.filters.dealer
            : dict.filters.private,
      });
    if (filters.minPrice !== undefined)
      chips.push({
        key: "minPrice",
        label: `≥ ${formatEur(filters.minPrice, locale)}`,
      });
    if (filters.maxPrice !== undefined)
      chips.push({
        key: "maxPrice",
        label: `≤ ${formatEur(filters.maxPrice, locale)}`,
      });
    if (filters.minYear !== undefined)
      chips.push({ key: "minYear", label: `≥ ${filters.minYear}` });
    if (filters.maxMileage !== undefined)
      chips.push({ key: "maxMileage", label: `≤ ${filters.maxMileage} km` });
    if (filters.minEngineSize !== undefined)
      chips.push({
        key: "minEngineSize",
        label: `≥ ${filters.minEngineSize.toFixed(1)} l`,
      });
    if (filters.maxEngineSize !== undefined)
      chips.push({
        key: "maxEngineSize",
        label: `≤ ${filters.maxEngineSize.toFixed(1)} l`,
      });
    if (filters.vatDeductible)
      chips.push({ key: "vatDeductible", label: dict.filters.vatDeductible });
    if (filters.twoSetsOfTires)
      chips.push({ key: "twoSetsOfTires", label: dict.filters.twoSetsOfTires });
    if (filters.color)
      chips.push({ key: "color", label: dict.enums.color[filters.color] });
    return chips;
  }, [filters, dict, locale]);

  const handleSaveSearch = () => {
    const parts = activeChips.map((c) => c.label);
    const label = parts.length > 0 ? parts.join(" · ") : dict.nav.buyCars;
    saveSearch(label, currentQueryString);
  };

  const modelsForMake = filters.make
    ? MAKES_AND_MODELS[filters.make] ?? []
    : [];

  const filterFormContent = (
    <div className="space-y-5">
      {/* Keyword / Plate */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
          {dict.filters.searchKeyword}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted" />
          <input
            type="text"
            defaultValue={filters.q ?? ""}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                updateField("q", (e.currentTarget.value || undefined) as string | undefined);
              }
            }}
            onBlur={(e) => {
              const val = e.currentTarget.value.trim() || undefined;
              if (val !== filters.q) updateField("q", val);
            }}
            placeholder="Volvo, ABC-123..."
            className="w-full rounded-xl border border-hairline bg-canvas pl-8 pr-3 py-2 text-sm text-ink focus:border-fjord focus:bg-surface focus:outline-none"
          />
        </div>
      </div>

      {/* Make & Model */}
      <div className="grid grid-cols-1 gap-3">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
            {dict.filters.make}
          </label>
          <select
            value={filters.make ?? ""}
            onChange={(e) => updateField("make", e.target.value || undefined)}
            className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-fjord focus:outline-none"
          >
            <option value="">{dict.home.allMakes}</option>
            {Object.keys(MAKES_AND_MODELS).map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
            {dict.filters.model}
          </label>
          <select
            value={filters.model ?? ""}
            disabled={!filters.make}
            onChange={(e) => updateField("model", e.target.value || undefined)}
            className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2 text-sm text-ink disabled:opacity-50 focus:border-fjord focus:outline-none"
          >
            <option value="">{dict.home.allModels}</option>
            {modelsForMake.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Price range */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
          {dict.filters.priceRange}
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            step={1000}
            placeholder={dict.filters.min}
            defaultValue={filters.minPrice ?? ""}
            onBlur={(e) =>
              updateField(
                "minPrice",
                e.target.value ? Number(e.target.value) : undefined
              )
            }
            className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2 text-sm tabular-nums focus:border-fjord focus:outline-none"
          />
          <input
            type="number"
            step={1000}
            placeholder={dict.filters.max}
            defaultValue={filters.maxPrice ?? ""}
            onBlur={(e) =>
              updateField(
                "maxPrice",
                e.target.value ? Number(e.target.value) : undefined
              )
            }
            className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2 text-sm tabular-nums focus:border-fjord focus:outline-none"
          />
        </div>
      </div>

      {/* Year & Mileage */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
            {dict.filters.yearRange} ({dict.filters.min})
          </label>
          <select
            value={filters.minYear ?? ""}
            onChange={(e) =>
              updateField(
                "minYear",
                e.target.value ? Number(e.target.value) : undefined
              )
            }
            className="w-full rounded-xl border border-hairline bg-canvas px-2.5 py-2 text-sm tabular-nums focus:border-fjord focus:outline-none"
          >
            <option value="">{dict.filters.all}</option>
            {[2025, 2024, 2023, 2022, 2021, 2020, 2018, 2015].map((y) => (
              <option key={y} value={y}>
                {y}+
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
            {dict.filters.mileageRange} ({dict.filters.max})
          </label>
          <select
            value={filters.maxMileage ?? ""}
            onChange={(e) =>
              updateField(
                "maxMileage",
                e.target.value ? Number(e.target.value) : undefined
              )
            }
            className="w-full rounded-xl border border-hairline bg-canvas px-2.5 py-2 text-sm tabular-nums focus:border-fjord focus:outline-none"
          >
            <option value="">{dict.filters.all}</option>
            {[20000, 40000, 60000, 80000, 100000, 150000].map((km) => (
              <option key={km} value={km}>
                ≤ {km / 1000} tkm
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Engine Size (L) */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
          {dict.filters.engineSizeRange}
        </label>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={filters.minEngineSize ?? ""}
            onChange={(e) =>
              updateField(
                "minEngineSize",
                e.target.value ? Number(e.target.value) : undefined
              )
            }
            aria-label={`${dict.filters.engineSizeRange} ${dict.filters.min}`}
            className="w-full rounded-xl border border-hairline bg-canvas px-2.5 py-2 text-sm tabular-nums focus:border-fjord focus:outline-none"
          >
            <option value="">{dict.filters.min}</option>
            {ENGINE_SIZE_OPTIONS.map((liters) => (
              <option key={liters} value={liters}>
                {liters.toFixed(1)} l
              </option>
            ))}
          </select>
          <select
            value={filters.maxEngineSize ?? ""}
            onChange={(e) =>
              updateField(
                "maxEngineSize",
                e.target.value ? Number(e.target.value) : undefined
              )
            }
            aria-label={`${dict.filters.engineSizeRange} ${dict.filters.max}`}
            className="w-full rounded-xl border border-hairline bg-canvas px-2.5 py-2 text-sm tabular-nums focus:border-fjord focus:outline-none"
          >
            <option value="">{dict.filters.max}</option>
            {ENGINE_SIZE_OPTIONS.map((liters) => (
              <option key={liters} value={liters}>
                {liters.toFixed(1)} l
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Fuel */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
          {dict.filters.fuel}
        </label>
        <div className="flex flex-wrap gap-1.5">
          {FUEL_KEYS.map((f: FuelKey) => {
            const active = filters.fuel === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => updateField("fuel", active ? undefined : f)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-fjord bg-fjord text-white"
                    : "border-hairline bg-canvas text-ink/80 hover:border-fjord/50"
                }`}
              >
                {dict.enums.fuel[f]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Body Type */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
          {dict.filters.bodyType}
        </label>
        <select
          value={filters.bodyType ?? ""}
          onChange={(e) =>
            updateField("bodyType", (e.target.value || undefined) as BodyTypeKey | undefined)
          }
          className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-fjord focus:outline-none"
        >
          <option value="">{dict.filters.all}</option>
          {BODY_TYPE_KEYS.map((b) => (
            <option key={b} value={b}>
              {dict.enums.bodyType[b]}
            </option>
          ))}
        </select>
      </div>

      {/* Transmission & Drivetrain */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
            {dict.filters.transmission}
          </label>
          <select
            value={filters.transmission ?? ""}
            onChange={(e) =>
              updateField(
                "transmission",
                (e.target.value || undefined) as TransmissionKey | undefined
              )
            }
            className="w-full rounded-xl border border-hairline bg-canvas px-2.5 py-2 text-sm text-ink focus:border-fjord focus:outline-none"
          >
            <option value="">{dict.filters.all}</option>
            {TRANSMISSION_KEYS.map((t) => (
              <option key={t} value={t}>
                {dict.enums.transmission[t]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
            {dict.filters.drivetrain}
          </label>
          <select
            value={filters.drivetrain ?? ""}
            onChange={(e) =>
              updateField(
                "drivetrain",
                (e.target.value || undefined) as DrivetrainKey | undefined
              )
            }
            className="w-full rounded-xl border border-hairline bg-canvas px-2.5 py-2 text-sm text-ink focus:border-fjord focus:outline-none"
          >
            <option value="">{dict.filters.all}</option>
            {DRIVETRAIN_KEYS.map((d) => (
              <option key={d} value={d}>
                {dict.enums.drivetrain[d]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Region & Seller Type */}
      <div className="grid grid-cols-1 gap-3">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
            {dict.filters.region}
          </label>
          <select
            value={filters.region ?? ""}
            onChange={(e) => updateField("region", e.target.value || undefined)}
            className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-fjord focus:outline-none"
          >
            <option value="">{dict.home.allRegions}</option>
            {FINNISH_REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
            {dict.filters.sellerType}
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { val: undefined, label: dict.filters.all },
                { val: "dealer" as SellerTypeKey, label: dict.filters.dealer },
                { val: "private" as SellerTypeKey, label: dict.filters.private },
              ] as const
            ).map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => updateField("sellerType", opt.val)}
                className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                  filters.sellerType === opt.val
                    ? "border-fjord bg-fjord text-white"
                    : "border-hairline bg-canvas text-ink/80"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
            {dict.filters.color}
          </label>
          <select
            value={filters.color ?? ""}
            onChange={(e) =>
              updateField("color", (e.target.value || undefined) as ColorKey | undefined)
            }
            className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-fjord focus:outline-none"
          >
            <option value="">{dict.filters.all}</option>
            {COLOR_KEYS.map((c) => (
              <option key={c} value={c}>
                {dict.enums.color[c]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Finnish Extras */}
      <div className="space-y-2 border-t border-hairline pt-4">
        <span className="block text-xs font-semibold uppercase tracking-wider text-muted">
          {dict.filters.extras}
        </span>
        <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(filters.vatDeductible)}
            onChange={(e) =>
              updateField("vatDeductible", e.target.checked ? true : undefined)
            }
            className="h-4 w-4 rounded border-hairline text-fjord focus:ring-fjord"
          />
          <span>{dict.filters.vatDeductible}</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(filters.twoSetsOfTires)}
            onChange={(e) =>
              updateField("twoSetsOfTires", e.target.checked ? true : undefined)
            }
            className="h-4 w-4 rounded border-hairline text-fjord focus:ring-fjord"
          />
          <span>{dict.filters.twoSetsOfTires}</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Desktop sticky sidebar */}
      <aside className="hidden lg:block lg:col-span-3 rounded-2xl border border-hairline bg-surface p-5 sticky top-20">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-hairline">
          <h2 className="text-sm font-bold text-ink flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-fjord" />
            {dict.filters.title}
          </h2>
          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-semibold text-copper hover:underline"
            >
              {dict.filters.clearAll}
            </button>
          )}
        </div>
        {filterFormContent}
      </aside>

      {/* Main results column */}
      <div className="lg:col-span-9 space-y-5">
        {/* Top bar: count, save search, sort, view mode */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-surface p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-canvas px-3 py-2 text-xs font-semibold text-ink"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-fjord" />
              {dict.filters.mobileOpen}
            </button>

            <p className="text-sm font-semibold text-ink tabular-nums">
              {initialCars.length}{" "}
              <span className="font-normal text-muted">
                {initialCars.length === 1
                  ? dict.filters.singleResultCount
                  : dict.filters.resultsCount}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveSearch}
              disabled={isCurrentSearchSaved}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                isCurrentSearchSaved
                  ? "border-spruce/30 bg-spruce/10 text-spruce"
                  : "border-hairline bg-canvas text-ink hover:border-fjord"
              }`}
            >
              {isCurrentSearchSaved ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <BellPlus className="h-3.5 w-3.5 text-fjord" />
              )}
              {isCurrentSearchSaved
                ? dict.filters.searchSaved
                : dict.filters.saveSearch}
            </button>

            <select
              value={filters.sort ?? "newest"}
              onChange={(e) =>
                updateField("sort", e.target.value as SortOption)
              }
              aria-label={dict.filters.sortLabel}
              className="rounded-xl border border-hairline bg-canvas px-3 py-2 text-xs font-semibold text-ink focus:border-fjord focus:outline-none"
            >
              {(
                [
                  "newest",
                  "price_asc",
                  "price_desc",
                  "mileage_asc",
                  "year_desc",
                ] as SortOption[]
              ).map((s) => (
                <option key={s} value={s}>
                  {dict.filters.sort[s]}
                </option>
              ))}
            </select>

            <div className="hidden sm:flex items-center rounded-xl border border-hairline bg-canvas p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`rounded-lg p-1.5 ${
                  viewMode === "grid"
                    ? "bg-surface text-fjord shadow-2xs"
                    : "text-muted"
                }`}
                aria-label={dict.filters.gridView}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`rounded-lg p-1.5 ${
                  viewMode === "list"
                    ? "bg-surface text-fjord shadow-2xs"
                    : "text-muted"
                }`}
                aria-label={dict.filters.listView}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={`${chip.key}-${chip.label}`}
                type="button"
                onClick={() => updateField(chip.key, undefined)}
                className="inline-flex items-center gap-1.5 rounded-full border border-fjord/25 bg-fjord/5 px-3 py-1 text-xs font-medium text-fjord hover:bg-fjord/10"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-semibold text-muted hover:text-ink underline ml-1"
            >
              {dict.filters.clearAll}
            </button>
          </div>
        )}

        {/* Vehicle Results */}
        {initialCars.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-surface p-12 text-center space-y-3">
            <h3 className="text-lg font-bold text-ink">
              {dict.filters.emptyTitle}
            </h3>
            <p className="text-sm text-muted max-w-md mx-auto">
              {dict.filters.emptyBody}
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-2 inline-flex items-center rounded-xl bg-fjord px-5 py-2.5 text-sm font-semibold text-white"
            >
              {dict.filters.clearAll}
            </button>
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
                : "flex flex-col gap-4"
            }
          >
            {initialCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                locale={locale}
                dict={dict}
                layout={viewMode}
              />
            ))}
          </div>
        )}
      </div>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-sm flex-col bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
              <h2 className="text-base font-bold text-ink">
                {dict.filters.title}
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1.5 text-muted hover:bg-subtle"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{filterFormContent}</div>
          </div>
        </div>
      )}
    </div>
  );
}
