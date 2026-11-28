import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import "../globals.css";
import { LOCALES, LOCALE_META, hasLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { getUnreadInquiriesCountForUser } from "@/lib/data/cars-db";
import { ClientStoreProvider } from "@/components/ClientStoreProvider";
import { ToastProvider } from "@/components/ToastProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CompareTray } from "@/components/CompareTray";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["500", "700"],
});

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: Locale = hasLocale(locale) ? locale : "fi";
  const dict = getDictionary(safeLocale);
  return {
    title: {
      default: dict.meta.homeTitle,
      template: "%s | Autotori.fi",
    },
    description: dict.meta.homeDescription,
  };
}

export default async function LocaleLayout({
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
    <html
      lang={LOCALE_META[locale].htmlLang}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${jakarta.variable} ${inter.variable} ${jetbrains.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-ink" suppressHydrationWarning>
        <ClientStoreProvider>
          <ToastProvider>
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
          </ToastProvider>
        </ClientStoreProvider>
      </body>
    </html>
  );
}
