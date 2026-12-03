import "server-only";
import {
  ListingStatus,
  UserRole,
  type Prisma,
  type CarListing as PrismaCarListing,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  BodyTypeKey,
  CarListing,
  ColorKey,
  Dealer,
  DrivetrainKey,
  EquipmentGroups,
  FuelKey,
  ListingStatusKey,
  SearchFilters,
  SellerTypeKey,
  TransmissionKey,
} from "./types";
import type { PlateLookupResult } from "./cars";
import { mapTraficomRowToNormalized } from "@/lib/traficom/mappers";
import { deleteCarImagesFromR2 } from "@/lib/r2";

function mapDbCarToListing(row: PrismaCarListing): CarListing {
  return {
    id: row.id,
    slug: row.slug,
    plate: row.plate,
    make: row.make,
    model: row.model,
    trim: row.trim,
    year: row.year,
    priceEur: row.priceEur,
    monthlyFromEur: row.monthlyFromEur,
    mileageKm: row.mileageKm,
    fuel: row.fuel as FuelKey,
    transmission: row.transmission as TransmissionKey,
    drivetrain: row.drivetrain as DrivetrainKey,
    bodyType: row.bodyType as BodyTypeKey,
    engineSizeLiters: row.engineSizeLiters ?? undefined,
    displacementCc: row.displacementCc ?? undefined,
    powerKw: row.powerKw,
    powerHp: row.powerHp,
    batteryKwh: row.batteryKwh ?? undefined,
    wltpRangeKm: row.wltpRangeKm ?? undefined,
    dcChargeKw: row.dcChargeKw ?? undefined,
    co2Gkm: row.co2Gkm,
    annualTaxEur: row.annualTaxEur,
    consumption: row.consumption,
    color: row.color as ColorKey,
    doors: row.doors,
    seats: row.seats,
    nextInspection: row.nextInspection,
    registrationDate: row.registrationDate,
    firstRegistrationDate: row.firstRegistrationDate ?? undefined,
    ownersCount: row.ownersCount,
    vatDeductible: row.vatDeductible,
    twoSetsOfTires: row.twoSetsOfTires,
    serviceBook: row.serviceBook,
    towingKg: row.towingKg,
    trunkLiters: row.trunkLiters,
    curbWeightKg: row.curbWeightKg ?? undefined,
    grossWeightKg: row.grossWeightKg ?? undefined,
    lengthMm: row.lengthMm ?? undefined,
    widthMm: row.widthMm ?? undefined,
    heightMm: row.heightMm ?? undefined,
    jarnro: row.jarnro ?? undefined,
    vinPrefix: row.vinPrefix ?? undefined,
    vehicleClass: row.vehicleClass ?? undefined,
    municipalityCode: row.municipalityCode ?? undefined,
    locationCity: row.locationCity,
    region: row.region,
    sellerType: row.sellerType as SellerTypeKey,
    sellerName: row.sellerName,
    ownerId: row.ownerId ?? undefined,
    dealerId: row.dealerId ?? undefined,
    dealerRating: row.dealerRating ?? undefined,
    dealerYId: row.dealerYId ?? undefined,
    phone: row.phone,
    email: row.email,
    images: row.images,
    featured: row.featured,
    badge: (row.badge ?? undefined) as CarListing["badge"],
    status: row.status as ListingStatusKey,
    moderationNote: row.moderationNote,
    reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    highlights: row.highlightsJson as CarListing["highlights"],
    equipment: row.equipmentJson as unknown as EquipmentGroups,
    description: row.descriptionJson as CarListing["description"],
  };
}

export async function getAllCarsFromDb(): Promise<CarListing[]> {
  const rows = await prisma.carListing.findMany({
    where: { status: ListingStatus.APPROVED },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(mapDbCarToListing);
}

export async function queryCarsFromDb(
  filters: SearchFilters
): Promise<CarListing[]> {
  const where: Prisma.CarListingWhereInput = {
    status: ListingStatus.APPROVED,
  };

  const query = filters.q?.trim();
  if (query) {
    where.OR = [
      { make: { contains: query, mode: "insensitive" } },
      { model: { contains: query, mode: "insensitive" } },
      { trim: { contains: query, mode: "insensitive" } },
      { plate: { contains: query, mode: "insensitive" } },
      { locationCity: { contains: query, mode: "insensitive" } },
      { region: { contains: query, mode: "insensitive" } },
    ];
  }

  if (filters.make) {
    where.make = { equals: filters.make, mode: "insensitive" };
  }
  if (filters.model) {
    where.model = { equals: filters.model, mode: "insensitive" };
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.priceEur = {
      ...(filters.minPrice !== undefined ? { gte: filters.minPrice } : {}),
      ...(filters.maxPrice !== undefined ? { lte: filters.maxPrice } : {}),
    };
  }
  if (filters.minYear !== undefined || filters.maxYear !== undefined) {
    where.year = {
      ...(filters.minYear !== undefined ? { gte: filters.minYear } : {}),
      ...(filters.maxYear !== undefined ? { lte: filters.maxYear } : {}),
    };
  }
  if (filters.minMileage !== undefined || filters.maxMileage !== undefined) {
    where.mileageKm = {
      ...(filters.minMileage !== undefined ? { gte: filters.minMileage } : {}),
      ...(filters.maxMileage !== undefined ? { lte: filters.maxMileage } : {}),
    };
  }
  if (filters.minEngineSize !== undefined || filters.maxEngineSize !== undefined) {
    where.engineSizeLiters = {
      ...(filters.minEngineSize !== undefined
        ? { gte: filters.minEngineSize }
        : {}),
      ...(filters.maxEngineSize !== undefined
        ? { lte: filters.maxEngineSize }
        : {}),
    };
  }
  if (filters.fuel) where.fuel = filters.fuel;
  if (filters.transmission) where.transmission = filters.transmission;
  if (filters.drivetrain) where.drivetrain = filters.drivetrain;
  if (filters.bodyType) where.bodyType = filters.bodyType;
  if (filters.sellerType) where.sellerType = filters.sellerType;
  if (filters.region) where.region = filters.region;
  if (filters.color) where.color = filters.color;
  if (filters.vatDeductible) where.vatDeductible = true;
  if (filters.twoSetsOfTires) where.twoSetsOfTires = true;

  let orderBy: Prisma.CarListingOrderByWithRelationInput[] = [
    { createdAt: "desc" },
  ];
  switch (filters.sort) {
    case "price_asc":
      orderBy = [{ priceEur: "asc" }];
      break;
    case "price_desc":
      orderBy = [{ priceEur: "desc" }];
      break;
    case "mileage_asc":
      orderBy = [{ mileageKm: "asc" }];
      break;
    case "year_desc":
      orderBy = [{ year: "desc" }, { priceEur: "desc" }];
      break;
    case "newest":
    default:
      orderBy = [{ createdAt: "desc" }];
      break;
  }

  const rows = await prisma.carListing.findMany({ where, orderBy });
  return rows.map(mapDbCarToListing);
}

export async function getCarBySlugFromDb(
  slug: string,
  viewer?: { userId?: string; isAdmin?: boolean }
): Promise<CarListing | undefined> {
  const row = await prisma.carListing.findFirst({
    where: {
      OR: [{ slug }, { id: slug }],
    },
  });
  if (!row) return undefined;

  if (row.status !== ListingStatus.APPROVED) {
    const canViewUnapproved =
      Boolean(viewer?.isAdmin) ||
      Boolean(viewer?.userId && row.ownerId === viewer.userId);
    if (!canViewUnapproved) return undefined;
  }

  return mapDbCarToListing(row);
}

export async function getCarsByIdsFromDb(ids: string[]): Promise<CarListing[]> {
  if (ids.length === 0) return [];
  const rows = await prisma.carListing.findMany({
    where: {
      status: ListingStatus.APPROVED,
      OR: [{ id: { in: ids } }, { slug: { in: ids } }],
    },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(mapDbCarToListing);
}

export async function getSimilarCarsFromDb(
  car: CarListing,
  limit = 3
): Promise<CarListing[]> {
  const candidates = await prisma.carListing.findMany({
    where: {
      id: { not: car.id },
      status: ListingStatus.APPROVED,
      OR: [
        { make: car.make },
        { fuel: car.fuel },
        { bodyType: car.bodyType },
      ],
    },
    take: 12,
  });

  return candidates
    .map(mapDbCarToListing)
    .sort((a, b) => {
      const scoreA =
        (a.make === car.make ? 3 : 0) +
        (a.fuel === car.fuel ? 2 : 0) +
        (a.bodyType === car.bodyType ? 2 : 0);
      const scoreB =
        (b.make === car.make ? 3 : 0) +
        (b.fuel === car.fuel ? 2 : 0) +
        (b.bodyType === car.bodyType ? 2 : 0);
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export interface CreateCarInput {
  plate: string;
  make: string;
  model: string;
  trim?: string;
  year: number;
  priceEur: number;
  mileageKm: number;
  fuel: FuelKey;
  transmission: TransmissionKey;
  drivetrain: DrivetrainKey;
  bodyType: BodyTypeKey;
  engineSizeLiters?: number;
  displacementCc?: number;
  powerKw: number;
  powerHp: number;
  batteryKwh?: number;
  wltpRangeKm?: number;
  dcChargeKw?: number;
  co2Gkm?: number;
  annualTaxEur?: number;
  consumption?: string;
  color: ColorKey;
  doors?: number;
  seats?: number;
  nextInspection?: string;
  registrationDate?: string;
  firstRegistrationDate?: string;
  ownersCount?: number;
  vatDeductible?: boolean;
  twoSetsOfTires?: boolean;
  serviceBook?: boolean;
  towingKg?: number;
  trunkLiters?: number;
  curbWeightKg?: number;
  grossWeightKg?: number;
  lengthMm?: number;
  widthMm?: number;
  heightMm?: number;
  jarnro?: number;
  vinPrefix?: string;
  vehicleClass?: string;
  municipalityCode?: string;
  locationCity: string;
  region: string;
  sellerType: SellerTypeKey;
  sellerName: string;
  ownerId?: string;
  dealerId?: string;
  dealerYId?: string;
  phone: string;
  email: string;
  images?: string[];
  highlights?: string[];
  nordicEquipment?: string[];
  description?: string;
}

export async function createCarInDb(input: CreateCarInput): Promise<CarListing> {
  const baseSlug = `${input.make}-${input.model}-${input.year}-${input.locationCity}-${Date.now()
    .toString()
    .slice(-5)}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const isElectric = input.fuel === "electric";
  const resolvedEngineLiters = isElectric
    ? null
    : input.engineSizeLiters ??
      (input.displacementCc ? Math.round(input.displacementCc / 100) / 10 : null);
  const resolvedDisplacementCc = isElectric
    ? null
    : input.displacementCc ??
      (input.engineSizeLiters ? Math.round(input.engineSizeLiters * 1000) : null);

  const row = await prisma.carListing.create({
    data: {
      slug: baseSlug,
      plate: input.plate.trim().toUpperCase(),
      make: input.make.trim(),
      model: input.model.trim(),
      trim: (input.trim || "Standard").trim(),
      year: input.year,
      priceEur: input.priceEur,
      monthlyFromEur: Math.max(
        99,
        Math.round((input.priceEur * 0.8) / 60 + 25)
      ),
      mileageKm: input.mileageKm,
      fuel: input.fuel,
      transmission: input.transmission,
      drivetrain: input.drivetrain,
      bodyType: input.bodyType,
      engineSizeLiters: resolvedEngineLiters,
      displacementCc: resolvedDisplacementCc,
      powerKw: input.powerKw,
      powerHp: input.powerHp,
      batteryKwh: input.batteryKwh ?? null,
      wltpRangeKm: input.wltpRangeKm ?? null,
      dcChargeKw: input.dcChargeKw ?? null,
      co2Gkm: isElectric ? 0 : input.co2Gkm ?? 115,
      annualTaxEur: input.annualTaxEur ?? (isElectric ? 180 : 210),
      consumption:
        input.consumption ||
        (isElectric ? "17,0 kWh/100 km" : "5,5 l/100 km"),
      color: input.color,
      doors: input.doors ?? 5,
      seats: input.seats ?? 5,
      nextInspection: input.nextInspection || "06/2027",
      registrationDate: input.registrationDate || `01/${input.year}`,
      firstRegistrationDate: input.firstRegistrationDate ?? null,
      ownersCount: input.ownersCount ?? 1,
      vatDeductible: Boolean(input.vatDeductible),
      twoSetsOfTires: input.twoSetsOfTires !== false,
      serviceBook: input.serviceBook !== false,
      towingKg: input.towingKg ?? 1500,
      trunkLiters: input.trunkLiters ?? 460,
      curbWeightKg: input.curbWeightKg ?? null,
      grossWeightKg: input.grossWeightKg ?? null,
      lengthMm: input.lengthMm ?? null,
      widthMm: input.widthMm ?? null,
      heightMm: input.heightMm ?? null,
      jarnro: input.jarnro ?? null,
      vinPrefix: input.vinPrefix?.trim().toUpperCase() || null,
      vehicleClass: input.vehicleClass?.trim().toUpperCase() || "M1",
      municipalityCode: input.municipalityCode?.trim() || null,
      locationCity: input.locationCity.trim(),
      region: input.region.trim(),
      sellerType: input.sellerType,
      sellerName: input.sellerName.trim(),
      ownerId: input.ownerId ?? null,
      dealerId: input.dealerId ?? null,
      dealerYId: input.dealerYId ?? null,
      phone: input.phone.trim(),
      email: input.email.trim(),
      images:
        input.images && input.images.length > 0
          ? input.images
          : ["/cars/suv-harbor.jpg", "/cars/interior-nordic.jpg"],
      featured: false,
      badge: "new",
      status: ListingStatus.PENDING,
      highlightsJson: {
        fi:
          input.highlights && input.highlights.length > 0
            ? input.highlights
            : ["Suomi-auto", "Täysi huoltohistoria", "Kahdet renkaat"],
        sv: ["Finsksåld", "Fullständig servicehistorik", "Två däckuppsättningar"],
        en: ["Finnish registration", "Full service book", "Two sets of tires"],
      },
      equipmentJson: {
        nordic:
          input.nordicEquipment && input.nordicEquipment.length > 0
            ? input.nordicEquipment
            : ["Esilämmitys", "Kahdet renkaat"],
        safety: ["Vakionopeudensäädin", "Kaistavahti"],
        comfort: ["Automaatti-ilmastointi", "Istuinlämmittimet"],
        tech: ["Apple CarPlay / Android Auto", "Bluetooth"],
      },
      descriptionJson: {
        fi: input.description || "Siistikuntoinen Suomi-auto valmiina ajoon.",
        sv: input.description || "Välvårdad bil redo för leverans.",
        en:
          input.description ||
          "Well-maintained vehicle ready for immediate handover.",
      },
    },
  });

  return mapDbCarToListing(row);
}

export async function updateCarInDb(
  slug: string,
  patch: Partial<{
    priceEur: number;
    mileageKm: number;
    trim: string;
    nextInspection: string;
    badge: string | null;
    featured: boolean;
  }>
): Promise<CarListing | null> {
  const existing = await prisma.carListing.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
  });
  if (!existing) return null;

  const updated = await prisma.carListing.update({
    where: { id: existing.id },
    data: {
      ...(patch.priceEur !== undefined
        ? {
            priceEur: patch.priceEur,
            monthlyFromEur: Math.max(
              99,
              Math.round((patch.priceEur * 0.8) / 60 + 25)
            ),
          }
        : {}),
      ...(patch.mileageKm !== undefined ? { mileageKm: patch.mileageKm } : {}),
      ...(patch.trim !== undefined ? { trim: patch.trim } : {}),
      ...(patch.nextInspection !== undefined
        ? { nextInspection: patch.nextInspection }
        : {}),
      ...(patch.badge !== undefined ? { badge: patch.badge } : {}),
      ...(patch.featured !== undefined ? { featured: patch.featured } : {}),
    },
  });

  return mapDbCarToListing(updated);
}

export async function deleteCarFromDb(slug: string): Promise<boolean> {
  const existing = await prisma.carListing.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
  });
  if (!existing) return false;
  await prisma.carListing.delete({ where: { id: existing.id } });
  void deleteCarImagesFromR2(existing.images);
  return true;
}

export interface DealerWithCount extends Dealer {
  activeListings: number;
}

export async function getDealersFromDb(
  region?: string
): Promise<DealerWithCount[]> {
  const rows = await prisma.dealer.findMany({
    where: region ? { region } : undefined,
    include: {
      _count: {
        select: {
          cars: {
            where: { status: ListingStatus.APPROVED },
          },
        },
      },
    },
    orderBy: { rating: "desc" },
  });

  return rows.map((d) => ({
    id: d.id,
    name: d.name,
    city: d.city,
    region: d.region,
    yId: d.yId,
    rating: d.rating,
    reviewCount: d.reviewCount,
    verified: d.verified,
    phone: d.phone,
    email: d.email,
    address: d.address,
    hours: d.hours,
    specialty: {
      fi: d.specialtyFi,
      sv: d.specialtySv,
      en: d.specialtyEn,
    },
    activeListings: d._count.cars,
  }));
}

export async function lookupPlateFromDb(
  rawPlate: string,
  rawVin?: string,
  rawJarnro?: number
): Promise<PlateLookupResult> {
  const plate = rawPlate.trim().toUpperCase();
  const vinCandidate = (rawVin ?? (plate.length >= 10 && !plate.includes("-") ? plate : ""))
    .trim()
    .toUpperCase();
  const vinPrefix10 = vinCandidate ? vinCandidate.slice(0, 10) : "";

  if (plate) {
    const registryHit = await prisma.plateRegistry.findUnique({
      where: { plate },
    });

    if (registryHit) {
      return {
        found: true,
        plate,
        jarnro: registryHit.jarnro ?? undefined,
        vinPrefix: registryHit.vinPrefix ?? undefined,
        vehicleClass: registryHit.vehicleClass,
        make: registryHit.make,
        model: registryHit.model,
        trim: registryHit.trim,
        year: registryHit.year,
        fuel: registryHit.fuel as FuelKey,
        transmission: registryHit.transmission as TransmissionKey,
        drivetrain: registryHit.drivetrain as DrivetrainKey,
        bodyType: registryHit.bodyType as BodyTypeKey,
        engineSizeLiters: registryHit.engineSizeLiters ?? undefined,
        displacementCc: registryHit.displacementCc ?? undefined,
        powerKw: registryHit.powerKw,
        powerHp: registryHit.powerHp,
        co2Gkm: registryHit.co2Gkm,
        doors: registryHit.doors ?? undefined,
        seats: registryHit.seats ?? undefined,
        curbWeightKg: registryHit.curbWeightKg ?? undefined,
        grossWeightKg: registryHit.grossWeightKg ?? undefined,
        towingKg: registryHit.towingKg ?? undefined,
        latestOdometerKm: registryHit.latestOdometerKm ?? undefined,
        firstRegistrationDate: registryHit.firstRegistrationDate ?? undefined,
        nextInspection: registryHit.nextInspection,
        color: registryHit.color as ColorKey,
        municipalityCode: registryHit.municipalityCode ?? undefined,
        source: registryHit.source,
        suggestedMinEur: registryHit.suggestedMinEur,
        suggestedMaxEur: registryHit.suggestedMaxEur,
      };
    }

    const existingCar = await prisma.carListing.findFirst({
      where: { plate },
    });

    if (existingCar) {
      return {
        found: true,
        plate,
        jarnro: existingCar.jarnro ?? undefined,
        vinPrefix: existingCar.vinPrefix ?? undefined,
        vehicleClass: existingCar.vehicleClass ?? undefined,
        make: existingCar.make,
        model: existingCar.model,
        trim: existingCar.trim,
        year: existingCar.year,
        fuel: existingCar.fuel as FuelKey,
        transmission: existingCar.transmission as TransmissionKey,
        drivetrain: existingCar.drivetrain as DrivetrainKey,
        bodyType: existingCar.bodyType as BodyTypeKey,
        engineSizeLiters: existingCar.engineSizeLiters ?? undefined,
        displacementCc: existingCar.displacementCc ?? undefined,
        powerKw: existingCar.powerKw,
        powerHp: existingCar.powerHp,
        co2Gkm: existingCar.co2Gkm,
        doors: existingCar.doors,
        seats: existingCar.seats,
        curbWeightKg: existingCar.curbWeightKg ?? undefined,
        grossWeightKg: existingCar.grossWeightKg ?? undefined,
        towingKg: existingCar.towingKg,
        firstRegistrationDate: existingCar.firstRegistrationDate ?? undefined,
        nextInspection: existingCar.nextInspection,
        color: existingCar.color as ColorKey,
        municipalityCode: existingCar.municipalityCode ?? undefined,
        source: "listing",
        suggestedMinEur: Math.round((existingCar.priceEur * 0.94) / 100) * 100,
        suggestedMaxEur: Math.round((existingCar.priceEur * 1.06) / 100) * 100,
      };
    }
  }

  // Fallback to official Traficom Open Data extract table (`valmistenumero2` / `jarnro`)
  if (rawJarnro || vinPrefix10) {
    const traficomHit = rawJarnro
      ? await prisma.traficomVehicle.findUnique({ where: { jarnro: rawJarnro } })
      : await prisma.traficomVehicle.findFirst({
          where: { valmistenumero2: vinPrefix10 },
        });

    if (traficomHit) {
      const normalized = mapTraficomRowToNormalized(traficomHit);
      return {
        found: true,
        plate: plate || `TR-${traficomHit.jarnro}`,
        jarnro: normalized.jarnro ?? undefined,
        vinPrefix: normalized.vinPrefix ?? undefined,
        vehicleClass: normalized.vehicleClass,
        make: normalized.make,
        model: normalized.model,
        trim: normalized.trim,
        year: normalized.year,
        fuel: normalized.fuel,
        transmission: normalized.transmission,
        drivetrain: normalized.drivetrain,
        bodyType: normalized.bodyType,
        engineSizeLiters: normalized.engineSizeLiters ?? undefined,
        displacementCc: normalized.displacementCc ?? undefined,
        powerKw: normalized.powerKw,
        powerHp: normalized.powerHp,
        co2Gkm: normalized.co2Gkm,
        doors: normalized.doors ?? undefined,
        seats: normalized.seats ?? undefined,
        curbWeightKg: normalized.curbWeightKg ?? undefined,
        grossWeightKg: normalized.grossWeightKg ?? undefined,
        latestOdometerKm: normalized.latestOdometerKm ?? undefined,
        firstRegistrationDate: normalized.firstRegistrationDate ?? undefined,
        color: normalized.color,
        municipalityCode: normalized.municipalityCode ?? undefined,
        source: "traficom_extract",
      };
    }
  }

  return { found: false, plate };
}

export async function createInquiryInDb(input: {
  carId: string;
  type: "message" | "test_drive" | "financing";
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string;
  tradeInPlate?: string;
  message: string;
}) {
  return prisma.inquiry.create({
    data: {
      carId: input.carId,
      type: input.type,
      buyerName: input.buyerName.trim(),
      buyerEmail: input.buyerEmail.trim(),
      buyerPhone: input.buyerPhone?.trim() || null,
      tradeInPlate: input.tradeInPlate?.trim().toUpperCase() || null,
      message: input.message.trim(),
    },
  });
}

export async function computeValuationWithDb(params: {
  make: string;
  model: string;
  year: number;
  mileageKm: number;
  fuel: FuelKey;
  condition: "excellent" | "good" | "fair";
}) {
  const comparables = await prisma.carListing.findMany({
    where: {
      status: ListingStatus.APPROVED,
      make: { equals: params.make, mode: "insensitive" },
    },
    select: {
      priceEur: true,
      year: true,
      mileageKm: true,
      model: true,
    },
  });

  const brandPremium =
    params.make === "Porsche" ||
    params.make === "Mercedes-Benz" ||
    params.make === "BMW" ||
    params.make === "Audi"
      ? 1.15
      : params.make === "Volvo" ||
        params.make === "Polestar" ||
        params.make === "Tesla"
      ? 1.1
      : 0.96;

  const fuelBonus =
    params.fuel === "electric"
      ? 3200
      : params.fuel === "plugin_hybrid"
      ? 2400
      : params.fuel === "hybrid"
      ? 1500
      : 0;

  const conditionMult =
    params.condition === "excellent"
      ? 1.07
      : params.condition === "fair"
      ? 0.87
      : 1.0;

  const age = Math.max(0, 2026 - params.year);
  let raw =
    (47000 * brandPremium +
      fuelBonus -
      age * 3400 -
      (params.mileageKm / 1000) * 125) *
    conditionMult;

  if (comparables.length > 0) {
    const modelMatches = comparables.filter(
      (c) => c.model.toLowerCase() === params.model.toLowerCase()
    );
    const sample = modelMatches.length > 0 ? modelMatches : comparables;
    const avgPrice =
      sample.reduce((sum, item) => sum + item.priceEur, 0) / sample.length;
    const avgMileage =
      sample.reduce((sum, item) => sum + item.mileageKm, 0) / sample.length;
    const avgYear =
      sample.reduce((sum, item) => sum + item.year, 0) / sample.length;
    const adjustedSample =
      (avgPrice +
        (params.year - avgYear) * 2900 -
        ((params.mileageKm - avgMileage) / 1000) * 110) *
      conditionMult;
    raw = raw * 0.4 + adjustedSample * 0.6;
  }

  const median = Math.max(3800, Math.round(raw / 100) * 100);
  const min = Math.max(3000, Math.round((median * 0.93) / 100) * 100);
  const max = Math.round((median * 1.07) / 100) * 100;
  const tradeIn = Math.round((median * 0.84) / 100) * 100;

  return {
    median,
    min,
    max,
    tradeIn,
    comparablesCount: comparables.length,
  };
}

export async function getCarOwnerBySlug(
  slug: string
): Promise<{ id: string; ownerId: string | null } | null> {
  return prisma.carListing.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    select: { id: true, ownerId: true },
  });
}

export interface DashboardInquiry {
  id: string;
  carId: string;
  carSlug: string;
  carTitle: string;
  type: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string | null;
  tradeInPlate: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
}

async function getOwnedCarIds(userId: string): Promise<string[]> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, dealerId: true, role: true },
  });

  const rows = await prisma.carListing.findMany({
    where:
      user?.role === "COMPANY" && user.dealerId
        ? { OR: [{ ownerId: userId }, { dealerId: user.dealerId }] }
        : { ownerId: userId },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

export async function getUnreadInquiriesCountForUser(
  userId: string
): Promise<number> {
  const carIds = await getOwnedCarIds(userId);
  if (carIds.length === 0) return 0;
  return prisma.inquiry.count({
    where: {
      carId: { in: carIds },
      isRead: false,
    },
  });
}

export async function markInquiriesReadForUser(
  userId: string,
  inquiryId?: string
): Promise<number> {
  const carIds = await getOwnedCarIds(userId);
  if (carIds.length === 0) return 0;

  const result = await prisma.inquiry.updateMany({
    where: {
      carId: { in: carIds },
      ...(inquiryId ? { id: inquiryId } : { isRead: false }),
    },
    data: { isRead: true },
  });
  return result.count;
}

export async function getDashboardDataForUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, dealerId: true, role: true },
  });

  const carRows = await prisma.carListing.findMany({
    where:
      user?.role === "COMPANY" && user.dealerId
        ? { OR: [{ ownerId: userId }, { dealerId: user.dealerId }] }
        : { ownerId: userId },
    orderBy: { createdAt: "desc" },
  });

  const cars = carRows.map(mapDbCarToListing);
  const carIds = cars.map((c) => c.id);

  const inquiryRows =
    carIds.length > 0
      ? await prisma.inquiry.findMany({
          where: { carId: { in: carIds } },
          include: {
            car: {
              select: { slug: true, make: true, model: true, year: true },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 50,
        })
      : [];

  const inquiries: DashboardInquiry[] = inquiryRows.map((row) => ({
    id: row.id,
    carId: row.carId,
    carSlug: row.car.slug,
    carTitle: `${row.car.make} ${row.car.model} (${row.car.year})`,
    type: row.type,
    buyerName: row.buyerName,
    buyerEmail: row.buyerEmail,
    buyerPhone: row.buyerPhone,
    tradeInPlate: row.tradeInPlate,
    message: row.message,
    isRead: row.isRead,
    createdAt: row.createdAt.toISOString(),
  }));

  return {
    cars,
    inquiries,
    stats: {
      totalListings: cars.length,
      approvedListingsCount: cars.filter((c) => c.status === "APPROVED").length,
      pendingListingsCount: cars.filter((c) => c.status === "PENDING").length,
      totalValueEur: cars.reduce((sum, c) => sum + c.priceEur, 0),
      inquiriesCount: inquiries.length,
      unreadInquiriesCount: inquiries.filter((i) => !i.isRead).length,
      vatDeductibleCount: cars.filter((c) => c.vatDeductible).length,
    },
  };
}

export interface AdminUserItem {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
  city: string | null;
  region: string | null;
  companyName: string | null;
  businessId: string | null;
  verified: boolean;
  listingsCount: number;
  createdAt: string;
}

export async function getAdminOverviewFromDb() {
  const [carRows, userRows, dealerRows, inquiryRows] = await Promise.all([
    prisma.carListing.findMany({
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            companyName: true,
          },
        },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
    prisma.user.findMany({
      include: {
        _count: { select: { cars: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.dealer.findMany({
      include: {
        _count: { select: { cars: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.inquiry.findMany({
      include: {
        car: {
          select: { slug: true, make: true, model: true, year: true, sellerName: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
  ]);

  const listings = carRows.map((row) => ({
    ...mapDbCarToListing(row),
    ownerAccount: row.owner
      ? {
          id: row.owner.id,
          name: row.owner.name,
          email: row.owner.email,
          role: row.owner.role,
          companyName: row.owner.companyName,
        }
      : null,
  }));

  const users: AdminUserItem[] = userRows.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone,
    role: u.role,
    city: u.city,
    region: u.region,
    companyName: u.companyName,
    businessId: u.businessId,
    verified: u.verified,
    listingsCount: u._count.cars,
    createdAt: u.createdAt.toISOString(),
  }));

  const dealers = dealerRows.map((d) => ({
    id: d.id,
    name: d.name,
    city: d.city,
    region: d.region,
    yId: d.yId,
    rating: d.rating,
    verified: d.verified,
    phone: d.phone,
    email: d.email,
    listingsCount: d._count.cars,
  }));

  const inquiries = inquiryRows.map((inq) => ({
    id: inq.id,
    carId: inq.carId,
    carSlug: inq.car.slug,
    carTitle: `${inq.car.make} ${inq.car.model} (${inq.car.year})`,
    sellerName: inq.car.sellerName,
    type: inq.type,
    buyerName: inq.buyerName,
    buyerEmail: inq.buyerEmail,
    buyerPhone: inq.buyerPhone,
    tradeInPlate: inq.tradeInPlate,
    message: inq.message,
    isRead: inq.isRead,
    createdAt: inq.createdAt.toISOString(),
  }));

  return {
    stats: {
      pendingCount: listings.filter((c) => c.status === "PENDING").length,
      approvedCount: listings.filter((c) => c.status === "APPROVED").length,
      rejectedCount: listings.filter((c) => c.status === "REJECTED").length,
      totalListingsCount: listings.length,
      totalUsersCount: users.length,
      normalSellersCount: users.filter((u) => u.role === "NORMAL_SELLER").length,
      companiesCount: users.filter((u) => u.role === "COMPANY").length,
      dealersCount: dealers.length,
      inquiriesCount: inquiries.length,
      totalApprovedMarketValueEur: listings
        .filter((c) => c.status === "APPROVED")
        .reduce((sum, c) => sum + c.priceEur, 0),
    },
    listings,
    users,
    dealers,
    inquiries,
  };
}

export async function moderateCarInDb(
  idOrSlug: string,
  adminId: string,
  patch: {
    status?: ListingStatusKey;
    moderationNote?: string | null;
    featured?: boolean;
    badge?: string | null;
  }
): Promise<CarListing | null> {
  const existing = await prisma.carListing.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
  });
  if (!existing) return null;

  const updated = await prisma.carListing.update({
    where: { id: existing.id },
    data: {
      ...(patch.status !== undefined
        ? {
            status: patch.status as ListingStatus,
            reviewedAt: new Date(),
            reviewedById: adminId,
          }
        : {}),
      ...(patch.moderationNote !== undefined
        ? { moderationNote: patch.moderationNote }
        : {}),
      ...(patch.featured !== undefined ? { featured: patch.featured } : {}),
      ...(patch.badge !== undefined ? { badge: patch.badge } : {}),
    },
  });

  return mapDbCarToListing(updated);
}

export async function adminUpdateUserInDb(
  userId: string,
  patch: {
    verified?: boolean;
    role?: UserRole;
  }
) {
  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(patch.verified !== undefined ? { verified: patch.verified } : {}),
      ...(patch.role !== undefined ? { role: patch.role } : {}),
    },
  });

  if (updated.dealerId && patch.verified !== undefined) {
    await prisma.dealer.update({
      where: { id: updated.dealerId },
      data: { verified: patch.verified },
    });
  }

  return updated;
}
