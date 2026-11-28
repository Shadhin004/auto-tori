"use client";

import React, { useState } from "react";
import {
  Phone,
  Mail,
  ShieldCheck,
  CalendarCheck,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import type { CarListing } from "@/lib/data/types";
import type { Dictionary } from "@/lib/i18n";
import { useToast } from "./ToastProvider";

export function ContactSellerPanel({
  car,
  dict,
}: {
  car: CarListing;
  dict: Dictionary;
}) {
  const toast = useToast();
  const [showPhone, setShowPhone] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [tradeInPlate, setTradeInPlate] = useState("");
  const [message, setMessage] = useState(dict.detail.contact.messageDefault);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [testDriveMode, setTestDriveMode] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carId: car.id,
          type: testDriveMode ? "test_drive" : "message",
          buyerName: name,
          buyerEmail: email,
          buyerPhone: phone || undefined,
          tradeInPlate: tradeInPlate || undefined,
          message,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || dict.toasts.genericError);
      }
      setSent(true);
      toast.success(dict.toasts.inquirySent);
    } catch (err) {
      const msg = err instanceof Error ? err.message : dict.toasts.genericError;
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-hairline bg-surface p-5 sm:p-6 space-y-5">
      {/* Seller Header */}
      <div className="flex items-start justify-between gap-3 border-b border-hairline pb-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-spruce">
            <ShieldCheck className="h-4 w-4" />
            {car.sellerType === "dealer"
              ? dict.detail.contact.verifiedDealer
              : dict.detail.contact.privateSeller}
          </div>
          <h3 className="text-lg font-bold text-ink mt-1">{car.sellerName}</h3>
          <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
            <MapPin className="h-3.5 w-3.5" />
            {car.locationCity}, {car.region}
          </p>
          {car.dealerYId && (
            <p className="text-[11px] text-muted mt-1 tabular-nums">
              {dict.detail.contact.yId}: {car.dealerYId}
              {car.dealerRating ? ` · ★ ${car.dealerRating.toFixed(1)}` : ""}
            </p>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setShowPhone((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-hairline bg-canvas px-4 py-2.5 text-sm font-semibold text-ink hover:border-fjord transition-colors tabular-nums"
        >
          <Phone className="h-4 w-4 text-fjord" />
          {showPhone ? car.phone : dict.detail.contact.showPhone}
        </button>

        <button
          type="button"
          onClick={() => {
            setTestDriveMode(true);
            setSent(false);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-copper px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition-opacity"
        >
          <CalendarCheck className="h-4 w-4" />
          {dict.detail.contact.bookTestDrive}
        </button>
      </div>

      {/* Inquiry Form */}
      {sent ? (
        <div className="rounded-xl border border-spruce/30 bg-spruce/10 p-4 space-y-1 text-spruce">
          <div className="flex items-center gap-2 text-sm font-bold">
            <CheckCircle2 className="h-4 w-4" />
            {dict.detail.contact.submittedTitle}
          </div>
          <p className="text-xs text-ink/80">{dict.detail.contact.submittedBody}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <h4 className="text-sm font-bold text-ink flex items-center gap-1.5">
            <Mail className="h-4 w-4 text-fjord" />
            {testDriveMode
              ? dict.detail.contact.bookTestDrive
              : dict.detail.contact.title}
          </h4>
          {errorMsg && (
            <p className="rounded-lg bg-copper/10 px-3 py-2 text-xs font-medium text-copper">
              {errorMsg}
            </p>
          )}
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={dict.detail.contact.namePlaceholder}
            className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm focus:border-fjord focus:bg-surface focus:outline-none"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={dict.detail.contact.emailPlaceholder}
              className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm focus:border-fjord focus:bg-surface focus:outline-none"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={dict.detail.contact.phonePlaceholder}
              className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm focus:border-fjord focus:bg-surface focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-muted mb-1">
              {dict.detail.contact.tradeInLabel}
            </label>
            <input
              type="text"
              value={tradeInPlate}
              onChange={(e) => setTradeInPlate(e.target.value.toUpperCase())}
              placeholder={dict.detail.contact.tradeInPlaceholder}
              className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2 text-sm font-mono uppercase focus:border-fjord focus:bg-surface focus:outline-none"
            />
          </div>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm focus:border-fjord focus:bg-surface focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-fjord px-4 py-3 text-sm font-semibold text-white hover:bg-fjord-dark transition-colors disabled:opacity-50"
          >
            {submitting ? "..." : dict.detail.contact.sendMessage}
          </button>
        </form>
      )}
    </div>
  );
}
