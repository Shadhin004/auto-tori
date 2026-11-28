import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getAdminOverviewFromDb } from "@/lib/data/cars-db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const overview = await getAdminOverviewFromDb();
  return NextResponse.json(overview);
}
