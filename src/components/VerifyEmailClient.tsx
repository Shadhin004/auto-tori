"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  MailCheck,
  Loader2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n";
import { useToast } from "./ToastProvider";

export function VerifyEmailClient({
  locale,
  dict,
  initialToken,
  initialEmail,
  nextPath,
}: {
  locale: Locale;
  dict: Dictionary;
  initialToken?: string;
  initialEmail?: string;
  nextPath?: string;
}) {
  const router = useRouter();
  const toast = useToast();

  const [email, setEmail] = useState(initialEmail || "");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<
    "idle" | "verifying" | "verified" | "error"
  >(initialToken ? "verifying" : "idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!initialToken) return;
    let active = true;

    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: initialToken }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          setStatus("error");
          const msg = data.error || dict.toasts.genericError;
          setErrorMsg(msg);
          toast.error(msg);
          return;
        }
        setStatus("verified");
        toast.success(dict.auth.verifySuccess);
        const target =
          nextPath ||
          (data.user?.role === "ADMIN"
            ? `/${locale}/admin`
            : `/${locale}/dashboard`);
        setTimeout(() => {
          router.push(target);
          router.refresh();
        }, 900);
      })
      .catch(() => {
        if (!active) return;
        setStatus("error");
        setErrorMsg(dict.toasts.genericError);
      });

    return () => {
      active = false;
    };
  }, [initialToken, locale, nextPath, dict, router, toast]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("verifying");
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || dict.toasts.genericError);
      }
      setStatus("verified");
      toast.success(dict.auth.verifySuccess);
      const target =
        nextPath ||
        (data.user?.role === "ADMIN"
          ? `/${locale}/admin`
          : `/${locale}/dashboard`);
      router.push(target);
      router.refresh();
    } catch (err) {
      setStatus("error");
      const msg = err instanceof Error ? err.message : dict.toasts.genericError;
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  const handleResend = async () => {
    if (!email.trim() || cooldown > 0) return;
    setResending(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, nextPath }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.retryAfterSeconds) setCooldown(data.retryAfterSeconds);
        throw new Error(data.error || dict.toasts.genericError);
      }
      if (data.alreadyVerified) {
        toast.success(dict.auth.verifySuccess);
        router.push(`/${locale}/login`);
        return;
      }
      setCooldown(60);
      if (data.emailSent) {
        toast.success(dict.auth.verifyEmailSent);
      } else {
        toast.error(dict.auth.verifyProviderNotice);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : dict.toasts.genericError;
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-hairline bg-surface p-7 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-col items-center text-center space-y-2.5">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-full ${
            status === "verified"
              ? "bg-spruce/15 text-spruce"
              : status === "error"
              ? "bg-copper/15 text-copper"
              : "bg-fjord/10 text-fjord"
          }`}
        >
          {status === "verifying" ? (
            <Loader2 className="h-7 w-7 animate-spin" />
          ) : status === "verified" ? (
            <CheckCircle2 className="h-7 w-7" />
          ) : status === "error" ? (
            <AlertTriangle className="h-7 w-7" />
          ) : (
            <MailCheck className="h-7 w-7" />
          )}
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          {dict.auth.verifyTitle}
        </h1>
        {status === "verified" ? (
          <p className="text-sm font-medium text-spruce">
            {dict.auth.verifySuccess}
          </p>
        ) : (
          <p className="text-sm text-muted">
            {dict.auth.verifySubtitle}{" "}
            {email && <strong className="text-ink">{email}</strong>}
          </p>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-copper/30 bg-copper/10 px-4 py-3 text-sm font-medium text-copper">
          {errorMsg}
        </div>
      )}

      {status !== "verified" && (
        <form onSubmit={handleVerifyCode} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-muted mb-1">
              {dict.auth.email}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.fi"
              className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm focus:border-fjord focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1">
              {dict.auth.verifyCodeLabel}
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={code}
              onChange={(e) =>
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder={dict.auth.verifyCodePlaceholder}
              className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-3 text-center font-mono text-2xl font-bold tracking-[0.35em] focus:border-fjord focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={status === "verifying"}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-fjord px-5 py-3 text-sm font-semibold text-white hover:bg-fjord-dark disabled:opacity-50 cursor-pointer"
          >
            {status === "verifying"
              ? dict.auth.verifyingBtn
              : dict.auth.verifyBtn}
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={resending || cooldown > 0 || !email.trim()}
            onClick={() => void handleResend()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-hairline bg-canvas px-4 py-2.5 text-xs font-semibold text-ink hover:border-fjord disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
            />
            {cooldown > 0
              ? dict.auth.resendWait.replace("{seconds}", String(cooldown))
              : dict.auth.resendBtn}
          </button>
        </form>
      )}

      <div className="border-t border-hairline pt-4 text-center text-sm">
        <Link
          href={`/${locale}/login`}
          className="font-semibold text-fjord hover:underline"
        >
          {dict.auth.verifyBackToLogin}
        </Link>
      </div>
    </div>
  );
}
