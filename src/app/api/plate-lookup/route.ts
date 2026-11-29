import { NextRequest, NextResponse } from "next/server";
import { lookupPlateFromDb } from "@/lib/data/cars-db";

export async function GET(request: NextRequest) {
  const plate = request.nextUrl.searchParams.get("plate") ?? "";
  const vin = request.nextUrl.searchParams.get("vin") ?? "";
  const jarnroRaw = request.nextUrl.searchParams.get("jarnro");
  const jarnro = jarnroRaw ? Number(jarnroRaw) : undefined;

  if (!plate.trim() && !vin.trim() && !Number.isFinite(jarnro)) {
    return NextResponse.json(
      { error: "Plate, VIN, or jarnro required" },
      { status: 400 }
    );
  }
  try {
    const result = await lookupPlateFromDb(
      plate,
      vin,
      Number.isFinite(jarnro) ? jarnro : undefined
    );
    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/plate-lookup error:", error);
    return NextResponse.json(
      { error: "Plate lookup failed" },
      { status: 500 }
    );
  }
}
