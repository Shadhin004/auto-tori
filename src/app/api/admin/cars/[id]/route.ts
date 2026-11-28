import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { deleteCarFromDb, moderateCarInDb } from "@/lib/data/cars-db";
import type { ListingStatusKey } from "@/lib/data/types";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const status =
      body.status === "APPROVED" ||
      body.status === "REJECTED" ||
      body.status === "PENDING"
        ? (body.status as ListingStatusKey)
        : undefined;

    const updated = await moderateCarInDb(id, user.id, {
      ...(status !== undefined ? { status } : {}),
      ...(body.moderationNote !== undefined
        ? {
            moderationNote: body.moderationNote
              ? String(body.moderationNote).trim()
              : null,
          }
        : {}),
      ...(body.featured !== undefined
        ? { featured: Boolean(body.featured) }
        : {}),
      ...(body.badge !== undefined ? { badge: body.badge } : {}),
    });

    if (!updated) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }
    return NextResponse.json({ car: updated });
  } catch (error) {
    console.error("PATCH /api/admin/cars/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to moderate listing" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await params;
  const deleted = await deleteCarFromDb(id);
  if (!deleted) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
