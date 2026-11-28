import { NextRequest, NextResponse } from "next/server";
import {
  deleteCarFromDb,
  getCarBySlugFromDb,
  getCarOwnerBySlug,
  updateCarInDb,
} from "@/lib/data/cars-db";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const user = await getSessionUser();
  const car = await getCarBySlugFromDb(slug, {
    userId: user?.id,
    isAdmin: user?.role === "ADMIN",
  });
  if (!car) {
    return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
  }
  return NextResponse.json({ car });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const ownerInfo = await getCarOwnerBySlug(slug);
    if (!ownerInfo) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    if (ownerInfo.ownerId) {
      const user = await getSessionUser();
      if (!user || (user.id !== ownerInfo.ownerId && user.role !== "ADMIN")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const body = await request.json();
    const updated = await updateCarInDb(slug, {
      ...(body.priceEur !== undefined
        ? { priceEur: Number(body.priceEur) }
        : {}),
      ...(body.mileageKm !== undefined
        ? { mileageKm: Number(body.mileageKm) }
        : {}),
      ...(body.trim !== undefined ? { trim: String(body.trim) } : {}),
      ...(body.nextInspection !== undefined
        ? { nextInspection: String(body.nextInspection) }
        : {}),
      ...(body.badge !== undefined ? { badge: body.badge } : {}),
      ...(body.featured !== undefined
        ? { featured: Boolean(body.featured) }
        : {}),
    });

    return NextResponse.json({ car: updated });
  } catch (error) {
    console.error("PATCH /api/cars/[slug] error:", error);
    return NextResponse.json(
      { error: "Invalid update payload" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const ownerInfo = await getCarOwnerBySlug(slug);
  if (!ownerInfo) {
    return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
  }

  if (ownerInfo.ownerId) {
    const user = await getSessionUser();
    if (!user || (user.id !== ownerInfo.ownerId && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  await deleteCarFromDb(slug);
  return NextResponse.json({ deleted: true });
}
