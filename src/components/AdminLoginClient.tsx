"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Terminal,
  Lock,
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  KeyRound,
} from "lucide-react";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n";
import { useToast } from "./ToastProvider";

export function AdminLoginClient({
  locale,
  dict,
  currentNonAdminEmail,
}: {
  locale: Locale;
  dict: Dictionary;
  currentNonAdminEmail?: string | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || dict.toasts.genericError);
      }

      if (data.user?.role !== "ADMIN") {
        await fetch("/api/auth/logout", { method: "POST" });
        throw new Error(dict.admin.notAdminTitle);
      }

      toast.success(dict.toasts.loginSuccess);
      router.push(`/${locale}/admin`);
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : dict.toasts.genericError;
      setErrorMsg(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#05080F] text-slate-100">
      {/* Technical backdrop grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.05)_1px,transparent_1px)] bg-[size:36px_36px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[620px] -translate-x-1/2 rounded-full bg-sky-500/12 blur-[120px]"
      />

      {/* Top Console Header */}
      <header className="relative z-10 flex items-center justify-between border-b border-white/10 bg-[#070B14]/80 px-6 py-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-400">
            <Terminal className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-sky-400">
              {dict.admin.consoleBadge}
            </div>
            <div className="text-sm font-bold text-white">
              {dict.admin.consoleTitle}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-white/10 bg-white/5 p-0.5 text-xs font-mono">
            {LOCALES.map((loc) => (
              <Link
                key={loc}
                href={`/${loc}/admin/login`}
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
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {dict.admin.backToSite}
          </Link>
        </div>
      </header>

      {/* Main Auth Module */}
      <main className="relative z-10 flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0B111E]/95 p-7 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-sky-300">
              <Lock className="h-3 w-3" />
              RBAC · ADMIN ONLY
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              {dict.admin.loginTitle}
            </h1>
            <p className="text-sm text-slate-400">{dict.admin.loginSubtitle}</p>
          </div>

          {currentNonAdminEmail && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200 space-y-2">
              <div className="flex items-start gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                <span>
                  {dict.admin.notAdminBody} ({currentNonAdminEmail})
                </span>
              </div>
              <Link
                href={`/${locale}/dashboard`}
                className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:underline"
              >
                {dict.admin.openUserDashboard}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-mono uppercase tracking-wider text-slate-400">
                {dict.auth.email}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@autotori.fi"
                className="w-full rounded-xl border border-white/15 bg-[#06090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-mono uppercase tracking-wider text-slate-400">
                {dict.auth.password}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-[#06090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? "..." : dict.auth.loginBtn}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="border-t border-white/10 pt-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400">
              <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
              {dict.auth.demoTitle}
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setEmail("admin@autotori.fi");
                setPassword("admin1234");
                void performLogin("admin@autotori.fi", "admin1234");
              }}
              className="w-full flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                {dict.admin.demoAdmin}
              </span>
              <span className="font-mono text-[11px] text-emerald-400">
                admin1234
              </span>
            </button>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/5 px-6 py-3 text-center text-[11px] font-mono text-slate-500">
        AUTOTORI MODERATION & OPS CONSOLE · ISOLATED SESSION SHELL
      </footer>
    </div>
  );
}
