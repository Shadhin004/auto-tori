import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, toSafeUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(request: NextRequest) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updated = await prisma.user.update({
      where: { id: sessionUser.id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.phone !== undefined
          ? { phone: body.phone ? String(body.phone).trim() : null }
          : {}),
        ...(body.city !== undefined
          ? { city: body.city ? String(body.city).trim() : null }
          : {}),
        ...(body.region !== undefined
          ? { region: body.region ? String(body.region).trim() : null }
          : {}),
        ...(sessionUser.role === "COMPANY" && body.companyName !== undefined
          ? {
              companyName: body.companyName
                ? String(body.companyName).trim()
                : null,
            }
          : {}),
        ...(sessionUser.role === "COMPANY" && body.businessId !== undefined
          ? {
              businessId: body.businessId
                ? String(body.businessId).trim()
                : null,
            }
          : {}),
        ...(sessionUser.role === "COMPANY" && body.companyAddress !== undefined
          ? {
              companyAddress: body.companyAddress
                ? String(body.companyAddress).trim()
                : null,
            }
          : {}),
        ...(sessionUser.role === "COMPANY" && body.companyHours !== undefined
          ? {
              companyHours: body.companyHours
                ? String(body.companyHours).trim()
                : null,
            }
          : {}),
        ...(sessionUser.role === "COMPANY" && body.companyWebsite !== undefined
          ? {
              companyWebsite: body.companyWebsite
                ? String(body.companyWebsite).trim()
                : null,
            }
          : {}),
      },
    });

    if (sessionUser.role === "COMPANY" && updated.dealerId) {
      await prisma.dealer.update({
        where: { id: updated.dealerId },
        data: {
          ...(updated.companyName ? { name: updated.companyName } : {}),
          ...(updated.city ? { city: updated.city } : {}),
          ...(updated.region ? { region: updated.region } : {}),
          ...(updated.phone ? { phone: updated.phone } : {}),
          ...(updated.companyAddress ? { address: updated.companyAddress } : {}),
          ...(updated.companyHours ? { hours: updated.companyHours } : {}),
        },
      });
    }

    return NextResponse.json({ user: toSafeUser(updated) });
  } catch (error) {
    console.error("PATCH /api/auth/me error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 400 }
    );
  }
}
