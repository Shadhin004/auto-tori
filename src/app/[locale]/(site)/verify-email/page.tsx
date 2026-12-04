import React from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { createPageMetadata } from "@/lib/seo";
import { VerifyEmailClient } from "@/components/VerifyEmailClient";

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
    pathWithoutLocale: "/verify-email",
    title: `${dict.auth.verifyTitle} | Autotori.fi`,
    description: dict.auth.verifySubtitle,
  });
}

export default async function VerifyEmailPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const existingUser = await getSessionUser();
  if (existingUser) {
    redirect(`/${locale}/dashboard`);
  }

  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : undefined;
  const email = typeof sp.email === "string" ? sp.email : undefined;
  const rawNext = typeof sp.next === "string" ? sp.next : "";
  const safeNext =
    rawNext.startsWith(`/${locale}/`) && !rawNext.startsWith("//")
      ? rawNext
      : undefined;

  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <VerifyEmailClient
        locale={locale}
        dict={dict}
        initialToken={token}
        initialEmail={email}
        nextPath={safeNext}
      />
    </div>
  );
}
