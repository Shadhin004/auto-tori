import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const [carsCount, dealersCount, inquiriesCount] = await Promise.all([
      prisma.carListing.count(),
      prisma.dealer.count(),
      prisma.inquiry.count(),
    ]);

    return NextResponse.json({
      status: "ok",
      database: "postgresql",
      counts: {
        cars: carsCount,
        dealers: dealersCount,
        inquiries: inquiriesCount,
      },
    });
  } catch (error) {
    console.error("Health check error:", error);
    return NextResponse.json(
      { status: "error", message: "Database connection failed" },
      { status: 500 }
    );
  }
}
