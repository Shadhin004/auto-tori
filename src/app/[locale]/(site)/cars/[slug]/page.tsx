import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Check,
  MapPin,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Cpu,
} from "lucide-react";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { formatEur, formatNumber, getDictionary } from "@/lib/i18n";
import { getCarBySlugFromDb, getSimilarCarsFromDb } from "@/lib/data/cars-db";
import { getSessionUser } from "@/lib/auth";
import {
  buildBreadcrumbJsonLd,
  buildVehicleJsonLd,
  createPageMetadata,
} from "@/lib/seo";
import { CarGallery } from "@/components/CarGallery";
import { FinancingCalculator } from "@/components/FinancingCalculator";
import { ContactSellerPanel } from "@/components/ContactSellerPanel";
import { CarDetailActions } from "@/components/CarDetailActions";
import { CarCard } from "@/components/CarCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const safeLocale: Locale = hasLocale(locale) ? locale : "fi";
  const sessionUser = await getSessionUser();
  const car = await getCarBySlugFromDb(slug, {
    userId: sessionUser?.id,
    isAdmin: sessionUser?.role === "ADMIN",
  });
  if (!car) {
    return { title: "Not found" };
  }

  const dict = getDictionary(safeLocale);
  const title = `${car.make} ${car.model} ${car.trim} (${car.year}) — ${formatEur(
    car.priceEur,
    safeLocale
  )}`;
  const description = `${car.year} · ${formatNumber(
    car.mileageKm,
    safeLocale
  )} km · ${dict.enums.fuel[car.fuel]} · ${car.locationCity}, ${car.region}. ${
    car.description[safeLocale]
  }`;

  return createPageMetadata({
    locale: safeLocale,
    pathWithoutLocale: `/cars/${car.slug}`,
    title,
    description,
    image: car.images[0],
  });
}

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();

  const sessionUser = await getSessionUser();
  const car = await getCarBySlugFromDb(slug, {
    userId: sessionUser?.id,
    isAdmin: sessionUser?.role === "ADMIN",
  });
  if (!car) notFound();

  const dict = getDictionary(locale);
  const similarCars = await getSimilarCarsFromDb(car, 3);
  const vehicleLd = buildVehicleJsonLd(car, locale);
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Autotori.fi", url: `/${locale}` },
    { name: dict.nav.buyCars, url: `/${locale}/cars` },
    { name: car.make, url: `/${locale}/cars?make=${encodeURIComponent(car.make)}` },
    { name: `${car.make} ${car.model}`, url: `/${locale}/cars/${car.slug}` },
  ]);

  const specRows: Array<{ label: string; value: string }> = [
    { label: dict.detail.specs.year, value: String(car.year) },
    {
      label: dict.detail.specs.mileage,
      value: `${formatNumber(car.mileageKm, locale)} km`,
    },
    { label: dict.detail.specs.fuel, value: dict.enums.fuel[car.fuel] },
    {
      label: dict.detail.specs.transmission,
      value: dict.enums.transmission[car.transmission],
    },
    {
      label: dict.detail.specs.drivetrain,
      value: dict.enums.drivetrain[car.drivetrain],
    },
    {
      label: dict.detail.specs.bodyType,
      value: dict.enums.bodyType[car.bodyType],
    },
    ...(car.engineSizeLiters
      ? [
          {
            label: dict.detail.specs.engineSize,
            value: `${car.engineSizeLiters.toFixed(1)} l`,
          },
        ]
      : []),
    {
      label: dict.detail.specs.power,
      value: `${car.powerKw} kW / ${car.powerHp} hv`,
    },
    ...(car.batteryKwh
      ? [
          {
            label: dict.detail.specs.battery,
            value: `${car.batteryKwh} kWh`,
          },
        ]
      : []),
    ...(car.wltpRangeKm
      ? [
          {
            label: dict.detail.specs.wltpRange,
            value: `${car.wltpRangeKm} km`,
          },
        ]
      : []),
    ...(car.dcChargeKw
      ? [
          {
            label: dict.detail.specs.dcCharge,
            value: `${car.dcChargeKw} kW`,
          },
        ]
      : []),
    { label: dict.detail.specs.co2, value: `${car.co2Gkm} g/km` },
    {
      label: dict.detail.specs.annualTax,
      value: `${formatEur(car.annualTaxEur, locale)}`,
    },
    { label: dict.detail.specs.consumption, value: car.consumption },
    { label: dict.detail.specs.nextInspection, value: car.nextInspection },
    { label: dict.detail.specs.registrationDate, value: car.registrationDate },
    { label: dict.detail.specs.owners, value: String(car.ownersCount) },
    { label: dict.detail.specs.towing, value: `${car.towingKg} kg` },
    { label: dict.detail.specs.trunk, value: `${car.trunkLiters} l` },
    {
      label: dict.detail.specs.tires,
      value: car.twoSetsOfTires ? dict.detail.yesTwoTires : dict.detail.oneSetTires,
    },
    {
      label: dict.detail.specs.serviceBook,
      value: car.serviceBook ? dict.detail.yesServiceBook : dict.detail.partialServiceBook,
    },
    { label: dict.detail.specs.color, value: dict.enums.color[car.color] },
    {
      label: dict.detail.specs.seatsDoors,
      value: `${car.seats} / ${car.doors}`,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(vehicleLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      {/* Top Breadcrumb + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/${locale}/cars`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-fjord hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {dict.detail.backToSearch}
        </Link>

        <CarDetailActions carId={car.id} dict={dict} />
      </div>

      {/* Moderation Status Banner for Unapproved Previews (Owner / Admin only) */}
      {car.status && car.status !== "APPROVED" && (
        <div
          className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            car.status === "REJECTED"
              ? "border-copper/40 bg-copper/10 text-copper"
              : "border-amber-500/40 bg-amber-500/10 text-amber-900"
          }`}
        >
          <div className="space-y-0.5 text-sm">
            <div className="font-bold">
              {dict.listingStatus[car.status]}
            </div>
            {car.moderationNote && (
              <p className="text-xs opacity-90">{car.moderationNote}</p>
            )}
          </div>
          {sessionUser?.role === "ADMIN" && (
            <Link
              href={`/${locale}/admin`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-obsidian px-4 py-2 text-xs font-bold text-white hover:bg-fjord transition-colors"
            >
              {dict.admin.openAdminPanel}
            </Link>
          )}
        </div>
      )}

      {/* Main 12-col Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 columns: Gallery + Specs + Equipment */}
        <div className="lg:col-span-7 space-y-8">
          <CarGallery
            images={car.images}
            title={`${car.make} ${car.model} ${car.trim}`}
          />

          {/* Mobile/Tablet Title & Price Summary */}
          <div className="lg:hidden rounded-2xl border border-hairline bg-surface p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="fin-plate">
                <span className="fin-plate-band">FIN</span>
                <span className="fin-plate-code">{car.plate}</span>
              </span>
              <span className="text-xs text-muted flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {car.locationCity}, {car.region}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">
              {car.make} {car.model} {car.trim}
            </h1>
            <div className="flex items-baseline justify-between pt-2 border-t border-hairline">
              <div className="text-3xl font-extrabold text-fjord tabular-nums">
                {formatEur(car.priceEur, locale)}
              </div>
              <div className="text-xs font-semibold text-muted tabular-nums">
                {dict.card.fromMonthly} {formatEur(car.monthlyFromEur, locale)}{" "}
                {dict.card.perMonth}
              </div>
            </div>
          </div>

          {/* Highlights */}
          <div className="rounded-2xl border border-hairline bg-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-ink">
              {dict.detail.highlightsTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {car.highlights[locale].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2.5 rounded-xl bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink"
                >
                  <Check className="h-4 w-4 text-spruce shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="rounded-2xl border border-hairline bg-surface p-6 space-y-3">
            <h2 className="text-lg font-bold text-ink">
              {dict.detail.descriptionTitle}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-ink/85">
              {car.description[locale]}
            </p>
          </div>

          {/* Technical Specs Table */}
          <div className="rounded-2xl border border-hairline bg-surface p-6 space-y-4">
            <h2 className="text-lg font-bold text-ink">
              {dict.detail.specsTitle}
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
              {specRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-4 border-b border-hairline pb-2"
                >
                  <dt className="text-muted">{row.label}</dt>
                  <dd className="font-semibold text-ink text-right tabular-nums">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Categorized Equipment */}
          <div className="rounded-2xl border border-hairline bg-surface p-6 space-y-5">
            <h2 className="text-lg font-bold text-ink">
              {dict.detail.equipmentTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {(
                [
                  {
                    key: "nordic" as const,
                    icon: <Snowflake className="h-4 w-4 text-fjord" />,
                    items: car.equipment.nordic,
                  },
                  {
                    key: "safety" as const,
                    icon: <ShieldCheck className="h-4 w-4 text-spruce" />,
                    items: car.equipment.safety,
                  },
                  {
                    key: "comfort" as const,
                    icon: <Sparkles className="h-4 w-4 text-copper" />,
                    items: car.equipment.comfort,
                  },
                  {
                    key: "tech" as const,
                    icon: <Cpu className="h-4 w-4 text-fjord" />,
                    items: car.equipment.tech,
                  },
                ] as const
              ).map((group) => (
                <div key={group.key} className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-1.5">
                    {group.icon}
                    {dict.detail.equipmentGroups[group.key]}
                  </h3>
                  <ul className="space-y-1.5 text-sm text-ink/85">
                    {group.items.map((eq) => (
                      <li key={eq} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-fjord shrink-0" />
                        <span>{eq}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 5 columns: Sticky Price Header, Contact Seller, Financing Calculator */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
          {/* Desktop Title & Price Box */}
          <div className="hidden lg:block rounded-2xl border border-hairline bg-surface p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="fin-plate">
                <span className="fin-plate-band">FIN</span>
                <span className="fin-plate-code">{car.plate}</span>
              </span>
              <span className="text-xs font-medium text-muted flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {car.locationCity}, {car.region}
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-ink">
                {car.make} {car.model}
              </h1>
              <p className="text-sm text-muted mt-0.5">{car.trim}</p>
            </div>

            <div className="flex items-baseline justify-between border-t border-hairline pt-4">
              <div>
                <div className="text-3xl font-extrabold tracking-tight text-fjord tabular-nums">
                  {formatEur(car.priceEur, locale)}
                </div>
                {car.vatDeductible && (
                  <span className="inline-block mt-1 rounded-md bg-spruce/10 px-2 py-0.5 text-[11px] font-semibold text-spruce">
                    {dict.detail.vatDeductibleNote}
                  </span>
                )}
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-ink tabular-nums">
                  {dict.card.fromMonthly} {formatEur(car.monthlyFromEur, locale)}{" "}
                  {dict.card.perMonth}
                </div>
                <div className="text-xs text-muted tabular-nums">
                  {car.year} · {formatNumber(car.mileageKm, locale)} km
                </div>
              </div>
            </div>
          </div>

          <ContactSellerPanel car={car} dict={dict} />

          <FinancingCalculator
            priceEur={car.priceEur}
            locale={locale}
            dict={dict}
          />
        </div>
      </div>

      {/* Similar Vehicles */}
      {similarCars.length > 0 && (
        <section className="pt-8 border-t border-hairline space-y-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
            {dict.detail.similarTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {similarCars.map((sim) => (
              <CarCard key={sim.id} car={sim} locale={locale} dict={dict} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
