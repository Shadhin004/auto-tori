import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { getUnreadInquiriesCountForUser } from "@/lib/data/cars-db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CompareTray } from "@/components/CompareTray";

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const currentUser = await getSessionUser();
  const unreadInquiriesCount = currentUser
    ? await getUnreadInquiriesCountForUser(currentUser.id)
    : 0;

  return (
    <>
      <Suspense
        fallback={
          <header className="h-18 border-b border-white/10 bg-obsidian" />
        }
      >
        <Navbar
          locale={locale}
          dict={dict}
          currentUser={currentUser}
          unreadInquiriesCount={unreadInquiriesCount}
        />
      </Suspense>
      <main className="flex-1">{children}</main>
      <CompareTray locale={locale} dict={dict} />
      <Footer locale={locale} dict={dict} />
    </>
  );
}
