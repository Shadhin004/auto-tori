import { NextRequest, NextResponse } from "next/server";
import { getDealersFromDb } from "@/lib/data/cars-db";

export async function GET(request: NextRequest) {
  try {
    const region = request.nextUrl.searchParams.get("region") || undefined;
    const dealers = await getDealersFromDb(region);
    return NextResponse.json({ total: dealers.length, dealers });
  } catch (error) {
    console.error("GET /api/dealers error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dealers" },
      { status: 500 }
    );
  }
}
