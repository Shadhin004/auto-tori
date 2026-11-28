import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  createInquiryInDb,
  markInquiriesReadForUser,
} from "@/lib/data/cars-db";

export async function GET(request: NextRequest) {
  const carId = request.nextUrl.searchParams.get("carId") || undefined;
  const inquiries = await prisma.inquiry.findMany({
    where: carId ? { carId } : undefined,
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ total: inquiries.length, inquiries });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const carId = String(body.carId || "").trim();
    const buyerName = String(body.buyerName || "").trim();
    const buyerEmail = String(body.buyerEmail || "").trim();
    const message = String(body.message || "").trim();

    if (!carId || !buyerName || !buyerEmail || !message) {
      return NextResponse.json(
        { error: "carId, buyerName, buyerEmail, and message are required" },
        { status: 400 }
      );
    }

    const carExists = await prisma.carListing.findUnique({
      where: { id: carId },
      select: { id: true },
    });
    if (!carExists) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    const type =
      body.type === "test_drive" || body.type === "financing"
        ? body.type
        : "message";

    const inquiry = await createInquiryInDb({
      carId,
      type,
      buyerName,
      buyerEmail,
      buyerPhone: body.buyerPhone ? String(body.buyerPhone) : undefined,
      tradeInPlate: body.tradeInPlate ? String(body.tradeInPlate) : undefined,
      message,
    });

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (error) {
    console.error("POST /api/inquiries error:", error);
    return NextResponse.json(
      { error: "Failed to save inquiry" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const inquiryId =
      typeof body.id === "string" && body.id.trim() ? body.id.trim() : undefined;
    const updatedCount = await markInquiriesReadForUser(user.id, inquiryId);
    return NextResponse.json({ updatedCount });
  } catch (error) {
    console.error("PATCH /api/inquiries error:", error);
    return NextResponse.json(
      { error: "Failed to update inquiries" },
      { status: 500 }
    );
  }
}
