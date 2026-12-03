"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Search,
  Upload,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Loader2,
  X,
  Star,
  ImagePlus,
} from "lucide-react";
import {
  BODY_TYPE_KEYS,
  COLOR_KEYS,
  DRIVETRAIN_KEYS,
  FINNISH_REGIONS,
  FUEL_KEYS,
  MAKES_AND_MODELS,
  TRANSMISSION_KEYS,
  type BodyTypeKey,
  type ColorKey,
  type DrivetrainKey,
  type FuelKey,
  type TransmissionKey,
} from "@/lib/data/types";
import type { Locale } from "@/lib/i18n/config";
import type { SafeUser } from "@/lib/auth";
import { formatEur, type Dictionary } from "@/lib/i18n";
import { useToast } from "./ToastProvider";

const MAX_PHOTOS = 8;
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

async function optimizeImageFileForUpload(file: File): Promise<File> {
  if (file.size <= 1.8 * 1024 * 1024 || typeof document === "undefined") {
    return file;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const maxEdge = 1920;
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.86)
    );
    if (!blob || blob.size >= file.size) return file;
    const cleanBase = file.name.replace(/\.[^.]+$/, "") || "vehicle";
    return new File([blob], `${cleanBase}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}

const NORDIC_OPTIONS = [
  "Webasto / Eberspächer",
  "Lämpöpumppu / Heat pump",
  "Lämmitettävä ohjauspyörä",
  "Lämmitettävä tuulilasi",
  "Kahdet renkaat vanteineen",
  "Vetokoukku / Towbar",
];

export function SellCarWizard({
  locale,
  dict,
  initialPrice,
  currentUser,
}: {
  locale: Locale;
  dict: Dictionary;
  initialPrice?: number;
  currentUser: SafeUser;
}) {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [plate, setPlate] = useState("");
  const [lookupStatus, setLookupStatus] = useState<"idle" | "found" | "manual">("idle");
  const [lookupLoading, setLookupLoading] = useState(false);

  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [trim, setTrim] = useState("");
  const [year, setYear] = useState("");
  const [mileageKm, setMileageKm] = useState("");
  const [fuel, setFuel] = useState<FuelKey | "">("");
  const [transmission, setTransmission] = useState<TransmissionKey | "">("");
  const [drivetrain, setDrivetrain] = useState<DrivetrainKey | "">("");
  const [bodyType, setBodyType] = useState<BodyTypeKey | "">("");
  const [color, setColor] = useState<ColorKey | "">("");
  const [engineSizeLiters, setEngineSizeLiters] = useState("");
  const [powerHp, setPowerHp] = useState("");
  const [nextInspection, setNextInspection] = useState("");
  const [twoSetsOfTires, setTwoSetsOfTires] = useState(false);
  const [serviceBook, setServiceBook] = useState(false);
  const [vatDeductible, setVatDeductible] = useState(false);

  const [nordicEquipment, setNordicEquipment] = useState<string[]>([]);
  const [description, setDescription] = useState("");

  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [priceEur, setPriceEur] = useState(
    initialPrice ? String(initialPrice) : ""
  );
  const [locationCity, setLocationCity] = useState(currentUser.city || "");
  const [region, setRegion] = useState(currentUser.region || "");
  const [sellerType, setSellerType] = useState<"private" | "dealer">(
    currentUser.role === "COMPANY" ? "dealer" : "private"
  );
  const [sellerName, setSellerName] = useState(
    currentUser.companyName || currentUser.name
  );
  const [phone, setPhone] = useState(currentUser.phone || "");
  const [email, setEmail] = useState(currentUser.email);

  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [invalidFields, setInvalidFields] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);

  const clearInvalid = (field: string) => {
    setInvalidFields((prev) => {
      if (!prev.has(field)) return prev;
      const next = new Set(prev);
      next.delete(field);
      return next;
    });
  };

  const fieldRing = (field: string) =>
    invalidFields.has(field)
      ? "border-copper ring-2 ring-copper/20"
      : "border-hairline";

  const getInvalidFieldsForStep = (stepIdx: number): string[] => {
    const missing: string[] = [];
    if (stepIdx === 0) {
      if (!make.trim()) missing.push("make");
      if (!model.trim()) missing.push("model");
      const parsedYear = Number(year);
      if (
        !year.trim() ||
        !Number.isFinite(parsedYear) ||
        parsedYear < 1950 ||
        parsedYear > 2030
      ) {
        missing.push("year");
      }
      const parsedMileage = Number(mileageKm);
      if (
        !mileageKm.trim() ||
        !Number.isFinite(parsedMileage) ||
        parsedMileage < 0
      ) {
        missing.push("mileageKm");
      }
      if (!bodyType) missing.push("bodyType");
    } else if (stepIdx === 1) {
      if (!fuel) missing.push("fuel");
      if (!transmission) missing.push("transmission");
      if (!drivetrain) missing.push("drivetrain");
      if (!color) missing.push("color");
      const parsedPowerHp = Number(powerHp);
      if (
        !powerHp.trim() ||
        !Number.isFinite(parsedPowerHp) ||
        parsedPowerHp <= 0
      ) {
        missing.push("powerHp");
      }
    } else if (stepIdx === 3) {
      const parsedPrice = Number(priceEur);
      if (
        !priceEur.trim() ||
        !Number.isFinite(parsedPrice) ||
        parsedPrice <= 0
      ) {
        missing.push("priceEur");
      }
      if (!locationCity.trim()) missing.push("locationCity");
      if (!region.trim()) missing.push("region");
      if (!sellerName.trim()) missing.push("sellerName");
      if (!phone.trim()) missing.push("phone");
      if (!email.trim()) missing.push("email");
    }
    return missing;
  };

  const handleNextStep = () => {
    const missing = getInvalidFieldsForStep(step);
    if (missing.length > 0) {
      setInvalidFields(new Set(missing));
      toast.error(dict.sell.stepRequiredError);
      return;
    }
    setInvalidFields(new Set());
    setStep((s) => Math.min(4, s + 1));
  };

  const handleStepperClick = (targetIdx: number) => {
    if (targetIdx <= step) {
      setInvalidFields(new Set());
      setStep(targetIdx);
      return;
    }
    for (let s = step; s < targetIdx; s += 1) {
      const missing = getInvalidFieldsForStep(s);
      if (missing.length > 0) {
        setStep(s);
        setInvalidFields(new Set(missing));
        toast.error(dict.sell.stepRequiredError);
        return;
      }
    }
    setInvalidFields(new Set());
    setStep(targetIdx);
  };

  const suggestedPrice = useMemo(() => {
    const parsedYear = Number(year);
    const parsedMileage = Number(mileageKm);
    if (
      !year.trim() ||
      !mileageKm.trim() ||
      !Number.isFinite(parsedYear) ||
      parsedYear < 1970 ||
      !Number.isFinite(parsedMileage) ||
      parsedMileage < 0
    ) {
      return null;
    }
    const age = Math.max(0, 2026 - parsedYear);
    const base = 54000 - age * 4100 - Math.round(parsedMileage / 1000) * 140;
    const min = Math.max(4500, Math.round((base * 0.92) / 100) * 100);
    const max = Math.max(min + 2000, Math.round((base * 1.08) / 100) * 100);
    return { min, max };
  }, [year, mileageKm]);

  const handleLookup = async () => {
    if (!plate.trim()) return;
    setLookupLoading(true);
    try {
      const res = await fetch(
        `/api/plate-lookup?plate=${encodeURIComponent(plate.trim())}`
      );
      const data = await res.json();
      if (data.found) {
        if (data.make) setMake(data.make);
        if (data.model) setModel(data.model);
        if (data.trim) setTrim(data.trim);
        if (data.year !== undefined) setYear(String(data.year));
        if (data.latestOdometerKm !== undefined) {
          setMileageKm(String(data.latestOdometerKm));
        }
        if (data.fuel) setFuel(data.fuel);
        if (data.transmission) setTransmission(data.transmission);
        if (data.drivetrain) setDrivetrain(data.drivetrain);
        if (data.bodyType) setBodyType(data.bodyType);
        if (data.engineSizeLiters !== undefined) {
          setEngineSizeLiters(String(data.engineSizeLiters));
        } else if (data.fuel === "electric") {
          setEngineSizeLiters("");
        }
        if (data.powerHp !== undefined) setPowerHp(String(data.powerHp));
        if (data.nextInspection) setNextInspection(data.nextInspection);
        if (data.color) setColor(data.color);
        if (data.suggestedMinEur && data.suggestedMaxEur) {
          setPriceEur(
            String(
              Math.round((data.suggestedMinEur + data.suggestedMaxEur) / 2)
            )
          );
        }
        setLookupStatus("found");
      } else {
        setLookupStatus("manual");
      }
    } catch {
      setLookupStatus("manual");
    } finally {
      setLookupLoading(false);
    }
  };

  const toggleEquipment = (item: string) => {
    setNordicEquipment((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const uploadImageFiles = async (rawFiles: File[]) => {
    const remainingSlots = MAX_PHOTOS - selectedPhotos.length;
    if (remainingSlots <= 0) return;
    const picked = rawFiles
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, remainingSlots);
    if (picked.length === 0) return;

    setUploadingPhotos(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of picked) {
        const prepared = await optimizeImageFileForUpload(file);
        if (prepared.size > MAX_UPLOAD_BYTES) {
          toast.error(`${file.name}: ${dict.sell.fileTooLargeError}`);
          continue;
        }
        const formData = new FormData();
        formData.append("files", prepared);

        const res = await fetch("/api/uploads", {
          method: "POST",
          body: formData,
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
          toast.error(data.error || dict.auth.loginRequiredNotice);
          router.push(
            `/${locale}/login?next=${encodeURIComponent(`/${locale}/sell`)}`
          );
          return;
        }
        if (!res.ok) {
          throw new Error(data.error || dict.sell.uploadFailed);
        }
        if (Array.isArray(data.urls)) {
          uploadedUrls.push(...data.urls);
        }
      }

      if (uploadedUrls.length > 0) {
        setSelectedPhotos((prev) =>
          [...prev, ...uploadedUrls].slice(0, MAX_PHOTOS)
        );
        toast.success(dict.sell.uploadSuccess);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : dict.sell.uploadFailed
      );
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length > 0) {
      void uploadImageFiles(files);
    }
  };

  const handleDropPhotos = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragActive(false);
    const files = Array.from(e.dataTransfer.files ?? []);
    if (files.length > 0) {
      void uploadImageFiles(files);
    }
  };

  const handleSetCoverPhoto = (idx: number) => {
    setSelectedPhotos((prev) => {
      if (idx <= 0 || idx >= prev.length) return prev;
      const picked = prev[idx];
      return [picked, ...prev.filter((_, i) => i !== idx)];
    });
  };

  const handleRemovePhoto = async (url: string) => {
    setSelectedPhotos((prev) => prev.filter((item) => item !== url));
    try {
      await fetch("/api/uploads", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
    } catch {
      // Ignore cleanup failure for already removed preview item
    }
  };

  const handlePublish = async () => {
    for (const checkStep of [0, 1, 3]) {
      const missing = getInvalidFieldsForStep(checkStep);
      if (missing.length > 0) {
        setInvalidFields(new Set(missing));
        setStep(checkStep);
        toast.error(dict.sell.missingFieldsError);
        return;
      }
    }

    const parsedYear = Number(year);
    const parsedMileage = Number(mileageKm);
    const parsedPowerHp = Number(powerHp);
    const parsedPrice = Number(priceEur);

    setSubmitting(true);
    try {
      const res = await fetch("/api/cars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plate: plate.trim() || undefined,
          make: make.trim(),
          model: model.trim(),
          trim: trim.trim() || undefined,
          year: Math.round(parsedYear),
          mileageKm: Math.round(parsedMileage),
          fuel,
          transmission,
          drivetrain,
          bodyType,
          color,
          engineSizeLiters:
            fuel !== "electric" && engineSizeLiters.trim()
              ? Number(engineSizeLiters)
              : undefined,
          powerKw: Math.round(parsedPowerHp * 0.735),
          powerHp: Math.round(parsedPowerHp),
          nextInspection: nextInspection.trim() || undefined,
          twoSetsOfTires,
          serviceBook,
          vatDeductible,
          nordicEquipment,
          description:
            description.trim() ||
            `${make} ${model}${trim ? ` ${trim}` : ""} (${parsedYear}), ${parsedMileage} km.`,
          images:
            selectedPhotos.length > 0
              ? selectedPhotos
              : undefined,
          priceEur: Math.round(parsedPrice),
          locationCity: locationCity.trim(),
          region: region.trim(),
          sellerType,
          sellerName: sellerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          highlights: nordicEquipment.slice(0, 4),
        }),
      });
      const json = await res.json();
      if (res.status === 401) {
        toast.error(json.error || dict.auth.loginRequiredNotice);
        router.push(`/${locale}/login?next=${encodeURIComponent(`/${locale}/sell`)}`);
        return;
      }
      if (!res.ok) {
        throw new Error(json.error || dict.toasts.genericError);
      }
      if (json.car?.slug) {
        setPublishedSlug(json.car.slug);
        toast.success(dict.toasts.listingPublished);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : dict.toasts.genericError
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (publishedSlug) {
    return (
      <div className="rounded-3xl border border-spruce/30 bg-surface p-8 sm:p-12 text-center space-y-5 max-w-2xl mx-auto">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-spruce/15 text-spruce">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-ink">
          {dict.sell.publishedTitle}
        </h2>
        <p className="text-sm text-muted">{dict.sell.publishedBody}</p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href={`/${locale}/cars/${publishedSlug}`}
            className="inline-flex items-center gap-2 rounded-xl bg-fjord px-6 py-3 text-sm font-semibold text-white hover:bg-fjord-dark"
          >
            {dict.sell.viewListing}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={`/${locale}/cars`}
            className="inline-flex items-center rounded-xl border border-hairline bg-canvas px-6 py-3 text-sm font-semibold text-ink hover:bg-subtle"
          >
            {dict.nav.buyCars}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stepper */}
      <ol className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {dict.sell.steps.map((label, idx) => {
          const active = idx === step;
          const done = idx < step;
          return (
            <li key={label}>
              <button
                type="button"
                onClick={() => handleStepperClick(idx)}
                className={`w-full rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? "border-fjord bg-fjord/5 text-fjord"
                    : done
                    ? "border-spruce/30 bg-spruce/5 text-spruce"
                    : "border-hairline bg-surface text-muted"
                }`}
              >
                <div className="text-[11px] font-bold uppercase tracking-wider tabular-nums">
                  0{idx + 1}
                </div>
                <div className="text-xs sm:text-sm font-semibold truncate mt-0.5">
                  {label}
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8 space-y-6">
        {/* STEP 0: Plate lookup & basics */}
        {step === 0 && (
          <div className="space-y-6">
            <div className="rounded-xl border border-fjord/20 bg-fjord/5 p-4 sm:p-5 space-y-3">
              <label className="block text-sm font-bold text-ink">
                {dict.sell.platePrompt}
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="flex items-stretch rounded-xl border border-hairline bg-surface overflow-hidden flex-1 max-w-xs">
                  <span className="bg-[#003580] px-3 flex items-center text-xs font-bold text-white">
                    FIN
                  </span>
                  <input
                    type="text"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value.toUpperCase())}
                    placeholder="ABC-123"
                    className="w-full px-3.5 py-2.5 font-mono text-base font-bold uppercase tracking-wider text-ink focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleLookup}
                  disabled={lookupLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-fjord px-5 py-2.5 text-sm font-semibold text-white hover:bg-fjord-dark transition-colors"
                >
                  <Search className="h-4 w-4" />
                  {dict.sell.lookupBtn}
                </button>
              </div>
              <p className="text-xs text-muted">{dict.sell.plateHint}</p>
              {lookupStatus === "found" && (
                <p className="text-xs font-semibold text-spruce">
                  ✓ {dict.sell.lookupFound}
                </p>
              )}
              {lookupStatus === "manual" && (
                <p className="text-xs font-medium text-copper">
                  {dict.sell.lookupManual}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {dict.filters.make} <span className="text-copper">*</span>
                </label>
                <select
                  value={make}
                  onChange={(e) => {
                    const nextMake = e.target.value;
                    setMake(nextMake);
                    setModel("");
                    clearInvalid("make");
                  }}
                  className={`w-full rounded-xl border bg-canvas px-3 py-2.5 text-sm text-ink ${fieldRing("make")}`}
                >
                  <option value="">{dict.sell.selectPlaceholder}</option>
                  {make && !(make in MAKES_AND_MODELS) && (
                    <option value={make}>{make}</option>
                  )}
                  {Object.keys(MAKES_AND_MODELS).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {dict.filters.model} <span className="text-copper">*</span>
                </label>
                <input
                  type="text"
                  list="sell-model-suggestions"
                  value={model}
                  onChange={(e) => {
                    setModel(e.target.value);
                    clearInvalid("model");
                  }}
                  placeholder="XC60, Corolla, Model 3..."
                  className={`w-full rounded-xl border bg-canvas px-3 py-2.5 text-sm text-ink ${fieldRing("model")}`}
                />
                {make && MAKES_AND_MODELS[make] && (
                  <datalist id="sell-model-suggestions">
                    {MAKES_AND_MODELS[make].map((mod) => (
                      <option key={mod} value={mod} />
                    ))}
                  </datalist>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  Trim / Malliversio
                </label>
                <input
                  type="text"
                  value={trim}
                  onChange={(e) => setTrim(e.target.value)}
                  placeholder="Business, M Sport, Long Range..."
                  className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {dict.detail.specs.year} <span className="text-copper">*</span>
                </label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => {
                    setYear(e.target.value);
                    clearInvalid("year");
                  }}
                  placeholder="2023"
                  className={`w-full rounded-xl border bg-canvas px-3 py-2.5 text-sm tabular-nums ${fieldRing("year")}`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {dict.detail.specs.mileage} <span className="text-copper">*</span>
                </label>
                <input
                  type="number"
                  step={1000}
                  value={mileageKm}
                  onChange={(e) => {
                    setMileageKm(e.target.value);
                    clearInvalid("mileageKm");
                  }}
                  placeholder="45000"
                  className={`w-full rounded-xl border bg-canvas px-3 py-2.5 text-sm tabular-nums ${fieldRing("mileageKm")}`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {dict.filters.bodyType} <span className="text-copper">*</span>
                </label>
                <select
                  value={bodyType}
                  onChange={(e) => {
                    setBodyType(e.target.value as BodyTypeKey | "");
                    clearInvalid("bodyType");
                  }}
                  className={`w-full rounded-xl border bg-canvas px-3 py-2.5 text-sm ${fieldRing("bodyType")}`}
                >
                  <option value="">{dict.sell.selectPlaceholder}</option>
                  {BODY_TYPE_KEYS.map((b) => (
                    <option key={b} value={b}>
                      {dict.enums.bodyType[b]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 1: Tech & Condition */}
        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {dict.filters.fuel} <span className="text-copper">*</span>
              </label>
              <select
                value={fuel}
                onChange={(e) => {
                  const nextFuel = e.target.value as FuelKey | "";
                  setFuel(nextFuel);
                  clearInvalid("fuel");
                  if (nextFuel === "electric") {
                    setEngineSizeLiters("");
                  }
                }}
                className={`w-full rounded-xl border bg-canvas px-3 py-2.5 text-sm ${fieldRing("fuel")}`}
              >
                <option value="">{dict.sell.selectPlaceholder}</option>
                {FUEL_KEYS.map((f) => (
                  <option key={f} value={f}>
                    {dict.enums.fuel[f]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {dict.filters.transmission} <span className="text-copper">*</span>
              </label>
              <select
                value={transmission}
                onChange={(e) => {
                  setTransmission(e.target.value as TransmissionKey | "");
                  clearInvalid("transmission");
                }}
                className={`w-full rounded-xl border bg-canvas px-3 py-2.5 text-sm ${fieldRing("transmission")}`}
              >
                <option value="">{dict.sell.selectPlaceholder}</option>
                {TRANSMISSION_KEYS.map((t) => (
                  <option key={t} value={t}>
                    {dict.enums.transmission[t]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {dict.filters.drivetrain} <span className="text-copper">*</span>
              </label>
              <select
                value={drivetrain}
                onChange={(e) => {
                  setDrivetrain(e.target.value as DrivetrainKey | "");
                  clearInvalid("drivetrain");
                }}
                className={`w-full rounded-xl border bg-canvas px-3 py-2.5 text-sm ${fieldRing("drivetrain")}`}
              >
                <option value="">{dict.sell.selectPlaceholder}</option>
                {DRIVETRAIN_KEYS.map((d) => (
                  <option key={d} value={d}>
                    {dict.enums.drivetrain[d]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {dict.filters.color} <span className="text-copper">*</span>
              </label>
              <select
                value={color}
                onChange={(e) => {
                  setColor(e.target.value as ColorKey | "");
                  clearInvalid("color");
                }}
                className={`w-full rounded-xl border bg-canvas px-3 py-2.5 text-sm ${fieldRing("color")}`}
              >
                <option value="">{dict.sell.selectPlaceholder}</option>
                {COLOR_KEYS.map((c) => (
                  <option key={c} value={c}>
                    {dict.enums.color[c]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {dict.detail.specs.engineSize} (l)
              </label>
              <input
                type="number"
                step="0.1"
                disabled={fuel === "electric"}
                value={fuel === "electric" ? "" : engineSizeLiters}
                onChange={(e) => setEngineSizeLiters(e.target.value)}
                placeholder={fuel === "electric" ? "—" : "2.0"}
                className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm tabular-nums disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {dict.detail.specs.power} (hv) <span className="text-copper">*</span>
              </label>
              <input
                type="number"
                value={powerHp}
                onChange={(e) => {
                  setPowerHp(e.target.value);
                  clearInvalid("powerHp");
                }}
                placeholder="204"
                className={`w-full rounded-xl border bg-canvas px-3 py-2.5 text-sm tabular-nums ${fieldRing("powerHp")}`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {dict.detail.specs.nextInspection}
              </label>
              <input
                type="text"
                value={nextInspection}
                onChange={(e) => setNextInspection(e.target.value)}
                placeholder="06/2027"
                className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm tabular-nums"
              />
            </div>

            <div className="sm:col-span-3 flex flex-wrap gap-5 pt-2">
              <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={twoSetsOfTires}
                  onChange={(e) => setTwoSetsOfTires(e.target.checked)}
                  className="h-4 w-4 accent-fjord"
                />
                {dict.filters.twoSetsOfTires}
              </label>
              <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={serviceBook}
                  onChange={(e) => setServiceBook(e.target.checked)}
                  className="h-4 w-4 accent-fjord"
                />
                {dict.detail.specs.serviceBook}
              </label>
              <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={vatDeductible}
                  onChange={(e) => setVatDeductible(e.target.checked)}
                  className="h-4 w-4 accent-fjord"
                />
                {dict.filters.vatDeductible}
              </label>
            </div>
          </div>
        )}

        {/* STEP 2: Equipment & Description */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-bold text-ink mb-3">
                {dict.detail.equipmentGroups.nordic}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {NORDIC_OPTIONS.map((item) => {
                  const checked = nordicEquipment.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleEquipment(item)}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                        checked
                          ? "border-fjord bg-fjord/10 text-fjord"
                          : "border-hairline bg-canvas text-ink/80"
                      }`}
                    >
                      {checked ? "✓ " : ""}
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-ink mb-2">
                {dict.detail.descriptionTitle}
              </label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Kerro auton historiasta, huolloista ja renkaiden kunnosta..."
                className="w-full rounded-xl border border-hairline bg-canvas px-4 py-3 text-sm focus:border-fjord focus:bg-surface focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* STEP 3: Photos & Pricing */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center rounded-xl border border-spruce/25 bg-spruce/5 p-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-spruce flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  {dict.sell.marketGuide}
                </div>
                <div className="text-xl font-extrabold text-ink tabular-nums mt-1">
                  {suggestedPrice
                    ? `${formatEur(suggestedPrice.min, locale)} – ${formatEur(suggestedPrice.max, locale)}`
                    : "—"}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {dict.filters.priceRange} <span className="text-copper">*</span>
                </label>
                <input
                  type="number"
                  step={100}
                  value={priceEur}
                  onChange={(e) => {
                    setPriceEur(e.target.value);
                    clearInvalid("priceEur");
                  }}
                  placeholder="29900"
                  className={`w-full rounded-xl border bg-surface px-4 py-2.5 text-lg font-bold text-fjord tabular-nums ${fieldRing("priceEur")}`}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-ink">
                  {dict.sell.selectPresetPhotos} ({selectedPhotos.length}/
                  {MAX_PHOTOS})
                </h3>
                {uploadingPhotos && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-fjord">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {dict.sell.uploadingPhotos}
                  </span>
                )}
              </div>

              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDropPhotos}
                className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors cursor-pointer ${
                  dragActive
                    ? "border-fjord bg-fjord/10"
                    : "border-hairline bg-canvas hover:border-fjord/60"
                } ${
                  uploadingPhotos || selectedPhotos.length >= MAX_PHOTOS
                    ? "opacity-60 pointer-events-none"
                    : ""
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-fjord/10 text-fjord">
                  {uploadingPhotos ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Upload className="h-5 w-5" />
                  )}
                </div>
                <div className="text-sm font-semibold text-ink">
                  {uploadingPhotos
                    ? dict.sell.uploadingPhotos
                    : dict.sell.uploadPhotos}
                </div>
                <p className="text-xs text-muted max-w-md">
                  {dict.sell.uploadDropHint}
                </p>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  disabled={uploadingPhotos || selectedPhotos.length >= MAX_PHOTOS}
                  onChange={handleFileInputChange}
                  className="hidden"
                />
              </label>

              {selectedPhotos.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {selectedPhotos.map((src, idx) => (
                    <div
                      key={`${src}-${idx}`}
                      className={`group relative aspect-[16/10] overflow-hidden rounded-xl border-2 bg-subtle ${
                        idx === 0 ? "border-fjord" : "border-hairline"
                      }`}
                    >
                      <Image
                        src={src}
                        alt={`Uploaded vehicle ${idx + 1}`}
                        fill
                        sizes="240px"
                        className="object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute left-2 top-2 rounded-md bg-fjord px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                          {dict.sell.coverPhoto}
                        </span>
                      )}
                      <div className="absolute right-2 top-2 flex items-center gap-1">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => handleSetCoverPhoto(idx)}
                            title={dict.sell.makeCover}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/65 text-white hover:bg-fjord transition-colors cursor-pointer"
                          >
                            <Star className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleRemovePhoto(src)}
                          title={dict.sell.removePhoto}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/65 text-white hover:bg-copper transition-colors cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-hairline bg-canvas px-4 py-3 text-xs text-muted">
                  <ImagePlus className="h-4 w-4 text-muted shrink-0" />
                  <span>{dict.sell.noPhotosUploaded}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-hairline pt-5">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {dict.filters.sellerType}
                </label>
                <select
                  value={sellerType}
                  onChange={(e) =>
                    setSellerType(e.target.value as "private" | "dealer")
                  }
                  className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm"
                >
                  <option value="private">{dict.filters.private}</option>
                  <option value="dealer">{dict.filters.dealer}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  Kaupunki / City <span className="text-copper">*</span>
                </label>
                <input
                  type="text"
                  value={locationCity}
                  onChange={(e) => {
                    setLocationCity(e.target.value);
                    clearInvalid("locationCity");
                  }}
                  className={`w-full rounded-xl border bg-canvas px-3 py-2.5 text-sm ${fieldRing("locationCity")}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {dict.filters.region} <span className="text-copper">*</span>
                </label>
                <select
                  value={region}
                  onChange={(e) => {
                    setRegion(e.target.value);
                    clearInvalid("region");
                  }}
                  className={`w-full rounded-xl border bg-canvas px-3 py-2.5 text-sm ${fieldRing("region")}`}
                >
                  <option value="">{dict.sell.selectPlaceholder}</option>
                  {FINNISH_REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={sellerName}
                onChange={(e) => {
                  setSellerName(e.target.value);
                  clearInvalid("sellerName");
                }}
                placeholder={`${dict.detail.contact.namePlaceholder} *`}
                className={`rounded-xl border bg-canvas px-3 py-2.5 text-sm ${fieldRing("sellerName")}`}
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  clearInvalid("phone");
                }}
                placeholder={`${dict.detail.contact.phonePlaceholder} *`}
                className={`rounded-xl border bg-canvas px-3 py-2.5 text-sm ${fieldRing("phone")}`}
              />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearInvalid("email");
                }}
                placeholder={`${dict.detail.contact.emailPlaceholder} *`}
                className={`rounded-xl border bg-canvas px-3 py-2.5 text-sm ${fieldRing("email")}`}
              />
            </div>
          </div>
        )}

        {/* STEP 4: Preview & Publish */}
        {step === 4 && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-5 space-y-2.5">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-hairline bg-subtle flex items-center justify-center text-xs text-muted">
                {selectedPhotos[0] ? (
                  <Image
                    src={selectedPhotos[0]}
                    alt={`${make || "Vehicle"} ${model}`}
                    fill
                    sizes="400px"
                    className="object-cover"
                  />
                ) : (
                  <span>{dict.sell.noPhotosUploaded}</span>
                )}
              </div>
              {selectedPhotos.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {selectedPhotos.slice(1, 5).map((src, idx) => (
                    <div
                      key={`${src}-${idx}`}
                      className="relative aspect-[16/10] overflow-hidden rounded-lg border border-hairline bg-subtle"
                    >
                      <Image
                        src={src}
                        alt={`Preview ${idx + 2}`}
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="md:col-span-7 space-y-3">
              <span className="fin-plate">
                <span className="fin-plate-band">FIN</span>
                <span className="fin-plate-code">{plate || "—"}</span>
              </span>
              <h3 className="text-2xl font-extrabold text-ink">
                {[make, model, trim].filter(Boolean).join(" ") || "—"}
              </h3>
              <div className="text-2xl font-extrabold text-fjord tabular-nums">
                {priceEur && Number(priceEur) > 0
                  ? formatEur(Number(priceEur), locale)
                  : "—"}
              </div>
              <p className="text-sm text-muted">
                {year || "—"} ·{" "}
                {mileageKm !== "" && Number.isFinite(Number(mileageKm))
                  ? `${Number(mileageKm).toLocaleString()} km`
                  : "—"}{" "}
                · {fuel ? dict.enums.fuel[fuel] : "—"} ·{" "}
                {transmission ? dict.enums.transmission[transmission] : "—"} ·{" "}
                {[locationCity, region].filter(Boolean).join(", ") || "—"}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {nordicEquipment.map((eq) => (
                  <span
                    key={eq}
                    className="rounded-lg bg-subtle px-2.5 py-1 text-xs font-medium text-ink"
                  >
                    {eq}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Wizard Navigation */}
        <div className="flex items-center justify-between border-t border-hairline pt-5">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-canvas px-4 py-2.5 text-sm font-semibold text-ink disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            {dict.sell.prevStep}
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex items-center gap-1.5 rounded-xl bg-fjord px-5 py-2.5 text-sm font-semibold text-white hover:bg-fjord-dark cursor-pointer"
            >
              {dict.sell.nextStep}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting || uploadingPhotos}
              onClick={handlePublish}
              className="inline-flex items-center gap-2 rounded-xl bg-copper px-6 py-3 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50"
            >
              {submitting ? dict.sell.publishing : dict.sell.publishBtn}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
