import { NextRequest, NextResponse } from "next/server";
import { getPlateLookupData } from "@/lib/data/cars";

export async function GET(request: NextRequest) {
  const plate = request.nextUrl.searchParams.get("plate") ?? "";
  if (!plate.trim()) {
    return NextResponse.json({ error: "Plate required" }, { status: 400 });
  }
  const result = getPlateLookupData(plate);
  return NextResponse.json(result);
}
