# Autotori.fi — Finnish Vehicle Marketplace

A modern, SSR-first Finnish car marketplace built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**. Inspired by the complete feature set of Nettiauto.com, redesigned from the ground up with a clean Nordic editorial aesthetic, native Finnish/Finland-Swedish/English localization, and technical SEO.

---

## Key Features

### Trilingual Support (`FI` / `SV` / `EN`)
- Full localization in **Finnish (`fi`)**, **Finland-Swedish (`sv`)**, and **English (`en`)** under `/[locale]/...`.
- Automatic locale negotiation via [src/proxy.ts](src/proxy.ts) using the `NEXT_LOCALE` cookie and `Accept-Language` header.
- Language switcher in the header that preserves the current route and active search query parameters.

### SSR-First Search, Filtering & SEO
- **Server-Side Rendered Search** (`/[locale]/cars`): All filters (`make`, `model`, `minPrice`, `maxPrice`, `minYear`, `maxYear`, `maxMileage`, `fuel`, `bodyType`, `transmission`, `drivetrain`, `region`, `sellerType`, `color`, `vatDeductible`, `twoSetsOfTires`, `sort`) synchronize with URL query parameters and render full HTML on the server.
- **Structured Data (JSON-LD)**: `WebSite` with `SearchAction`, `ItemList`, `BreadcrumbList`, and `Car` + `Offer` schemas across listing and detail pages.
- **Crawlability & Alternates**: Dynamic `generateMetadata` with `hreflang` (`fi`, `sv`, `en`, `x-default`), OpenGraph tags, [src/app/sitemap.ts](src/app/sitemap.ts), and [src/app/robots.ts](src/app/robots.ts).

### Marketplace Workflows
- **Homepage Quick Search**: Cascading Make/Model selector, powertrain & body style shortcuts, region (`maakunta`) filter, and live matching vehicle count.
- **Vehicle Detail Page (`/[locale]/cars/[slug]`)**:
  - Multi-photo gallery with full-screen lightbox.
  - Finnish registration plate (`FIN`) badge and Traficom-aligned specs (next inspection date, CO₂ emissions, annual vehicle tax, WLTP range, DC fast-charging power, towing capacity).
  - Categorized equipment (`Nordic & Winter`, `Safety`, `Comfort`, `Tech`).
  - Interactive **Financing Calculator** (down payment, 12–72 month term, balloon residual, APR).
  - Direct seller inquiry, phone reveal, test-drive request, and trade-in plate input.
- **Sell Your Car Wizard (`/[locale]/sell`)**: 5-step listing flow with Finnish license plate lookup (`/api/plate-lookup` — sample plates: `FIN-2024`, `EV-900`, `VOL-450`), market price recommendation, photo selection/upload, preview, and publishing via `POST /api/cars`.
- **Car Price Valuation (`/[locale]/valuation`)**: Finnish market price range and estimated dealer trade-in offer calculator.
- **Verified Dealers (`/[locale]/dealers`)**: Dealership directory verified with Finnish Business IDs (`Y-tunnus`).
- **Favorites & Side-by-Side Comparison (`/[locale]/favorites`, `/[locale]/compare`)**: Persistent watchlist, saved search alerts, and up-to-3 vehicle comparison table.

---

## Tech Stack

- **Framework**: Next.js 16.4.6 (App Router, Turbopack)
- **Language**: TypeScript 5, React 19
- **Styling**: Tailwind CSS v4 (`@tailwindcss/turbopack`)
- **Typography**: `Plus Jakarta Sans`, `Inter`, `JetBrains Mono` via `next/font/google`
- **Icons**: `lucide-react`

---

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Type-check, lint, and build for production
npx next typegen && npx tsc --noEmit && npm run lint && npm run build

# Start production server
npm start
```

Open `http://localhost:3000` (automatically redirects to `/fi`).

---

## Project Structure

```text
src/
├── proxy.ts                     # Locale negotiation & root redirect
├── app/
│   ├── robots.ts                # robots.txt generator
│   ├── sitemap.ts               # Localized XML sitemap
│   ├── globals.css              # Nordic theme tokens & utility styles
│   ├── api/
│   │   ├── cars/route.ts        # GET search & POST new listing
│   │   └── plate-lookup/route.ts# Simulated Finnish plate lookup
│   └── [locale]/                # fi | sv | en localized routes
│       ├── layout.tsx
│       ├── page.tsx             # Marketplace homepage
│       ├── cars/                # SSR search & car detail pages
│       ├── sell/                # 5-step sell car wizard
│       ├── valuation/           # Market valuation calculator
│       ├── dealers/             # Verified Finnish dealerships
│       ├── favorites/           # Saved cars & search alerts
│       └── compare/             # Side-by-side comparison
├── components/                  # Interactive UI components
└── lib/
    ├── data/                    # Types, vehicles, dealers & search engine
    ├── i18n/                    # FI, SV, EN dictionaries & formatters
    └── seo.ts                   # Metadata & JSON-LD schema builders
```
