import type { MetadataRoute } from "next";
import { LOCALES, SITE_DOMAIN } from "@/lib/i18n/config";
import { getAllCarsFromDb } from "@/lib/data/cars-db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = ["", "/cars", "/sell", "/valuation", "/dealers", "/compare", "/favorites"];
  const cars = await getAllCarsFromDb();
  const entries: MetadataRoute.Sitemap = [];

  for (const path of staticPaths) {
    const languages: Record<string, string> = {};
    for (const loc of LOCALES) {
      languages[loc] = `${SITE_DOMAIN}/${loc}${path}`;
    }
    entries.push({
      url: `${SITE_DOMAIN}/fi${path}`,
      lastModified: new Date(),
      changeFrequency: path === "/cars" || path === "" ? "hourly" : "weekly",
      priority: path === "" ? 1 : path === "/cars" ? 0.9 : 0.7,
      alternates: { languages },
    });
  }

  for (const car of cars) {
    const languages: Record<string, string> = {};
    for (const loc of LOCALES) {
      languages[loc] = `${SITE_DOMAIN}/${loc}/cars/${car.slug}`;
    }
    entries.push({
      url: `${SITE_DOMAIN}/fi/cars/${car.slug}`,
      lastModified: new Date(car.createdAt),
      changeFrequency: "daily",
      priority: 0.85,
      alternates: { languages },
    });
  }

  return entries;
}
