"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, TrendingUp } from "lucide-react";
import {
  FUEL_KEYS,
  MAKES_AND_MODELS,
  type FuelKey,
} from "@/lib/data/types";
import type { Locale } from "@/lib/i18n/config";
import { formatEur, type Dictionary } from "@/lib/i18n";

interface ValuationResult {
  median: number;
  min: number;
  max: number;
  tradeIn: number;
  comparablesCount?: number;
}

export function ValuationCalculator({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const [make, setMake] = useState("Volvo");
  const [model, setModel] = useState("XC60");
  const [year, setYear] = useState("2021");
  const [mileageKm, setMileageKm] = useState("65000");
  const [fuel, setFuel] = useState<FuelKey>("plugin_hybrid");
  const [condition, setCondition] = useState<"excellent" | "good" | "fair">("good");
  const [loading, setLoading] = useState(false);
  const [valuation, setValuation] = useState<ValuationResult>({
    median: 36900,
    min: 34300,
    max: 39500,
    tradeIn: 31000,
  });

  const fetchValuation = async (payload: {
    make: string;
    model: string;
    year: number;
    mileageKm: number;
    fuel: FuelKey;
    condition: "excellent" | "good" | "fair";
  }) => {
    setLoading(true);
    try {
      const res = await fetch("/api/valuation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setValuation(data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const parsedYear = Number(year);
    const parsedMileage = Number(mileageKm);
    if (
      !year.trim() ||
      !mileageKm.trim() ||
      !Number.isFinite(parsedYear) ||
      parsedYear < 1980 ||
      parsedYear > 2030 ||
      !Number.isFinite(parsedMileage) ||
      parsedMileage < 0
    ) {
      return;
    }

    const controller = new AbortController();
    fetch("/api/valuation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        make,
        model,
        year: parsedYear,
        mileageKm: parsedMileage,
        fuel,
        condition,
      }),
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setValuation(data);
      })
      .catch(() => {
        // Ignore aborted fetches
      });
    return () => controller.abort();
  }, [make, model, year, mileageKm, fuel, condition]);

  const models = MAKES_AND_MODELS[make] ?? ["Standard"];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 rounded-2xl border border-hairline bg-surface p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5">
              {dict.filters.make}
            </label>
            <select
              value={make}
              onChange={(e) => {
                const nextMake = e.target.value;
                setMake(nextMake);
                setModel((MAKES_AND_MODELS[nextMake] ?? [""])[0]);
              }}
              className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm"
            >
              {Object.keys(MAKES_AND_MODELS).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5">
              {dict.filters.model}
            </label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm"
            >
              {models.map((mod) => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5">
              {dict.detail.specs.year}
            </label>
            <input
              type="number"
              placeholder="2021"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5">
              {dict.detail.specs.mileage} (km)
            </label>
            <input
              type="number"
              step={5000}
              placeholder="65000"
              value={mileageKm}
              onChange={(e) => setMileageKm(e.target.value)}
              className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm tabular-nums"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-muted mb-1.5">
              {dict.filters.fuel}
            </label>
            <div className="flex flex-wrap gap-2">
              {FUEL_KEYS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFuel(f)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    fuel === f
                      ? "border-fjord bg-fjord text-white"
                      : "border-hairline bg-canvas text-ink"
                  }`}
                >
                  {dict.enums.fuel[f]}
                </button>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-muted mb-1.5">
              {dict.valuation.conditionLabel}
            </label>
            <div className="space-y-2">
              {(["excellent", "good", "fair"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCondition(c)}
                  className={`w-full rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                    condition === c
                      ? "border-fjord bg-fjord/5 text-fjord"
                      : "border-hairline bg-canvas text-ink/80"
                  }`}
                >
                  {dict.valuation.conditions[c]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() =>
            void fetchValuation({
              make,
              model,
              year: Number(year) || 2021,
              mileageKm: Number(mileageKm) || 0,
              fuel,
              condition,
            })
          }
          className="w-full rounded-xl bg-fjord px-5 py-3 text-sm font-semibold text-white hover:bg-fjord-dark transition-colors disabled:opacity-50"
        >
          {dict.valuation.calculate}
        </button>
      </div>

      <div className="lg:col-span-5 rounded-2xl border border-fjord/25 bg-surface p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-fjord">
          <span className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            {make} {model} ({year || "—"})
          </span>
          {valuation.comparablesCount !== undefined && (
            <span className="rounded-md bg-subtle px-2 py-0.5 text-[11px] font-semibold text-muted tabular-nums">
              {valuation.comparablesCount} DB
            </span>
          )}
        </div>

        <div className="rounded-2xl bg-fjord/5 border border-fjord/15 p-5 space-y-1">
          <div className="text-xs font-medium text-muted">
            {dict.valuation.resultTitle}
          </div>
          <div className="text-3xl font-extrabold text-fjord tabular-nums">
            {formatEur(valuation.median, locale)}
          </div>
          <div className="text-xs font-semibold text-ink/80 tabular-nums">
            {formatEur(valuation.min, locale)} – {formatEur(valuation.max, locale)}
          </div>
        </div>

        <div className="rounded-2xl bg-canvas border border-hairline p-5 space-y-1">
          <div className="text-xs font-medium text-muted">
            {dict.valuation.tradeInTitle}
          </div>
          <div className="text-2xl font-bold text-ink tabular-nums">
            ~{formatEur(valuation.tradeIn, locale)}
          </div>
        </div>

        <Link
          href={`/${locale}/sell?price=${valuation.median}`}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-copper px-5 py-3.5 text-sm font-semibold text-white hover:opacity-95 transition-opacity"
        >
          {dict.valuation.sellNowCta}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
