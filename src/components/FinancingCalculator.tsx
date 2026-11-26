"use client";

import React, { useMemo, useState } from "react";
import { Calculator, CheckCircle2 } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { formatEur, type Dictionary } from "@/lib/i18n";

export function FinancingCalculator({
  priceEur,
  locale,
  dict,
}: {
  priceEur: number;
  locale: Locale;
  dict: Dictionary;
}) {
  const [downPercent, setDownPercent] = useState(20);
  const [months, setMonths] = useState(60);
  const [balloonPercent, setBalloonPercent] = useState(20);
  const [apr] = useState(4.9);
  const [requested, setRequested] = useState(false);

  const calculation = useMemo(() => {
    const downPayment = Math.round((priceEur * downPercent) / 100);
    const balloon = Math.round((priceEur * balloonPercent) / 100);
    const principal = Math.max(0, priceEur - downPayment);
    const monthlyRate = apr / 100 / 12;

    // Standard amortized loan with optional balloon residual
    const pvBalloon = balloon / Math.pow(1 + monthlyRate, months);
    const netPrincipal = Math.max(0, principal - pvBalloon);
    const monthly =
      monthlyRate > 0
        ? (netPrincipal * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
          (Math.pow(1 + monthlyRate, months) - 1)
        : netPrincipal / months;

    return {
      downPayment,
      balloon,
      principal,
      monthly: Math.max(49, Math.round(monthly)),
    };
  }, [priceEur, downPercent, months, balloonPercent, apr]);

  return (
    <div className="rounded-2xl border border-hairline bg-surface p-5 sm:p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-ink flex items-center gap-2">
            <Calculator className="h-4 w-4 text-fjord" />
            {dict.detail.financing.title}
          </h3>
          <p className="text-xs text-muted mt-1">{dict.detail.financing.subtitle}</p>
        </div>
        <span className="rounded-lg bg-subtle px-2.5 py-1 text-xs font-semibold text-ink tabular-nums">
          {dict.detail.financing.interestRate} {apr}%
        </span>
      </div>

      {/* Big monthly figure */}
      <div className="rounded-xl bg-fjord/5 border border-fjord/15 p-4 flex items-center justify-between">
        <div>
          <div className="text-xs font-medium text-muted">
            {dict.detail.financing.estimatedMonthly}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-fjord tabular-nums mt-0.5">
            {formatEur(calculation.monthly, locale)}
            <span className="text-sm font-medium text-muted">
              {" "}
              {dict.card.perMonth}
            </span>
          </div>
        </div>
        <div className="text-right text-xs text-muted tabular-nums">
          <div>{dict.detail.financing.creditAmount}</div>
          <div className="font-semibold text-ink text-sm">
            {formatEur(calculation.principal, locale)}
          </div>
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-4 text-xs">
        <div>
          <div className="flex justify-between mb-1">
            <span className="font-medium text-ink">
              {dict.detail.financing.downPayment} ({downPercent}%)
            </span>
            <span className="font-semibold tabular-nums">
              {formatEur(calculation.downPayment, locale)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={50}
            step={5}
            value={downPercent}
            onChange={(e) => setDownPercent(Number(e.target.value))}
            className="w-full accent-fjord"
          />
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="font-medium text-ink">
              {dict.detail.financing.termMonths}
            </span>
            <span className="font-semibold tabular-nums">
              {months} {dict.detail.financing.monthsUnit}
            </span>
          </div>
          <input
            type="range"
            min={12}
            max={72}
            step={12}
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="w-full accent-fjord"
          />
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="font-medium text-ink">
              {dict.detail.financing.balloon} ({balloonPercent}%)
            </span>
            <span className="font-semibold tabular-nums">
              {formatEur(calculation.balloon, locale)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={35}
            step={5}
            value={balloonPercent}
            onChange={(e) => setBalloonPercent(Number(e.target.value))}
            className="w-full accent-fjord"
          />
        </div>
      </div>

      {requested ? (
        <div className="flex items-center gap-2 rounded-xl bg-spruce/10 p-3 text-xs font-semibold text-spruce">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {dict.detail.financing.appliedNote}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRequested(true)}
          className="w-full rounded-xl border border-fjord bg-surface px-4 py-2.5 text-sm font-semibold text-fjord hover:bg-fjord hover:text-white transition-colors"
        >
          {dict.detail.financing.applyCta}
        </button>
      )}
    </div>
  );
}
