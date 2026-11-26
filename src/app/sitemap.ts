import type { MetadataRoute } from "next";
import { LOCALES, SITE_DOMAIN } from "@/lib/i18n/config";
import { getAllCars } from "@/lib/data/cars";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "/cars", "/sell", "/valuation", "/dealers", "/compare", "/favorites"];
  const cars = getAllCars();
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
