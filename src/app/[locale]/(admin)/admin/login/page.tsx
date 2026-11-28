import React from "react";
import { notFound, redirect } from "next/navigation";
import { hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { AdminLoginClient } from "@/components/AdminLoginClient";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const user = await getSessionUser();
  if (user?.role === "ADMIN") {
    redirect(`/${locale}/admin`);
  }

  const dict = getDictionary(locale);

  return (
    <AdminLoginClient
      locale={locale}
      dict={dict}
      currentNonAdminEmail={user ? user.email : null}
    />
  );
}
