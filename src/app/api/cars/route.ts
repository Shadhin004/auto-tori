import { NextRequest, NextResponse } from "next/server";
import { parseSearchParamsToFilters } from "@/lib/data/cars";
import { createCarInDb, queryCarsFromDb } from "@/lib/data/cars-db";
import { getSessionUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const spObj: Record<string, string> = {};
    request.nextUrl.searchParams.forEach((value, key) => {
      spObj[key] = value;
    });
    const filters = parseSearchParamsToFilters(spObj);
    const cars = await queryCarsFromDb(filters);
    return NextResponse.json({ total: cars.length, cars });
  } catch (error) {
    console.error("GET /api/cars error:", error);
    return NextResponse.json(
      { error: "Failed to query vehicles" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const make = String(body.make || "").trim();
    const model = String(body.model || "").trim();
    const parsedYear = Number(body.year);
    const parsedPriceEur = Number(body.priceEur);
    const parsedMileageKm =
      body.mileageKm !== undefined && body.mileageKm !== null && body.mileageKm !== ""
        ? Number(body.mileageKm)
        : NaN;
    const parsedPowerHp =
      body.powerHp !== undefined && body.powerHp !== null && body.powerHp !== ""
        ? Number(body.powerHp)
        : NaN;
    const parsedPowerKw =
      body.powerKw !== undefined && body.powerKw !== null && body.powerKw !== ""
        ? Number(body.powerKw)
        : Number.isFinite(parsedPowerHp)
        ? Math.round(parsedPowerHp * 0.735)
        : NaN;
    const plate = String(body.plate || "").trim().toUpperCase() || "FIN-2026";

    if (
      !make ||
      !model ||
      !Number.isFinite(parsedYear) ||
      parsedYear < 1950 ||
      !Number.isFinite(parsedPriceEur) ||
      parsedPriceEur <= 0 ||
      !Number.isFinite(parsedMileageKm) ||
      parsedMileageKm < 0 ||
      !body.fuel ||
      !body.transmission ||
      !body.drivetrain ||
      !body.bodyType
    ) {
      return NextResponse.json(
        { error: "Required vehicle specifications and price are missing" },
        { status: 400 }
      );
    }

    const year = Math.round(parsedYear);
    const priceEur = Math.round(parsedPriceEur);
    const mileageKm = Math.round(parsedMileageKm);
    const powerHp = Number.isFinite(parsedPowerHp) && parsedPowerHp > 0 ? Math.round(parsedPowerHp) : 150;
    const powerKw = Number.isFinite(parsedPowerKw) && parsedPowerKw > 0 ? Math.round(parsedPowerKw) : Math.round(powerHp * 0.735);

    const parsedEngineSize =
      body.engineSizeLiters !== undefined &&
      body.engineSizeLiters !== null &&
      body.engineSizeLiters !== ""
        ? Number(body.engineSizeLiters)
        : undefined;

    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { error: "Authentication required to publish a listing" },
        { status: 401 }
      );
    }

    const isCompany = sessionUser.role === "COMPANY";
    const resolvedSellerType = isCompany ? "dealer" : "private";

    const newCar = await createCarInDb({
      plate,
      make,
      model,
      trim: body.trim ? String(body.trim) : "Standard",
      year,
      priceEur,
      mileageKm,
      fuel: body.fuel,
      transmission: body.transmission,
      drivetrain: body.drivetrain,
      bodyType: body.bodyType,
      engineSizeLiters:
        parsedEngineSize !== undefined && Number.isFinite(parsedEngineSize)
          ? parsedEngineSize
          : undefined,
      displacementCc: body.displacementCc ? Number(body.displacementCc) : undefined,
      powerKw,
      powerHp,
      batteryKwh: body.batteryKwh ? Number(body.batteryKwh) : undefined,
      wltpRangeKm: body.wltpRangeKm ? Number(body.wltpRangeKm) : undefined,
      dcChargeKw: body.dcChargeKw ? Number(body.dcChargeKw) : undefined,
      co2Gkm: body.co2Gkm !== undefined ? Number(body.co2Gkm) : undefined,
      annualTaxEur:
        body.annualTaxEur !== undefined ? Number(body.annualTaxEur) : undefined,
      consumption: body.consumption ? String(body.consumption) : undefined,
      color: body.color || "grey",
      doors: body.doors ? Number(body.doors) : 5,
      seats: body.seats ? Number(body.seats) : 5,
      nextInspection: body.nextInspection
        ? String(body.nextInspection)
        : "06/2027",
      registrationDate: body.registrationDate
        ? String(body.registrationDate)
        : `01/${year}`,
      firstRegistrationDate: body.firstRegistrationDate
        ? String(body.firstRegistrationDate)
        : undefined,
      ownersCount: body.ownersCount ? Number(body.ownersCount) : 1,
      vatDeductible: Boolean(body.vatDeductible),
      twoSetsOfTires: body.twoSetsOfTires !== false,
      serviceBook: body.serviceBook !== false,
      towingKg: body.towingKg ? Number(body.towingKg) : 1500,
      trunkLiters: body.trunkLiters ? Number(body.trunkLiters) : 460,
      curbWeightKg: body.curbWeightKg ? Number(body.curbWeightKg) : undefined,
      grossWeightKg: body.grossWeightKg ? Number(body.grossWeightKg) : undefined,
      lengthMm: body.lengthMm ? Number(body.lengthMm) : undefined,
      widthMm: body.widthMm ? Number(body.widthMm) : undefined,
      heightMm: body.heightMm ? Number(body.heightMm) : undefined,
      jarnro: body.jarnro ? Number(body.jarnro) : undefined,
      vinPrefix: body.vinPrefix ? String(body.vinPrefix) : undefined,
      vehicleClass: body.vehicleClass ? String(body.vehicleClass) : undefined,
      municipalityCode: body.municipalityCode
        ? String(body.municipalityCode)
        : undefined,
      locationCity: String(
        body.locationCity || sessionUser.city || "Helsinki"
      ),
      region: String(body.region || sessionUser.region || "Uusimaa"),
      sellerType: resolvedSellerType,
      sellerName: String(
        body.sellerName ||
          (isCompany ? sessionUser.companyName : sessionUser.name) ||
          sessionUser.name
      ),
      ownerId: sessionUser.id,
      dealerId: isCompany ? sessionUser.dealerId ?? undefined : undefined,
      dealerYId: isCompany ? sessionUser.businessId ?? undefined : undefined,
      phone: String(body.phone || sessionUser.phone || "+358 40 123 4567"),
      email: String(body.email || sessionUser.email),
      images: Array.isArray(body.images) ? body.images : undefined,
      highlights: Array.isArray(body.highlights) ? body.highlights : undefined,
      nordicEquipment: Array.isArray(body.nordicEquipment)
        ? body.nordicEquipment
        : undefined,
      description: body.description ? String(body.description) : undefined,
    });

    return NextResponse.json({ car: newCar }, { status: 201 });
  } catch (error) {
    console.error("POST /api/cars error:", error);
    return NextResponse.json(
      { error: "Failed to create vehicle listing" },
      { status: 400 }
    );
  }
}
