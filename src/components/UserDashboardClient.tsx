"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Building2,
  User,
  ShieldCheck,
  CarFront,
  Mail,
  Settings,
  Plus,
  LogOut,
  Pencil,
  Trash2,
  ExternalLink,
  CheckCircle2,
  Bell,
  Check,
} from "lucide-react";
import { FINNISH_REGIONS, type CarListing } from "@/lib/data/types";
import type { DashboardInquiry } from "@/lib/data/cars-db";
import type { SafeUser } from "@/lib/auth";
import type { Locale } from "@/lib/i18n/config";
import { formatEur, formatNumber, type Dictionary } from "@/lib/i18n";
import { useToast } from "./ToastProvider";

interface DashboardProps {
  locale: Locale;
  dict: Dictionary;
  initialUser: SafeUser;
  initialCars: CarListing[];
  initialInquiries: DashboardInquiry[];
  initialStats: {
    totalListings: number;
    totalValueEur: number;
    inquiriesCount: number;
    unreadInquiriesCount: number;
    vatDeductibleCount: number;
  };
  initialTab?: "listings" | "inquiries" | "profile";
}

export function UserDashboardClient({
  locale,
  dict,
  initialUser,
  initialCars,
  initialInquiries,
  initialStats,
  initialTab = "listings",
}: DashboardProps) {
  const router = useRouter();
  const toast = useToast();
  const [user, setUser] = useState<SafeUser>(initialUser);
  const [cars, setCars] = useState<CarListing[]>(initialCars);
  const [inquiries, setInquiries] = useState<DashboardInquiry[]>(initialInquiries);
  const [tab, setTab] = useState<"listings" | "inquiries" | "profile">(initialTab);

  // Inline price edit state
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editPriceValue, setEditPriceValue] = useState<string>("");

  // Profile form state
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || "");
  const [city, setCity] = useState(user.city || "");
  const [region, setRegion] = useState(user.region || "Uusimaa");
  const [companyName, setCompanyName] = useState(user.companyName || "");
  const [businessId, setBusinessId] = useState(user.businessId || "");
  const [companyAddress, setCompanyAddress] = useState(user.companyAddress || "");
  const [companyHours, setCompanyHours] = useState(user.companyHours || "");
  const [companyWebsite, setCompanyWebsite] = useState(user.companyWebsite || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const isCompany = user.role === "COMPANY";
  const isAdmin = user.role === "ADMIN";

  const totalValue = cars.reduce((sum, c) => sum + c.priceEur, 0);
  const vatCount = cars.filter((c) => c.vatDeductible).length;
  const unreadCount = inquiries.filter((i) => !i.isRead).length;

  const unreadBadgeText =
    unreadCount === 1
      ? dict.dashboard.unreadSingle
      : dict.dashboard.unreadPlural.replace("{count}", String(unreadCount));

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success(dict.toasts.logoutSuccess);
      router.push(`/${locale}`);
      router.refresh();
    } catch {
      toast.error(dict.dashboard.operationFailed);
    }
  };

  const handleSavePrice = async (slug: string) => {
    const parsedPrice = Number(editPriceValue);
    if (!editPriceValue.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      toast.error(dict.dashboard.operationFailed);
      return;
    }
    try {
      const res = await fetch(`/api/cars/${encodeURIComponent(slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceEur: Math.round(parsedPrice) }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setCars((prev) =>
        prev.map((c) => (c.slug === slug ? data.car : c))
      );
      setEditingSlug(null);
      toast.success(dict.dashboard.priceUpdated);
    } catch {
      toast.error(dict.dashboard.operationFailed);
    }
  };

  const handleDeleteCar = async (slug: string) => {
    if (!window.confirm(dict.dashboard.confirmDelete)) return;
    try {
      const res = await fetch(`/api/cars/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed");
      setCars((prev) => prev.filter((c) => c.slug !== slug));
      toast.success(dict.dashboard.listingDeleted);
    } catch {
      toast.error(dict.dashboard.operationFailed);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          city,
          region,
          ...(isCompany
            ? {
                companyName,
                businessId,
                companyAddress,
                companyHours,
                companyWebsite,
              }
            : {}),
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setUser(data.user);
      toast.success(dict.dashboard.profileSaved);
      router.refresh();
    } catch {
      toast.error(dict.dashboard.operationFailed);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleMarkRead = async (inquiryId?: string) => {
    try {
      const res = await fetch("/api/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inquiryId ? { id: inquiryId } : { markAll: true }),
      });
      if (!res.ok) throw new Error("Failed");
      setInquiries((prev) =>
        prev.map((inq) =>
          !inquiryId || inq.id === inquiryId ? { ...inq, isRead: true } : inq
        )
      );
      toast.success(dict.dashboard.markedReadToast);
      router.refresh();
    } catch {
      toast.error(dict.dashboard.operationFailed);
    }
  };

  const eyebrow = isAdmin
    ? dict.dashboard.eyebrowAdmin
    : isCompany
    ? dict.dashboard.eyebrowCompany
    : dict.dashboard.eyebrowNormal;

  return (
    <div className="space-y-8">
      {/* Unread Inquiries Alert Banner */}
      {unreadCount > 0 && (
        <div className="rounded-2xl border border-copper/40 bg-copper/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-copper text-white shadow-xs">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-extrabold text-ink">
                {unreadBadgeText}
              </div>
              <p className="text-xs text-ink/80">
                {dict.dashboard.unreadAlertTitle.replace(
                  "{count}",
                  String(unreadCount)
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTab("inquiries")}
              className="rounded-xl bg-copper px-4 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
            >
              {dict.dashboard.viewInquiriesCta}
            </button>
            <button
              type="button"
              onClick={() => void handleMarkRead()}
              className="rounded-xl border border-copper/30 bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-copper"
            >
              {dict.dashboard.markAllRead}
            </button>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="rounded-3xl border border-hairline bg-surface p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-fjord/10 px-3 py-1 text-xs font-semibold text-fjord">
              {isCompany ? (
                <Building2 className="h-3.5 w-3.5" />
              ) : (
                <User className="h-3.5 w-3.5" />
              )}
              {eyebrow}
            </span>
            {user.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-spruce/10 px-2.5 py-1 text-xs font-semibold text-spruce">
                <ShieldCheck className="h-3.5 w-3.5" />
                {dict.dashboard.verifiedBadge}
              </span>
            )}
            {isCompany && user.businessId && (
              <span className="rounded-md bg-canvas border border-hairline px-2 py-0.5 text-xs font-mono font-semibold text-ink">
                Y-tunnus: {user.businessId}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            {dict.dashboard.welcome}{" "}
            {isCompany && user.companyName ? user.companyName : user.name}
          </h1>
          <p className="text-sm text-muted">
            {user.email}
            {user.city ? ` · ${user.city}, ${user.region ?? ""}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/${locale}/sell`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-fjord px-4 py-2.5 text-sm font-semibold text-white hover:bg-fjord-dark transition-colors"
          >
            <Plus className="h-4 w-4" />
            {dict.dashboard.newListing}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-canvas px-4 py-2.5 text-sm font-semibold text-ink hover:border-copper hover:text-copper transition-colors"
          >
            <LogOut className="h-4 w-4" />
            {dict.nav.logout}
          </button>
        </div>
      </div>

      {isAdmin && (
        <div className="rounded-2xl border border-fjord/25 bg-fjord/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-ink">
          <span>{dict.dashboard.adminNotice}</span>
          <Link
            href={`/${locale}/admin`}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-obsidian px-4 py-2 text-xs font-bold text-white hover:bg-fjord transition-colors"
          >
            <ShieldCheck className="h-4 w-4 text-sky-400" />
            {dict.admin.openAdminPanel}
          </Link>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-hairline bg-surface p-5">
          <div className="text-xs font-semibold text-muted">
            {dict.dashboard.stats.listings}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-ink tabular-nums">
            {cars.length}
          </div>
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-5">
          <div className="text-xs font-semibold text-muted">
            {dict.dashboard.stats.portfolioValue}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-fjord tabular-nums">
            {formatEur(totalValue, locale)}
          </div>
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-5">
          <div className="text-xs font-semibold text-muted">
            {dict.dashboard.stats.inquiries}
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-copper tabular-nums">
              {initialStats.inquiriesCount}
            </span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-copper px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                {unreadBadgeText}
              </span>
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-5">
          <div className="text-xs font-semibold text-muted">
            {dict.dashboard.stats.vatCars}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-spruce tabular-nums">
            {vatCount}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="inline-flex flex-wrap rounded-xl border border-hairline bg-surface p-1 gap-1">
        <button
          type="button"
          onClick={() => setTab("listings")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "listings"
              ? "bg-fjord text-white"
              : "text-muted hover:text-ink"
          }`}
        >
          <CarFront className="h-4 w-4" />
          {dict.dashboard.tabs.listings} ({cars.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("inquiries")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "inquiries"
              ? "bg-fjord text-white"
              : "text-muted hover:text-ink"
          }`}
        >
          <Mail className="h-4 w-4" />
          {dict.dashboard.tabs.inquiries} ({inquiries.length})
          {unreadCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-copper px-1.5 text-[11px] font-bold text-white tabular-nums">
              {unreadCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setTab("profile")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "profile"
              ? "bg-fjord text-white"
              : "text-muted hover:text-ink"
          }`}
        >
          <Settings className="h-4 w-4" />
          {dict.dashboard.tabs.profile}
        </button>
      </div>

      {/* TAB: MY LISTINGS */}
      {tab === "listings" && (
        <div className="space-y-4">
          {cars.length === 0 ? (
            <div className="rounded-2xl border border-hairline bg-surface p-12 text-center space-y-4">
              <p className="text-sm text-muted">{dict.dashboard.emptyListings}</p>
              <Link
                href={`/${locale}/sell`}
                className="inline-flex items-center gap-2 rounded-xl bg-fjord px-5 py-2.5 text-sm font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                {dict.dashboard.newListing}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {cars.map((car) => (
                <div
                  key={car.id}
                  className="rounded-2xl border border-hairline bg-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-xl bg-subtle">
                      <Image
                        src={car.images[0] || "/cars/suv-harbor.jpg"}
                        alt={`${car.make} ${car.model}`}
                        fill
                        sizes="128px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="fin-plate">
                          <span className="fin-plate-band">FIN</span>
                          <span className="fin-plate-code">{car.plate}</span>
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            (car.status ?? "APPROVED") === "APPROVED"
                              ? "bg-spruce/15 text-spruce"
                              : car.status === "REJECTED"
                              ? "bg-copper/15 text-copper"
                              : "bg-amber-500/15 text-amber-700"
                          }`}
                        >
                          {dict.listingStatus[car.status ?? "APPROVED"]}
                        </span>
                        <span className="text-xs font-medium text-muted">
                          {car.year} · {formatNumber(car.mileageKm, locale)} km
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-ink truncate">
                        {car.make} {car.model} {car.trim}
                      </h3>
                      <p className="text-xs text-muted">
                        {dict.enums.fuel[car.fuel]}
                        {car.engineSizeLiters
                          ? ` · ${car.engineSizeLiters.toFixed(1)} l`
                          : ""}{" "}
                        · {car.locationCity}
                      </p>
                      {car.status === "REJECTED" && car.moderationNote && (
                        <p className="text-xs font-medium text-copper">
                          {car.moderationNote}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
                    {editingSlug === car.slug ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          step={100}
                          value={editPriceValue}
                          onChange={(e) => setEditPriceValue(e.target.value)}
                          placeholder={String(car.priceEur)}
                          className="w-28 rounded-lg border border-fjord bg-canvas px-2.5 py-1.5 text-sm font-bold tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => void handleSavePrice(car.slug)}
                          className="rounded-lg bg-spruce px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          {dict.dashboard.savePrice}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSlug(null)}
                          className="rounded-lg border border-hairline px-2.5 py-1.5 text-xs font-semibold text-muted"
                        >
                          {dict.dashboard.cancel}
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="text-lg font-extrabold text-fjord tabular-nums mr-2">
                          {formatEur(car.priceEur, locale)}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSlug(car.slug);
                            setEditPriceValue(String(car.priceEur));
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-hairline bg-canvas px-3 py-2 text-xs font-semibold text-ink hover:border-fjord"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          {dict.dashboard.editPrice}
                        </button>
                        <Link
                          href={`/${locale}/cars/${car.slug}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-hairline bg-canvas px-3 py-2 text-xs font-semibold text-ink hover:border-fjord"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          {dict.dashboard.viewListing}
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleDeleteCar(car.slug)}
                          className="inline-flex items-center gap-1 rounded-xl border border-hairline bg-canvas px-3 py-2 text-xs font-semibold text-copper hover:border-copper"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {dict.dashboard.deleteListing}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: INCOMING INQUIRIES */}
      {tab === "inquiries" && (
        <div className="space-y-4">
          {unreadCount > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void handleMarkRead()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-fjord"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-spruce" />
                {dict.dashboard.markAllRead}
              </button>
            </div>
          )}

          {inquiries.length === 0 ? (
            <div className="rounded-2xl border border-hairline bg-surface p-12 text-center text-sm text-muted">
              {dict.dashboard.emptyInquiries}
            </div>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className={`rounded-2xl border bg-surface p-5 space-y-2.5 transition-colors ${
                    !inq.isRead
                      ? "border-l-4 border-l-copper border-copper/35 bg-copper/[0.02]"
                      : "border-hairline"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {!inq.isRead && (
                        <span className="rounded-full bg-copper px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                          {dict.dashboard.newBadge}
                        </span>
                      )}
                      <span className="rounded-full bg-fjord/10 px-2.5 py-0.5 text-xs font-semibold text-fjord">
                        {dict.dashboard.inquiryTypes[
                          inq.type as keyof typeof dict.dashboard.inquiryTypes
                        ] ?? inq.type}
                      </span>
                      <Link
                        href={`/${locale}/cars/${inq.carSlug}`}
                        className="text-sm font-bold text-ink hover:text-fjord"
                      >
                        {inq.carTitle}
                      </Link>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted tabular-nums">
                        {new Date(inq.createdAt).toLocaleDateString()}
                      </span>
                      {!inq.isRead && (
                        <button
                          type="button"
                          onClick={() => void handleMarkRead(inq.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-canvas px-2.5 py-1 text-xs font-semibold text-ink hover:border-spruce hover:text-spruce"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {dict.dashboard.markRead}
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-ink/90">{inq.message}</p>

                  <div className="flex flex-wrap items-center gap-4 border-t border-hairline pt-2.5 text-xs text-muted">
                    <span className="font-semibold text-ink">
                      {inq.buyerName}
                    </span>
                    <span>{inq.buyerEmail}</span>
                    {inq.buyerPhone && <span>{inq.buyerPhone}</span>}
                    {inq.tradeInPlate && (
                      <span className="rounded bg-subtle px-2 py-0.5 font-mono font-semibold text-ink">
                        {dict.dashboard.tradeInOffer}: {inq.tradeInPlate}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: PROFILE & SETTINGS */}
      {tab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8 space-y-5 max-w-2xl"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {dict.auth.fullName}
              </label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {dict.auth.phone}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {dict.auth.city}
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {dict.auth.region}
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm"
              >
                {FINNISH_REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            {isCompany && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    {dict.auth.companyName}
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    {dict.auth.businessId}
                  </label>
                  <input
                    type="text"
                    value={businessId}
                    onChange={(e) => setBusinessId(e.target.value)}
                    className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-muted mb-1">
                    {dict.auth.companyAddress}
                  </label>
                  <input
                    type="text"
                    value={companyAddress}
                    onChange={(e) => setCompanyAddress(e.target.value)}
                    className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    {dict.auth.companyHours}
                  </label>
                  <input
                    type="text"
                    value={companyHours}
                    onChange={(e) => setCompanyHours(e.target.value)}
                    className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    {dict.auth.companyWebsite}
                  </label>
                  <input
                    type="url"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm"
                  />
                </div>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-xl bg-fjord px-6 py-2.5 text-sm font-semibold text-white hover:bg-fjord-dark transition-colors disabled:opacity-50"
          >
            {dict.dashboard.saveProfile}
          </button>
        </form>
      )}
    </div>
  );
}
