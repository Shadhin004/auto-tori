import React from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { getDashboardDataForUser } from "@/lib/data/cars-db";
import { createPageMetadata } from "@/lib/seo";
import { UserDashboardClient } from "@/components/UserDashboardClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: Locale = hasLocale(locale) ? locale : "fi";
  const dict = getDictionary(safeLocale);

  return createPageMetadata({
    locale: safeLocale,
    pathWithoutLocale: "/dashboard",
    title: `${dict.nav.dashboard} | Autotori.fi`,
    description: dict.auth.loginSubtitle,
  });
}

export default async function DashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const user = await getSessionUser();
  if (!user) {
    redirect(`/${locale}/login`);
  }

  const sp = await searchParams;
  const tabParam = typeof sp.tab === "string" ? sp.tab : undefined;
  const initialTab =
    tabParam === "inquiries" || tabParam === "profile" ? tabParam : "listings";

  const dict = getDictionary(locale);
  const dashboardData = await getDashboardDataForUser(user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <UserDashboardClient
        locale={locale}
        dict={dict}
        initialUser={user}
        initialCars={dashboardData.cars}
        initialInquiries={dashboardData.inquiries}
        initialStats={dashboardData.stats}
        initialTab={initialTab}
      />
    </div>
  );
}
