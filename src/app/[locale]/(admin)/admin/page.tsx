import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShieldAlert, ArrowRight } from "lucide-react";
import { hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { getAdminOverviewFromDb } from "@/lib/data/cars-db";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const user = await getSessionUser();

  if (!user) {
    redirect(`/${locale}/admin/login`);
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#05080E] p-6 text-slate-100">
        <div className="max-w-md w-full rounded-2xl border border-rose-500/30 bg-[#0B111E] p-8 space-y-4 text-center shadow-2xl">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" />
          <div className="text-xs font-mono uppercase tracking-widest text-rose-400">
            HTTP 403 · FORBIDDEN
          </div>
          <h1 className="text-2xl font-extrabold text-white">
            {dict.admin.notAdminTitle}
          </h1>
          <p className="text-sm text-slate-400">{dict.admin.notAdminBody}</p>
          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              href={`/${locale}/dashboard`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-sky-400 transition-colors"
            >
              {dict.admin.openUserDashboard}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/${locale}/admin/login`}
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:border-white/30"
            >
              {dict.admin.loginTitle}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const overview = await getAdminOverviewFromDb();

  return (
    <AdminDashboardClient
      locale={locale}
      dict={dict}
      currentUser={user}
      initialOverview={overview}
    />
  );
}
