import type { Metadata } from "next";
import { LOCALES, LOCALE_META, SITE_DOMAIN, SITE_NAME, type Locale } from "./i18n/config";
import type { CarListing } from "./data/types";

export function buildLocalizedAlternates(pathWithoutLocale: string) {
  const cleanPath = pathWithoutLocale === "/" ? "" : pathWithoutLocale;
  const languages: Record<string, string> = {
    "x-default": `${SITE_DOMAIN}/fi${cleanPath}`,
  };
  for (const loc of LOCALES) {
    languages[loc] = `${SITE_DOMAIN}/${loc}${cleanPath}`;
  }
  return languages;
}

export function createPageMetadata({
  locale,
  pathWithoutLocale,
  title,
  description,
  image = "/cars/suv-harbor.jpg",
}: {
  locale: Locale;
  pathWithoutLocale: string;
  title: string;
  description: string;
  image?: string;
}): Metadata {
  const cleanPath = pathWithoutLocale === "/" ? "" : pathWithoutLocale;
  const canonical = `${SITE_DOMAIN}/${locale}${cleanPath}`;
  const ogImage = image.startsWith("http") ? image : `${SITE_DOMAIN}${image}`;

  return {
    title,
    description,
    metadataBase: new URL(SITE_DOMAIN),
    alternates: {
      canonical,
      languages: buildLocalizedAlternates(pathWithoutLocale),
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: LOCALE_META[locale].ogLocale,
      alternateLocale: LOCALES.filter((l) => l !== locale).map(
        (l) => LOCALE_META[l].ogLocale
      ),
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1280,
          height: 720,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export function buildWebsiteJsonLd(locale: Locale, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: `${SITE_NAME}.fi`,
    url: `${SITE_DOMAIN}/${locale}`,
    description,
    inLanguage: LOCALE_META[locale].htmlLang,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_DOMAIN}/${locale}/cars?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildVehicleJsonLd(car: CarListing, locale: Locale) {
  const fuelMap: Record<CarListing["fuel"], string> = {
    electric: "https://schema.org/Electricity",
    plugin_hybrid: "Plug-in Hybrid",
    hybrid: "Hybrid",
    petrol: "https://schema.org/Gasoline",
    diesel: "https://schema.org/Diesel",
  };

  return {
    "@context": "https://schema.org",
    "@type": "Car",
    name: `${car.make} ${car.model} ${car.trim} (${car.year})`,
    brand: {
      "@type": "Brand",
      name: car.make,
    },
    model: car.model,
    vehicleModelDate: String(car.year),
    mileageFromOdometer: {
      "@type": "QuantitativeValue",
      value: car.mileageKm,
      unitCode: "KMT",
    },
    fuelType: fuelMap[car.fuel],
    vehicleTransmission: car.transmission === "automatic" ? "Automatic" : "Manual",
    driveWheelConfiguration: car.drivetrain.toUpperCase(),
    bodyType: car.bodyType,
    color: car.color,
    numberOfDoors: car.doors,
    seatingCapacity: car.seats,
    vehicleIdentificationNumber: car.plate,
    image: car.images.map((img) =>
      img.startsWith("http") ? img : `${SITE_DOMAIN}${img}`
    ),
    description: car.description[locale],
    url: `${SITE_DOMAIN}/${locale}/cars/${car.slug}`,
    offers: {
      "@type": "Offer",
      price: car.priceEur,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      itemCondition:
        car.mileageKm < 1000
          ? "https://schema.org/NewCondition"
          : "https://schema.org/UsedCondition",
      seller: {
        "@type": car.sellerType === "dealer" ? "AutoDealer" : "Person",
        name: car.sellerName,
        address: {
          "@type": "PostalAddress",
          addressLocality: car.locationCity,
          addressRegion: car.region,
          addressCountry: "FI",
        },
      },
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; url: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE_DOMAIN}${item.url}`,
    })),
  };
}

export function buildItemListJsonLd(cars: CarListing[], locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: cars.length,
    itemListElement: cars.slice(0, 12).map((car, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_DOMAIN}/${locale}/cars/${car.slug}`,
      name: `${car.make} ${car.model} ${car.trim} ${car.year}`,
    })),
  };
}
