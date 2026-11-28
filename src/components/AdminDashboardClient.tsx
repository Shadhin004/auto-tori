"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Terminal,
  Inbox,
  CarFront,
  Users,
  Building2,
  Mail,
  CheckCircle2,
  XCircle,
  Trash2,
  Star,
  ExternalLink,
  Search,
  LogOut,
  ShieldCheck,
  ShieldAlert,
  Clock,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n/config";
import { formatEur, formatNumber, type Dictionary } from "@/lib/i18n";
import type { SafeUser } from "@/lib/auth";
import type { ListingStatusKey } from "@/lib/data/types";
import type { getAdminOverviewFromDb } from "@/lib/data/cars-db";
import { useToast } from "./ToastProvider";

type AdminOverviewData = Awaited<ReturnType<typeof getAdminOverviewFromDb>>;
type AdminListing = AdminOverviewData["listings"][number];
type AdminTab = "queue" | "listings" | "users" | "dealers" | "inquiries";

function StatusPill({
  status,
  dict,
}: {
  status: ListingStatusKey;
  dict: Dictionary;
}) {
  const styles: Record<ListingStatusKey, string> = {
    PENDING:
      "border-amber-400/35 bg-amber-400/10 text-amber-300",
    APPROVED:
      "border-emerald-400/35 bg-emerald-400/10 text-emerald-300",
    REJECTED:
      "border-rose-400/35 bg-rose-400/10 text-rose-300",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${styles[status]}`}
    >
      {status === "PENDING" && <Clock className="h-3 w-3" />}
      {status === "APPROVED" && <CheckCircle2 className="h-3 w-3" />}
      {status === "REJECTED" && <XCircle className="h-3 w-3" />}
      {dict.listingStatus[status]}
    </span>
  );
}

export function AdminDashboardClient({
  locale,
  dict,
  currentUser,
  initialOverview,
}: {
  locale: Locale;
  dict: Dictionary;
  currentUser: SafeUser;
  initialOverview: AdminOverviewData;
}) {
  const router = useRouter();
  const toast = useToast();

  const [overview, setOverview] = useState<AdminOverviewData>(initialOverview);
  const [activeTab, setActiveTab] = useState<AdminTab>("queue");
  const [selectedCarId, setSelectedCarId] = useState<string | null>(() => {
    const firstPending = initialOverview.listings.find(
      (c) => (c.status ?? "PENDING") === "PENDING"
    );
    return firstPending?.id ?? initialOverview.listings[0]?.id ?? null;
  });
  const [noteByCarId, setNoteByCarId] = useState<Record<string, string>>({});
  const [busyCarId, setBusyCarId] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [listingFilter, setListingFilter] = useState<
    "ALL" | ListingStatusKey
  >("ALL");
  const [listingQuery, setListingQuery] = useState("");
  const [userQuery, setUserQuery] = useState("");

  const queueListings = useMemo(
    () =>
      overview.listings.filter(
        (item) => (item.status ?? "PENDING") === "PENDING"
      ),
    [overview.listings]
  );

  const selectedCar: AdminListing | null = useMemo(() => {
    if (selectedCarId) {
      const exact = overview.listings.find((c) => c.id === selectedCarId);
      if (exact && (activeTab !== "queue" || (exact.status ?? "PENDING") === "PENDING")) {
        return exact;
      }
    }
    return queueListings[0] ?? null;
  }, [activeTab, overview.listings, queueListings, selectedCarId]);

  const filteredListings = useMemo(() => {
    const q = listingQuery.trim().toLowerCase();
    return overview.listings.filter((car) => {
      const st = (car.status ?? "PENDING") as ListingStatusKey;
      if (listingFilter !== "ALL" && st !== listingFilter) return false;
      if (!q) return true;
      return (
        car.plate.toLowerCase().includes(q) ||
        car.make.toLowerCase().includes(q) ||
        car.model.toLowerCase().includes(q) ||
        car.locationCity.toLowerCase().includes(q) ||
        (car.ownerAccount?.email.toLowerCase().includes(q) ?? false) ||
        (car.ownerAccount?.name.toLowerCase().includes(q) ?? false) ||
        car.sellerName.toLowerCase().includes(q)
      );
    });
  }, [overview.listings, listingFilter, listingQuery]);

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return overview.users;
    return overview.users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.companyName?.toLowerCase().includes(q) ?? false) ||
        (u.businessId?.toLowerCase().includes(q) ?? false) ||
        (u.city?.toLowerCase().includes(q) ?? false)
    );
  }, [overview.users, userQuery]);

  const recomputeStats = (listings: AdminListing[], users = overview.users) => {
    const pendingCount = listings.filter((c) => c.status === "PENDING").length;
    const approvedList = listings.filter((c) => c.status === "APPROVED");
    const rejectedCount = listings.filter((c) => c.status === "REJECTED").length;
    return {
      ...overview.stats,
      pendingCount,
      approvedCount: approvedList.length,
      rejectedCount,
      totalListingsCount: listings.length,
      totalApprovedMarketValueEur: approvedList.reduce(
        (sum, c) => sum + c.priceEur,
        0
      ),
      totalUsersCount: users.length,
      normalSellersCount: users.filter((u) => u.role === "NORMAL_SELLER").length,
      companiesCount: users.filter((u) => u.role === "COMPANY").length,
    };
  };

  const refreshOverview = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (!res.ok) throw new Error(dict.toasts.genericError);
      const fresh: AdminOverviewData = await res.json();
      setOverview(fresh);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : dict.toasts.genericError
      );
    } finally {
      setRefreshing(false);
    }
  };

  const handleModerate = async (
    car: AdminListing,
    nextStatus: ListingStatusKey
  ) => {
    setBusyCarId(car.id);
    const draftNote =
      noteByCarId[car.id] ?? car.moderationNote ?? "";
    try {
      const res = await fetch(`/api/admin/cars/${car.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          moderationNote: draftNote.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || dict.toasts.genericError);
      }

      const updatedListings = overview.listings.map((item) =>
        item.id === car.id
          ? {
              ...item,
              status: nextStatus,
              moderationNote: draftNote.trim() || null,
              reviewedAt: new Date().toISOString(),
            }
          : item
      );
      setOverview((prev) => ({
        ...prev,
        listings: updatedListings,
        stats: recomputeStats(updatedListings),
      }));

      if (nextStatus === "APPROVED") {
        toast.success(dict.admin.approvedToast);
      } else if (nextStatus === "REJECTED") {
        toast.error(dict.admin.rejectedToast);
      }

      const nextPending = updatedListings.find(
        (c) => c.id !== car.id && (c.status ?? "PENDING") === "PENDING"
      );
      setSelectedCarId(nextPending?.id ?? null);
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : dict.toasts.genericError
      );
    } finally {
      setBusyCarId(null);
    }
  };

  const handleToggleFeatured = async (car: AdminListing) => {
    setBusyCarId(car.id);
    try {
      const nextFeatured = !car.featured;
      const res = await fetch(`/api/admin/cars/${car.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: nextFeatured }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || dict.toasts.genericError);
      }
      setOverview((prev) => ({
        ...prev,
        listings: prev.listings.map((item) =>
          item.id === car.id ? { ...item, featured: nextFeatured } : item
        ),
      }));
      toast.success(
        nextFeatured ? dict.admin.featuredOnToast : dict.admin.featuredOffToast
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : dict.toasts.genericError
      );
    } finally {
      setBusyCarId(null);
    }
  };

  const handleDeleteCar = async (car: AdminListing) => {
    if (!window.confirm(dict.dashboard.confirmDelete)) return;
    setBusyCarId(car.id);
    try {
      const res = await fetch(`/api/admin/cars/${car.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || dict.toasts.genericError);
      }
      const remaining = overview.listings.filter((c) => c.id !== car.id);
      setOverview((prev) => ({
        ...prev,
        listings: remaining,
        stats: recomputeStats(remaining),
      }));
      if (selectedCarId === car.id) {
        const nextPending = remaining.find(
          (c) => (c.status ?? "PENDING") === "PENDING"
        );
        setSelectedCarId(nextPending?.id ?? remaining[0]?.id ?? null);
      }
      toast.success(dict.admin.deletedToast);
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : dict.toasts.genericError
      );
    } finally {
      setBusyCarId(null);
    }
  };

  const handleUpdateUser = async (
    userId: string,
    payload: { verified?: boolean; role?: "NORMAL_SELLER" | "COMPANY" | "ADMIN" }
  ) => {
    setBusyUserId(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || dict.toasts.genericError);
      }
      const nextUsers = overview.users.map((u) =>
        u.id === userId
          ? {
              ...u,
              verified: data.user?.verified ?? u.verified,
              role: data.user?.role ?? u.role,
            }
          : u
      );
      setOverview((prev) => ({
        ...prev,
        users: nextUsers,
        stats: recomputeStats(prev.listings, nextUsers),
      }));
      toast.success(dict.admin.userUpdatedToast);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : dict.toasts.genericError
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success(dict.toasts.logoutSuccess);
    router.push(`/${locale}/admin/login`);
    router.refresh();
  };

  const navItems: Array<{
    key: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      key: "queue",
      label: dict.admin.nav.queue,
      icon: <Inbox className="h-4 w-4" />,
      badge: overview.stats.pendingCount,
    },
    {
      key: "listings",
      label: dict.admin.nav.listings,
      icon: <CarFront className="h-4 w-4" />,
      badge: overview.stats.totalListingsCount,
    },
    {
      key: "users",
      label: dict.admin.nav.users,
      icon: <Users className="h-4 w-4" />,
      badge: overview.stats.totalUsersCount,
    },
    {
      key: "dealers",
      label: dict.admin.nav.dealers,
      icon: <Building2 className="h-4 w-4" />,
      badge: overview.stats.dealersCount,
    },
    {
      key: "inquiries",
      label: dict.admin.nav.inquiries,
      icon: <Mail className="h-4 w-4" />,
      badge: overview.stats.inquiriesCount,
    },
  ];

  const activeNote = selectedCar
    ? noteByCarId[selectedCar.id] ?? selectedCar.moderationNote ?? ""
    : "";

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#05080E] text-slate-100">
      {/* Left Fixed Command Sidebar */}
      <aside className="lg:w-68 shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#080D18] flex flex-col justify-between">
        <div className="p-5 space-y-6">
          {/* Console Brand Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-400">
                <Terminal className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-sky-400">
                  {dict.admin.consoleBadge}
                </div>
                <div className="text-sm font-extrabold tracking-tight text-white">
                  {dict.admin.consoleTitle}
                </div>
              </div>
            </div>
          </div>

          {/* Admin Operator Pill */}
          <div className="rounded-xl border border-white/10 bg-[#0D1424] px-3.5 py-2.5 space-y-0.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              ADMIN SESSION
            </div>
            <div className="text-sm font-semibold text-white truncate">
              {currentUser.name}
            </div>
            <div className="text-xs font-mono text-slate-400 truncate">
              {currentUser.email}
            </div>
          </div>

          {/* Rail Navigation */}
          <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-sky-500 text-slate-950 shadow-sm"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 truncate">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-mono font-bold tabular-nums ${
                        active
                          ? "bg-slate-950/20 text-slate-950"
                          : item.key === "queue" && item.badge > 0
                          ? "bg-amber-400 text-slate-950"
                          : "bg-white/10 text-slate-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom Controls */}
        <div className="border-t border-white/10 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
              LOCALE
            </span>
            <div className="flex items-center rounded-lg border border-white/10 bg-[#05080E] p-0.5 text-xs font-mono">
              {LOCALES.map((loc) => (
                <Link
                  key={loc}
                  href={`/${loc}/admin`}
                  className={`rounded-md px-2 py-1 uppercase transition-colors ${
                    loc === locale
                      ? "bg-sky-500 text-slate-950 font-bold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {LOCALE_META[loc].code}
                </Link>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-1.5 text-xs">
            <Link
              href={`/${locale}`}
              className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 font-medium text-slate-300 hover:border-white/25 hover:text-white transition-colors"
            >
              <span>{dict.admin.backToSite}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-between rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 font-semibold text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
            >
              <span>{dict.nav.logout}</span>
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Telemetry & Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top KPI Telemetry Header */}
        <header className="border-b border-white/10 bg-[#070B14] px-5 py-4 sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                {navItems.find((n) => n.key === activeTab)?.label}
              </h1>
              <p className="text-xs font-mono text-slate-400">
                POSTGRESQL · LIVE MODERATION & MARKETPLACE OPERATIONS
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refreshOverview()}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400/50 hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              Sync
            </button>
          </div>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            <div className="rounded-xl border border-amber-500/25 bg-[#0D1424] px-4 py-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300/80">
                {dict.admin.kpi.pendingReview}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-amber-300 tabular-nums">
                {overview.stats.pendingCount}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/25 bg-[#0D1424] px-4 py-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-300/80">
                {dict.admin.kpi.liveListings}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-300 tabular-nums">
                {overview.stats.approvedCount}
              </div>
            </div>
            <div className="rounded-xl border border-sky-500/25 bg-[#0D1424] px-4 py-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-sky-300/80">
                {dict.admin.kpi.registeredUsers}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-sky-300 tabular-nums">
                {overview.stats.totalUsersCount}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0D1424] px-4 py-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                {dict.admin.kpi.liveMarketValue}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-white tabular-nums">
                {formatEur(overview.stats.totalApprovedMarketValueEur, locale)}
              </div>
            </div>
          </div>
        </header>

        {/* Active View Body */}
        <main className="flex-1 p-5 sm:p-7 overflow-x-hidden">
          {/* TAB 1: APPROVAL QUEUE (MASTER-DETAIL INSPECTOR) */}
          {activeTab === "queue" && (
            <>
              {queueListings.length === 0 ? (
                <div className="rounded-2xl border border-emerald-500/25 bg-[#0B111E] p-12 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                  <h2 className="text-lg font-bold text-white">
                    {dict.admin.queueEmptyTitle}
                  </h2>
                  <p className="text-sm text-slate-400">
                    {dict.admin.queueEmptyBody}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  {/* Left: Pending Submissions List */}
                  <div className="xl:col-span-5 space-y-2.5">
                    {queueListings.map((car) => {
                      const active = selectedCar?.id === car.id;
                      return (
                        <button
                          key={car.id}
                          type="button"
                          onClick={() => setSelectedCarId(car.id)}
                          className={`w-full text-left rounded-2xl border p-3.5 flex items-center gap-3.5 transition-all cursor-pointer ${
                            active
                              ? "border-sky-400 bg-[#101A2F] ring-1 ring-sky-400/40"
                              : "border-white/10 bg-[#0B111E] hover:border-white/25"
                          }`}
                        >
                          <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-900">
                            <Image
                              src={car.images[0] || "/cars/suv-harbor.jpg"}
                              alt={`${car.make} ${car.model}`}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-200">
                                {car.plate}
                              </span>
                              <span className="text-xs font-extrabold text-sky-300 tabular-nums">
                                {formatEur(car.priceEur, locale)}
                              </span>
                            </div>
                            <div className="text-sm font-bold text-white truncate">
                              {car.make} {car.model} {car.trim}
                            </div>
                            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                              <span className="truncate">
                                {car.ownerAccount?.companyName ||
                                  car.ownerAccount?.name ||
                                  car.sellerName}
                              </span>
                              <span className="shrink-0 font-mono">
                                {car.year} · {formatNumber(car.mileageKm, locale)} km
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Right: Split Moderation Inspector */}
                  {selectedCar && (
                    <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#0B111E] p-6 space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                        <div className="space-y-1">
                          <div className="text-[11px] font-mono uppercase tracking-widest text-sky-400">
                            {dict.admin.inspectorTitle}
                          </div>
                          <h2 className="text-xl font-extrabold text-white">
                            {selectedCar.make} {selectedCar.model}{" "}
                            {selectedCar.trim}
                          </h2>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span className="font-mono font-bold text-slate-200 bg-white/10 px-2 py-0.5 rounded">
                              {selectedCar.plate}
                            </span>
                            <span>
                              {selectedCar.year} ·{" "}
                              {formatNumber(selectedCar.mileageKm, locale)} km
                            </span>
                            <span>
                              · {selectedCar.locationCity}, {selectedCar.region}
                            </span>
                          </div>
                        </div>
                        <div className="text-right space-y-1">
                          <div className="text-2xl font-extrabold text-sky-400 tabular-nums">
                            {formatEur(selectedCar.priceEur, locale)}
                          </div>
                          <StatusPill
                            status={selectedCar.status ?? "PENDING"}
                            dict={dict}
                          />
                        </div>
                      </div>

                      {/* Image strip */}
                      <div className="grid grid-cols-3 gap-2.5">
                        {selectedCar.images.slice(0, 3).map((src, idx) => (
                          <div
                            key={`${src}-${idx}`}
                            className="relative aspect-[16/10] overflow-hidden rounded-xl border border-white/10 bg-slate-900"
                          >
                            <Image
                              src={src}
                              alt={`${selectedCar.make} ${selectedCar.model} ${idx + 1}`}
                              fill
                              sizes="(max-width: 1280px) 33vw, 240px"
                              className="object-cover"
                            />
                          </div>
                        ))}
                      </div>

                      {/* Seller / Account Info */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#06090F] p-4 text-xs">
                        <div className="space-y-1">
                          <div className="font-mono uppercase tracking-wider text-slate-500">
                            {dict.admin.submittedBy}
                          </div>
                          <div className="font-bold text-white">
                            {selectedCar.ownerAccount?.companyName ||
                              selectedCar.ownerAccount?.name ||
                              selectedCar.sellerName}
                          </div>
                          <div className="font-mono text-slate-400">
                            {selectedCar.ownerAccount?.email ??
                              selectedCar.phone}
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="font-mono uppercase tracking-wider text-slate-500">
                            SPECIFICATIONS
                          </div>
                          <div className="text-slate-200">
                            {dict.enums.fuel[selectedCar.fuel]} ·{" "}
                            {dict.enums.transmission[selectedCar.transmission]} ·{" "}
                            {dict.enums.drivetrain[selectedCar.drivetrain]}
                          </div>
                          <div className="text-slate-400">
                            {selectedCar.powerKw} kW / {selectedCar.powerHp} hv
                            {selectedCar.vatDeductible
                              ? ` · ${dict.filters.vatDeductible}`
                              : ""}
                          </div>
                        </div>
                      </div>

                      {/* Description & Highlights */}
                      <div className="space-y-2">
                        <p className="text-sm leading-relaxed text-slate-300">
                          {selectedCar.description[locale]}
                        </p>
                        {selectedCar.highlights[locale].length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {selectedCar.highlights[locale].map((h) => (
                              <span
                                key={h}
                                className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300"
                              >
                                {h}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Moderation Note */}
                      <div>
                        <label className="mb-1.5 block text-xs font-mono uppercase tracking-wider text-slate-400">
                          {dict.admin.moderationNoteLabel}
                        </label>
                        <textarea
                          rows={2}
                          value={activeNote}
                          onChange={(e) =>
                            setNoteByCarId((prev) => ({
                              ...prev,
                              [selectedCar.id]: e.target.value,
                            }))
                          }
                          placeholder={dict.admin.moderationNotePlaceholder}
                          className="w-full rounded-xl border border-white/15 bg-[#06090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
                        />
                      </div>

                      {/* Decision Controls */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            disabled={busyCarId === selectedCar.id}
                            onClick={() =>
                              void handleModerate(selectedCar, "APPROVED")
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            {dict.admin.approveBtn}
                          </button>
                          <button
                            type="button"
                            disabled={busyCarId === selectedCar.id}
                            onClick={() =>
                              void handleModerate(selectedCar, "REJECTED")
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-sm font-bold text-rose-200 hover:bg-rose-500/25 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <XCircle className="h-4 w-4" />
                            {dict.admin.rejectBtn}
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link
                            href={`/${locale}/cars/${selectedCar.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:border-white/30"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            {dict.admin.preview}
                          </Link>
                          <button
                            type="button"
                            disabled={busyCarId === selectedCar.id}
                            onClick={() => void handleDeleteCar(selectedCar)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-rose-300 hover:border-rose-400/50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {dict.admin.deleteBtn}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* TAB 2: ALL LISTINGS INVENTORY TABLE */}
          {activeTab === "listings" && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-[#0B111E] p-1">
                  {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setListingFilter(st)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          listingFilter === st
                            ? "bg-sky-500 text-slate-950 font-bold"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {st === "ALL"
                          ? dict.admin.filterAll
                          : dict.listingStatus[st]}
                      </button>
                    )
                  )}
                </div>

                <div className="relative w-full sm:w-80">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={listingQuery}
                    onChange={(e) => setListingQuery(e.target.value)}
                    placeholder={dict.admin.searchPlaceholder}
                    className="w-full rounded-xl border border-white/15 bg-[#0B111E] pl-9 pr-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0B111E]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 bg-[#070B14] font-mono uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Vehicle</th>
                      <th className="px-4 py-3">Seller / Owner</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">{dict.admin.featured}</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredListings.map((car) => {
                      const st = (car.status ?? "PENDING") as ListingStatusKey;
                      const busy = busyCarId === car.id;
                      return (
                        <tr
                          key={car.id}
                          className="hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                                <Image
                                  src={car.images[0] || "/cars/suv-harbor.jpg"}
                                  alt={`${car.make} ${car.model}`}
                                  fill
                                  sizes="64px"
                                  className="object-cover"
                                />
                              </div>
                              <div>
                                <div className="font-bold text-white text-sm">
                                  {car.make} {car.model} {car.trim}
                                </div>
                                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                  <span className="font-mono font-bold text-slate-200">
                                    {car.plate}
                                  </span>
                                  <span>
                                    {car.year} ·{" "}
                                    {formatNumber(car.mileageKm, locale)} km ·{" "}
                                    {car.locationCity}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-200">
                              {car.ownerAccount?.companyName ||
                                car.ownerAccount?.name ||
                                car.sellerName}
                            </div>
                            <div className="font-mono text-[11px] text-slate-500">
                              {car.ownerAccount?.email ?? car.sellerType}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <StatusPill status={st} dict={dict} />
                          </td>
                          <td className="px-4 py-3 font-extrabold text-sky-300 tabular-nums text-sm">
                            {formatEur(car.priceEur, locale)}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleToggleFeatured(car)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                car.featured
                                  ? "border-amber-400/40 bg-amber-400/15 text-amber-300"
                                  : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                              }`}
                            >
                              <Star
                                className={`h-3 w-3 ${
                                  car.featured ? "fill-amber-300" : ""
                                }`}
                              />
                              {car.featured ? "ON" : "OFF"}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              {st !== "APPROVED" && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    void handleModerate(car, "APPROVED")
                                  }
                                  title={dict.admin.approveBtn}
                                  className="rounded-lg bg-emerald-500/15 border border-emerald-500/35 px-2.5 py-1.5 font-semibold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                                >
                                  {dict.admin.approveBtn}
                                </button>
                              )}
                              {st !== "REJECTED" && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => {
                                    setActiveTab("queue");
                                    setSelectedCarId(car.id);
                                  }}
                                  className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 font-semibold text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                                >
                                  {dict.admin.rejectBtn}
                                </button>
                              )}
                              <Link
                                href={`/${locale}/cars/${car.slug}`}
                                target="_blank"
                                className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-slate-300 hover:text-white"
                                title={dict.admin.preview}
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handleDeleteCar(car)}
                                className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-rose-300 hover:border-rose-400/50 cursor-pointer"
                                title={dict.admin.deleteBtn}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: USERS & COMPANIES */}
          {activeTab === "users" && (
            <div className="space-y-4">
              <div className="relative max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder={dict.admin.searchPlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-[#0B111E] pl-9 pr-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0B111E]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 bg-[#070B14] font-mono uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Account</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Company / Y-tunnus</th>
                      <th className="px-4 py-3">Listings</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.map((u) => {
                      const busy = busyUserId === u.id;
                      const isSelf = u.id === currentUser.id;
                      return (
                        <tr
                          key={u.id}
                          className="hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div className="font-bold text-white text-sm">
                              {u.name}
                            </div>
                            <div className="font-mono text-[11px] text-slate-400">
                              {u.email}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              aria-label={`Role for ${u.email}`}
                              disabled={busy || isSelf}
                              value={u.role}
                              onChange={(e) =>
                                void handleUpdateUser(u.id, {
                                  role: e.target.value as
                                    | "NORMAL_SELLER"
                                    | "COMPANY"
                                    | "ADMIN",
                                })
                              }
                              className="rounded-lg border border-white/15 bg-[#06090F] px-2.5 py-1 text-xs font-mono font-semibold text-slate-200 disabled:opacity-50"
                            >
                              <option value="NORMAL_SELLER">
                                NORMAL_SELLER
                              </option>
                              <option value="COMPANY">COMPANY</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-slate-200">
                              {u.companyName || "—"}
                            </div>
                            <div className="font-mono text-[11px] text-slate-500">
                              {u.businessId || u.city || "—"}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-white tabular-nums">
                            {u.listingsCount}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                u.verified
                                  ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                                  : "border-white/15 bg-white/5 text-slate-400"
                              }`}
                            >
                              {u.verified ? (
                                <ShieldCheck className="h-3 w-3" />
                              ) : (
                                <ShieldAlert className="h-3 w-3" />
                              )}
                              {u.verified
                                ? dict.admin.verified
                                : dict.admin.unverified}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void handleUpdateUser(u.id, {
                                  verified: !u.verified,
                                })
                              }
                              className={`rounded-lg border px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                                u.verified
                                  ? "border-white/15 bg-white/5 text-slate-300 hover:border-amber-400/40"
                                  : "border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                              }`}
                            >
                              {u.verified
                                ? dict.admin.unverifyUser
                                : dict.admin.verifyUser}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: DEALERSHIPS */}
          {activeTab === "dealers" && (
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0B111E]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 bg-[#070B14] font-mono uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Dealership</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Y-tunnus</th>
                    <th className="px-4 py-3">Rating</th>
                    <th className="px-4 py-3">Approved Stock</th>
                    <th className="px-4 py-3">Contact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {overview.dealers.map((d) => (
                    <tr
                      key={d.id}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-4 py-3 font-bold text-white text-sm">
                        {d.name}
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {d.city}, {d.region}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-400">
                        {d.yId}
                      </td>
                      <td className="px-4 py-3 font-bold text-amber-300 tabular-nums">
                        ★ {d.rating.toFixed(1)}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-emerald-300 tabular-nums">
                        {d.listingsCount}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-slate-200">{d.phone}</div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {d.email}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 5: INQUIRIES AUDIT LOG */}
          {activeTab === "inquiries" && (
            <div className="grid grid-cols-1 gap-3">
              {overview.inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-2xl border border-white/10 bg-[#0B111E] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-md bg-sky-500/15 border border-sky-400/30 px-2 py-0.5 font-mono font-bold text-sky-300">
                        {inq.type}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          inq.isRead
                            ? "bg-white/5 text-slate-400"
                            : "bg-amber-400/15 text-amber-300"
                        }`}
                      >
                        {inq.isRead ? "READ" : "UNREAD"}
                      </span>
                      <Link
                        href={`/${locale}/cars/${inq.carSlug}`}
                        target="_blank"
                        className="font-bold text-white hover:text-sky-400 transition-colors"
                      >
                        {inq.carTitle}
                      </Link>
                      <span className="text-slate-500">→ {inq.sellerName}</span>
                    </div>
                    <p className="text-sm text-slate-300">{inq.message}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-mono">
                      <span className="text-slate-200">{inq.buyerName}</span>
                      <span>{inq.buyerEmail}</span>
                      <span>{inq.buyerPhone}</span>
                      {inq.tradeInPlate && (
                        <span className="text-amber-300">
                          {dict.dashboard.tradeInOffer}: {inq.tradeInPlate}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 font-mono text-[11px] text-slate-500">
                    {new Date(inq.createdAt).toLocaleString(locale)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
