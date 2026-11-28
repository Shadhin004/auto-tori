import { NextRequest, NextResponse } from "next/server";
import { computeValuationWithDb } from "@/lib/data/cars-db";
import type { FuelKey } from "@/lib/data/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const make = String(body.make || "Volvo").trim();
    const model = String(body.model || "XC60").trim();
    const year = Number(body.year) || 2021;
    const mileageKm = Number(body.mileageKm) || 65000;
    const fuel = (body.fuel || "plugin_hybrid") as FuelKey;
    const condition =
      body.condition === "excellent" || body.condition === "fair"
        ? body.condition
        : "good";

    const estimate = await computeValuationWithDb({
      make,
      model,
      year,
      mileageKm,
      fuel,
      condition,
    });

    return NextResponse.json(estimate);
  } catch (error) {
    console.error("POST /api/valuation error:", error);
    return NextResponse.json(
      { error: "Failed to compute valuation" },
      { status: 500 }
    );
  }
}
