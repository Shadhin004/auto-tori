"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, User, ArrowRight, Eye, EyeOff } from "lucide-react";
import { FINNISH_REGIONS } from "@/lib/data/types";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n";
import { useToast } from "./ToastProvider";
import { VerifyEmailClient } from "./VerifyEmailClient";

export function AuthForm({
  mode,
  locale,
  dict,
  nextPath,
}: {
  mode: "login" | "register";
  locale: Locale;
  dict: Dictionary;
  nextPath?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [role, setRole] = useState<"NORMAL_SELLER" | "COMPANY">("NORMAL_SELLER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Helsinki");
  const [region, setRegion] = useState("Uusimaa");
  const [companyName, setCompanyName] = useState("");
  const [businessId, setBusinessId] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [companyHours, setCompanyHours] = useState("Ma–Pe 09–18, La 10–15");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (mode === "register" && password !== confirmPassword) {
      setErrorMsg(dict.auth.passwordMismatch);
      toast.error(dict.auth.passwordMismatch);
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : {
              role,
              email,
              password,
              confirmPassword,
              name,
              phone,
              city,
              region,
              locale,
              nextPath,
              ...(role === "COMPANY"
                ? {
                    companyName,
                    businessId,
                    companyAddress,
                    companyHours,
                    companyWebsite,
                  }
                : {}),
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (data.code === "EMAIL_NOT_VERIFIED") {
        setPendingVerificationEmail(data.email || email);
        toast.error(data.error || dict.auth.verifyTitle);
        return;
      }
      if (!res.ok) {
        throw new Error(data.error || dict.toasts.genericError);
      }

      if (data.requiresEmailVerification) {
        setPendingVerificationEmail(data.email || email);
        if (data.emailSent) {
          toast.success(dict.auth.verifyEmailSent);
        } else if (data.deliveryMode === "unconfigured") {
          toast.error(dict.auth.verifyProviderNotice);
        } else {
          toast.success(dict.auth.verifyEmailSent);
        }
        return;
      }

      toast.success(
        mode === "login"
          ? dict.toasts.loginSuccess
          : dict.toasts.registerSuccess
      );
      router.push(
        nextPath ||
          (data.user?.role === "ADMIN"
            ? `/${locale}/admin`
            : `/${locale}/dashboard`)
      );
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : dict.toasts.genericError;
      setErrorMsg(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (pendingVerificationEmail) {
    return (
      <VerifyEmailClient
        locale={locale}
        dict={dict}
        initialEmail={pendingVerificationEmail}
        nextPath={nextPath}
      />
    );
  }

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-hairline bg-surface p-6 sm:p-8 shadow-xs space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          {mode === "login" ? dict.auth.loginTitle : dict.auth.registerTitle}
        </h1>
        <p className="text-sm text-muted">
          {mode === "login"
            ? dict.auth.loginSubtitle
            : dict.auth.registerSubtitle}
        </p>
      </div>

      {nextPath && (
        <div className="rounded-xl border border-fjord/25 bg-fjord/5 px-4 py-3 text-xs sm:text-sm font-medium text-fjord">
          {dict.auth.loginRequiredNotice}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-copper/30 bg-copper/10 px-4 py-3 text-sm font-medium text-copper">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              {dict.auth.accountType}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("NORMAL_SELLER")}
                className={`rounded-2xl border p-4 text-left transition-colors ${
                  role === "NORMAL_SELLER"
                    ? "border-fjord bg-fjord/5"
                    : "border-hairline bg-canvas hover:border-fjord/40"
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold text-ink">
                  <User className="h-4 w-4 text-fjord" />
                  {dict.auth.normalSeller}
                </div>
                <p className="mt-1 text-xs text-muted">
                  {dict.auth.normalSellerDesc}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRole("COMPANY")}
                className={`rounded-2xl border p-4 text-left transition-colors ${
                  role === "COMPANY"
                    ? "border-fjord bg-fjord/5"
                    : "border-hairline bg-canvas hover:border-fjord/40"
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Building2 className="h-4 w-4 text-spruce" />
                  {dict.auth.companySeller}
                </div>
                <p className="mt-1 text-xs text-muted">
                  {dict.auth.companySellerDesc}
                </p>
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-muted mb-1">
              {dict.auth.email}
            </label>
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.fi"
              className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm focus:border-fjord focus:bg-surface focus:outline-none"
            />
          </div>

          <div className={mode === "register" ? "" : "sm:col-span-2"}>
            <label className="block text-xs font-semibold text-muted mb-1">
              {dict.auth.password}
            </label>
            <div className="relative">
              <input
                required
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 pr-10 text-sm focus:border-fjord focus:bg-surface focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? dict.auth.hidePassword
                    : dict.auth.showPassword
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted hover:text-ink cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {mode === "register" && (
              <p className="mt-1 text-[11px] text-muted">
                {dict.auth.passwordHint}
              </p>
            )}
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {dict.auth.confirmPassword}
              </label>
              <input
                required
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm focus:border-fjord focus:bg-surface focus:outline-none"
              />
            </div>
          )}

          {mode === "register" && (
            <>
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
                  placeholder="+358 40 123 4567"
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
            </>
          )}

          {mode === "register" && role === "COMPANY" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {dict.auth.companyName}
                </label>
                <input
                  required
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Esim. Espoon Auto Oy"
                  className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {dict.auth.businessId}
                </label>
                <input
                  required
                  type="text"
                  value={businessId}
                  onChange={(e) => setBusinessId(e.target.value)}
                  placeholder="1234567-8"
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
                  placeholder="Autotie 10, 02270 Espoo"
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
                  placeholder="https://example.fi"
                  className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm"
                />
              </div>
            </>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-fjord px-5 py-3 text-sm font-semibold text-white hover:bg-fjord-dark transition-colors disabled:opacity-50 cursor-pointer"
        >
          <span>
            {loading
              ? "..."
              : mode === "login"
              ? dict.auth.loginBtn
              : dict.auth.registerBtn}
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="border-t border-hairline pt-4 text-center text-sm text-muted">
        {mode === "login" ? (
          <>
            {dict.auth.noAccount}{" "}
            <Link
              href={
                nextPath
                  ? `/${locale}/register?next=${encodeURIComponent(nextPath)}`
                  : `/${locale}/register`
              }
              className="font-semibold text-fjord hover:underline"
            >
              {dict.nav.register}
            </Link>
          </>
        ) : (
          <>
            {dict.auth.hasAccount}{" "}
            <Link
              href={
                nextPath
                  ? `/${locale}/login?next=${encodeURIComponent(nextPath)}`
                  : `/${locale}/login`
              }
              className="font-semibold text-fjord hover:underline"
            >
              {dict.nav.login}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
