import React from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { createPageMetadata } from "@/lib/seo";
import { SellCarWizard } from "@/components/SellCarWizard";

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
    pathWithoutLocale: "/sell",
    title: dict.meta.sellTitle,
    description: dict.meta.sellDescription,
  });
}

export default async function SellPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/sell`)}`);
  }

  const sp = await searchParams;
  const initialPrice =
    typeof sp.price === "string" && Number(sp.price) > 0
      ? Number(sp.price)
      : undefined;

  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-fjord/10 px-3 py-1 text-xs font-semibold text-fjord">
          {dict.sell.eyebrow}
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          {dict.sell.title}
        </h1>
        <p className="text-sm sm:text-base text-muted max-w-2xl">
          {dict.sell.subtitle}
        </p>
      </div>

      <SellCarWizard
        locale={locale}
        dict={dict}
        initialPrice={initialPrice}
        currentUser={sessionUser}
      />
    </div>
  );
}
