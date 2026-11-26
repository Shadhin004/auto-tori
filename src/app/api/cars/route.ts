import { NextRequest, NextResponse } from "next/server";
import {
  addCarListing,
  parseSearchParamsToFilters,
  searchCars,
} from "@/lib/data/cars";
import type { CarListing } from "@/lib/data/types";

export async function GET(request: NextRequest) {
  const spObj: Record<string, string> = {};
  request.nextUrl.searchParams.forEach((value, key) => {
    spObj[key] = value;
  });
  const filters = parseSearchParamsToFilters(spObj);
  const cars = searchCars(filters);
  return NextResponse.json({ total: cars.length, cars });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const make = String(body.make || "").trim();
    const model = String(body.model || "").trim();
    const year = Number(body.year) || 2022;
    const priceEur = Number(body.priceEur) || 25000;
    const plate = String(body.plate || "FIN-999").trim().toUpperCase();

    if (!make || !model) {
      return NextResponse.json(
        { error: "Make and model are required" },
        { status: 400 }
      );
    }

    const id = `car-${Date.now()}`;
    const slugBase = `${make}-${model}-${year}-${body.locationCity || "suomi"}-${Date.now().toString().slice(-4)}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const newCar: CarListing = {
      id,
      slug: slugBase,
      plate,
      make,
      model,
      trim: String(body.trim || "Standard").trim(),
      year,
      priceEur,
      monthlyFromEur: Math.max(99, Math.round((priceEur * 0.8) / 60 + 25)),
      mileageKm: Number(body.mileageKm) || 45000,
      fuel: body.fuel || "electric",
      transmission: body.transmission || "automatic",
      drivetrain: body.drivetrain || "awd",
      bodyType: body.bodyType || "suv",
      powerKw: Number(body.powerKw) || 150,
      powerHp: Number(body.powerHp) || 204,
      batteryKwh: body.batteryKwh ? Number(body.batteryKwh) : undefined,
      wltpRangeKm: body.wltpRangeKm ? Number(body.wltpRangeKm) : undefined,
      co2Gkm: body.fuel === "electric" ? 0 : Number(body.co2Gkm ?? 110),
      annualTaxEur: Number(body.annualTaxEur ?? 180),
      consumption: String(body.consumption || "17,0 kWh/100 km"),
      color: body.color || "grey",
      doors: Number(body.doors) || 5,
      seats: Number(body.seats) || 5,
      nextInspection: String(body.nextInspection || "06/2027"),
      registrationDate: String(body.registrationDate || `01/${year}`),
      ownersCount: Number(body.ownersCount) || 1,
      vatDeductible: Boolean(body.vatDeductible),
      twoSetsOfTires: body.twoSetsOfTires !== false,
      serviceBook: body.serviceBook !== false,
      towingKg: Number(body.towingKg) || 1500,
      trunkLiters: Number(body.trunkLiters) || 460,
      locationCity: String(body.locationCity || "Helsinki").trim(),
      region: String(body.region || "Uusimaa").trim(),
      sellerType: body.sellerType === "dealer" ? "dealer" : "private",
      sellerName: String(body.sellerName || "Yksityinen myyjä").trim(),
      phone: String(body.phone || "+358 40 123 4567").trim(),
      email: String(body.email || "myyja@autotori.fi").trim(),
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ["/cars/suv-harbor.jpg", "/cars/interior-nordic.jpg"],
      featured: false,
      badge: "new",
      createdAt: new Date().toISOString(),
      highlights: {
        fi: Array.isArray(body.highlights) && body.highlights.length > 0
          ? body.highlights
          : ["Suomi-auto", "Täysi huoltohistoria", "Kahdet renkaat"],
        sv: ["Finsksåld", "Fullständig servicehistorik", "Två däckuppsättningar"],
        en: ["Finnish registration", "Full service book", "Two sets of tires"],
      },
      equipment: {
        nordic: Array.isArray(body.nordicEquipment) ? body.nordicEquipment : ["Esilämmitys", "Kahdet renkaat"],
        safety: ["Vakionopeudensäädin", "Kaistavahti"],
        comfort: ["Automaatti-ilmastointi", "Istuinlämmittimet"],
        tech: ["Apple CarPlay / Android Auto", "Bluetooth"],
      },
      description: {
        fi: String(body.description || "Siistikuntoinen Suomi-auto valmiina ajoon."),
        sv: String(body.description || "Välvårdad bil redo för leverans."),
        en: String(body.description || "Well-maintained vehicle ready for immediate handover."),
      },
    };

    addCarListing(newCar);
    return NextResponse.json({ car: newCar }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
