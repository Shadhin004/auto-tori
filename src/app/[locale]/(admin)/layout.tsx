import React from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n/config";

export default async function AdminRouteGroupLayout({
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

  return (
    <div className="min-h-screen bg-[#05080F] text-slate-100 selection:bg-sky-500/30 selection:text-sky-100">
      {children}
    </div>
  );
}
