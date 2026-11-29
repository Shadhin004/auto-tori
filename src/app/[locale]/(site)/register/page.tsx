import React from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { createPageMetadata } from "@/lib/seo";
import { AuthForm } from "@/components/AuthForm";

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
    pathWithoutLocale: "/register",
    title: `${dict.auth.registerTitle} | Autotori.fi`,
    description: dict.auth.registerSubtitle,
  });
}

export default async function RegisterPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const sp = await searchParams;
  const rawNext = typeof sp.next === "string" ? sp.next : "";
  const safeNext =
    rawNext.startsWith(`/${locale}/`) && !rawNext.startsWith("//")
      ? rawNext
      : undefined;

  const existingUser = await getSessionUser();
  if (existingUser) {
    redirect(safeNext || `/${locale}/dashboard`);
  }

  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <AuthForm mode="register" locale={locale} dict={dict} nextPath={safeNext} />
    </div>
  );
}
