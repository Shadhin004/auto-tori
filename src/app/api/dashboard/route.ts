import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDashboardDataForUser } from "@/lib/data/cars-db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dashboard = await getDashboardDataForUser(user.id);
  return NextResponse.json({ user, ...dashboard });
}
