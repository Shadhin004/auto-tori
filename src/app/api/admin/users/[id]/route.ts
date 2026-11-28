import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { getSessionUser, toSafeUser } from "@/lib/auth";
import { adminUpdateUserInDb } from "@/lib/data/cars-db";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionUser();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (admin.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const nextRole =
      body.role === "NORMAL_SELLER" ||
      body.role === "COMPANY" ||
      body.role === "ADMIN"
        ? (body.role as UserRole)
        : undefined;

    if (id === admin.id && nextRole && nextRole !== "ADMIN") {
      return NextResponse.json(
        { error: "Cannot demote your own active admin account" },
        { status: 400 }
      );
    }

    const updated = await adminUpdateUserInDb(id, {
      ...(body.verified !== undefined
        ? { verified: Boolean(body.verified) }
        : {}),
      ...(nextRole !== undefined ? { role: nextRole } : {}),
    });

    return NextResponse.json({ user: toSafeUser(updated) });
  } catch (error) {
    console.error("PATCH /api/admin/users/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 400 }
    );
  }
}
