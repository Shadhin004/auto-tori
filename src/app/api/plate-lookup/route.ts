import { NextRequest, NextResponse } from "next/server";
import { lookupPlateFromDb } from "@/lib/data/cars-db";

export async function GET(request: NextRequest) {
  const plate = request.nextUrl.searchParams.get("plate") ?? "";
  if (!plate.trim()) {
    return NextResponse.json({ error: "Plate required" }, { status: 400 });
  }
  try {
    const result = await lookupPlateFromDb(plate);
    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/plate-lookup error:", error);
    return NextResponse.json(
      { error: "Plate lookup failed" },
      { status: 500 }
    );
  }
}
