import React from "react";
import Link from "next/link";
import Image from "next/image";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const popularMakes = ["Volvo", "Polestar", "Tesla", "Volkswagen", "Toyota", "Skoda", "Audi", "Mercedes-Benz"];
  const regions = ["Uusimaa", "Pirkanmaa", "Varsinais-Suomi", "Pohjois-Pohjanmaa", "Keski-Suomi", "Lappi"];

  return (
    <footer className="mt-20 border-t border-white/10 bg-obsidian text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-4">
            <Link href={`/${locale}`} className="inline-flex items-center gap-2">
              <Image
                src="/brand/autotori-logo.jpg"
                alt="Autotori.fi"
                width={210}
                height={71}
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-slate-400 max-w-sm">
              {dict.footer.mission}
            </p>
            <div className="flex items-center gap-2 pt-1">
              {LOCALES.map((loc) => (
                <Link
                  key={loc}
                  href={`/${loc}`}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    loc === locale
                      ? "border-fjord bg-fjord/20 text-sky-300"
                      : "border-white/15 text-slate-400 hover:text-white"
                  }`}
                >
                  {LOCALE_META[loc].nativeName}
                </Link>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {dict.footer.marketplace}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href={`/${locale}/cars`} className="text-slate-300 hover:text-sky-400 transition-colors">
                  {dict.nav.buyCars}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/cars?fuel=electric`} className="text-slate-300 hover:text-sky-400 transition-colors">
                  {dict.nav.electricCars}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/sell`} className="text-slate-300 hover:text-sky-400 transition-colors">
                  {dict.nav.sellCar}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/valuation`} className="text-slate-300 hover:text-sky-400 transition-colors">
                  {dict.nav.valuation}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/dealers`} className="text-slate-300 hover:text-sky-400 transition-colors">
                  {dict.nav.dealers}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {dict.footer.popularMakes}
            </h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
              {popularMakes.map((make) => (
                <li key={make}>
                  <Link
                    href={`/${locale}/cars?make=${encodeURIComponent(make)}`}
                    className="text-slate-300 hover:text-sky-400 transition-colors"
                  >
                    {make}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {dict.footer.regions}
            </h3>
            <ul className="space-y-2 text-sm">
              {regions.map((region) => (
                <li key={region}>
                  <Link
                    href={`/${locale}/cars?region=${encodeURIComponent(region)}`}
                    className="text-slate-300 hover:text-sky-400 transition-colors"
                  >
                    {region}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400">
          <p>{dict.footer.madeInFinland}</p>
          <p>© {new Date().getFullYear()} Autotori.fi</p>
        </div>
      </div>
    </footer>
  );
}
