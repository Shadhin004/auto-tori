"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Trash2, X } from "lucide-react";
import type { CarListing } from "@/lib/data/types";
import type { Locale } from "@/lib/i18n/config";
import { formatEur, formatNumber, type Dictionary } from "@/lib/i18n";
import { useClientStore } from "./ClientStoreProvider";

export function CompareClient({
  locale,
  dict,
  allCars,
  ssrCars,
}: {
  locale: Locale;
  dict: Dictionary;
  allCars: CarListing[];
  ssrCars: CarListing[];
}) {
  const router = useRouter();
  const { compareIds, toggleCompare, clearCompare, hydrated } = useClientStore();

  const cars = useMemo(() => {
    if (ssrCars.length > 0) return ssrCars;
    if (!hydrated) return [];
    const set = new Set(compareIds);
    return allCars.filter((c) => set.has(c.id));
  }, [ssrCars, hydrated, compareIds, allCars]);

  const handleRemoveCar = (id: string) => {
    toggleCompare(id);
    if (ssrCars.length > 0) {
      const remaining = ssrCars.filter((c) => c.id !== id).map((c) => c.id);
      router.replace(
        remaining.length > 0
          ? `/${locale}/compare?ids=${encodeURIComponent(remaining.join(","))}`
          : `/${locale}/compare`
      );
    }
  };

  const handleClear = () => {
    clearCompare();
    if (ssrCars.length > 0) {
      router.replace(`/${locale}/compare`);
    }
  };

  if (cars.length === 0) {
    return (
      <div className="rounded-2xl border border-hairline bg-surface p-12 text-center space-y-4">
        <p className="text-sm text-muted max-w-md mx-auto">
          {dict.compare.empty}
        </p>
        <Link
          href={`/${locale}/cars`}
          className="inline-flex items-center gap-2 rounded-xl bg-fjord px-5 py-2.5 text-sm font-semibold text-white"
        >
          {dict.favorites.browseBtn}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const rows: Array<{
    label: string;
    render: (car: CarListing) => string;
  }> = [
    {
      label: dict.filters.priceRange,
      render: (c) => formatEur(c.priceEur, locale),
    },
    {
      label: dict.detail.financing.estimatedMonthly,
      render: (c) => `${formatEur(c.monthlyFromEur, locale)} ${dict.card.perMonth}`,
    },
    { label: dict.detail.specs.year, render: (c) => String(c.year) },
    {
      label: dict.detail.specs.mileage,
      render: (c) => `${formatNumber(c.mileageKm, locale)} km`,
    },
    {
      label: dict.detail.specs.fuel,
      render: (c) => dict.enums.fuel[c.fuel],
    },
    {
      label: dict.detail.specs.transmission,
      render: (c) => dict.enums.transmission[c.transmission],
    },
    {
      label: dict.detail.specs.drivetrain,
      render: (c) => dict.enums.drivetrain[c.drivetrain],
    },
    {
      label: dict.detail.specs.engineSize,
      render: (c) =>
        c.engineSizeLiters ? `${c.engineSizeLiters.toFixed(1)} l` : "—",
    },
    {
      label: dict.detail.specs.power,
      render: (c) => `${c.powerKw} kW / ${c.powerHp} hv`,
    },
    {
      label: dict.detail.specs.wltpRange,
      render: (c) => (c.wltpRangeKm ? `${c.wltpRangeKm} km` : "—"),
    },
    {
      label: dict.detail.specs.co2,
      render: (c) => `${c.co2Gkm} g/km`,
    },
    {
      label: dict.detail.specs.annualTax,
      render: (c) => formatEur(c.annualTaxEur, locale),
    },
    {
      label: dict.detail.specs.towing,
      render: (c) => `${c.towingKg} kg`,
    },
    {
      label: dict.detail.specs.trunk,
      render: (c) => `${c.trunkLiters} l`,
    },
    {
      label: dict.detail.specs.tires,
      render: (c) => (c.twoSetsOfTires ? "✓ 2x" : "1x"),
    },
    {
      label: dict.detail.specs.nextInspection,
      render: (c) => c.nextInspection,
    },
    {
      label: dict.filters.region,
      render: (c) => `${c.locationCity}, ${c.region}`,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-surface px-3.5 py-2 text-xs font-semibold text-muted hover:text-copper"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {dict.compare.clear}
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-hairline bg-surface">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-hairline">
              <th className="w-48 p-4 align-top text-xs font-semibold uppercase tracking-wider text-muted">
                {dict.detail.specsTitle}
              </th>
              {cars.map((car) => (
                <th key={car.id} className="p-4 align-top min-w-[220px]">
                  <div className="space-y-3">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-subtle">
                      <Image
                        src={car.images[0] || "/cars/suv-harbor.jpg"}
                        alt={`${car.make} ${car.model}`}
                        fill
                        sizes="280px"
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveCar(car.id)}
                        className="absolute right-2 top-2 rounded-full bg-ink/70 p-1 text-white hover:bg-ink"
                        aria-label="Remove"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div>
                      <Link
                        href={`/${locale}/cars/${car.slug}`}
                        className="font-bold text-ink hover:text-fjord text-base"
                      >
                        {car.make} {car.model}
                      </Link>
                      <p className="text-xs font-normal text-muted truncate">
                        {car.trim}
                      </p>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={row.label}
                className={idx % 2 === 0 ? "bg-canvas/60" : "bg-surface"}
              >
                <td className="p-3.5 font-medium text-muted">{row.label}</td>
                {cars.map((car) => (
                  <td
                    key={`${car.id}-${row.label}`}
                    className="p-3.5 font-semibold text-ink tabular-nums"
                  >
                    {row.render(car)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
