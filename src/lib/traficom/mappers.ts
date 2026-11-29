import type {
  BodyTypeKey,
  ColorKey,
  DrivetrainKey,
  FuelKey,
  TransmissionKey,
} from "@/lib/data/types";

export interface TraficomRawCsvRow {
  ajoneuvoluokka?: string | null;
  ensirekisterointipvm?: string | null;
  ajoneuvoryhma?: string | number | null;
  ajoneuvonkaytto?: string | null;
  variantti?: string | null;
  versio?: string | null;
  kayttoonottopvm?: string | null;
  vari?: string | null;
  ovienLukumaara?: string | number | null;
  korityyppi?: string | null;
  ohjaamotyyppi?: string | number | null;
  istumapaikkojenLkm?: string | number | null;
  omamassa?: string | number | null;
  teknSuurinSallKokmassa?: string | number | null;
  tieliikSuurinSallKokmassa?: string | number | null;
  ajonKokPituus?: string | number | null;
  ajonLeveys?: string | number | null;
  ajonKorkeus?: string | number | null;
  kayttovoima?: string | null;
  iskutilavuus?: string | number | null;
  suurinNettoteho?: string | number | null;
  sylintereidenLkm?: string | number | null;
  ahdin?: string | boolean | null;
  sahkohybridi?: string | boolean | null;
  sahkohybridinLuokka?: string | null;
  merkkiSelvakielinen?: string | null;
  mallimerkinta?: string | null;
  vaihteisto?: string | null;
  vaihteidenLkm?: string | number | null;
  kaupallinenNimi?: string | null;
  voimanvalJaTehostamistapa?: string | null;
  tyyppihyvaksyntanro?: string | null;
  yksittaisKayttovoima?: string | null;
  kunta?: string | null;
  Co2?: string | number | null;
  co2?: string | number | null;
  matkamittarilukema?: string | number | null;
  alue?: string | null;
  valmistenumero2?: string | null;
  jarnro?: string | number | null;
}

export interface NormalizedTraficomVehicle {
  jarnro: number | null;
  vinPrefix: string | null;
  vehicleClass: string;
  make: string;
  model: string;
  trim: string;
  year: number;
  fuel: FuelKey;
  transmission: TransmissionKey;
  drivetrain: DrivetrainKey;
  bodyType: BodyTypeKey;
  displacementCc: number | null;
  engineSizeLiters: number | null;
  powerKw: number;
  powerHp: number;
  co2Gkm: number;
  doors: number | null;
  seats: number | null;
  curbWeightKg: number | null;
  grossWeightKg: number | null;
  lengthMm: number | null;
  widthMm: number | null;
  heightMm: number | null;
  latestOdometerKm: number | null;
  firstRegistrationDate: string | null;
  color: ColorKey;
  municipalityCode: string | null;
  locationCity?: string;
  region?: string;
  rawFuelCode: string | null;
  rawGearboxCode: string | null;
  rawBodyTypeCode: string | null;
  electricHybrid: boolean;
}

export const TRAFICOM_MUNICIPALITIES: Record<
  string,
  { city: string; region: string }
> = {
  "091": { city: "Helsinki", region: "Uusimaa" },
  "049": { city: "Espoo", region: "Uusimaa" },
  "092": { city: "Vantaa", region: "Uusimaa" },
  "837": { city: "Tampere", region: "Pirkanmaa" },
  "853": { city: "Turku", region: "Varsinais-Suomi" },
  "564": { city: "Oulu", region: "Pohjois-Pohjanmaa" },
  "297": { city: "Kuopio", region: "Pohjois-Savo" },
  "179": { city: "Jyväskylä", region: "Keski-Suomi" },
  "398": { city: "Lahti", region: "Päijät-Häme" },
  "609": { city: "Pori", region: "Satakunta" },
  "167": { city: "Joensuu", region: "Pohjois-Karjala" },
  "405": { city: "Lappeenranta", region: "Etelä-Karjala" },
  "698": { city: "Rovaniemi", region: "Lappi" },
  "905": { city: "Vaasa", region: "Pohjanmaa" },
  "743": { city: "Seinäjoki", region: "Etelä-Pohjanmaa" },
};

export function toNullableInt(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const n = Number(String(val).replace(",", ".").trim());
  return Number.isFinite(n) ? Math.round(n) : null;
}

export function toNullableFloat(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const n = Number(String(val).replace(",", ".").trim());
  return Number.isFinite(n) ? n : null;
}

export function toNullableBool(val: unknown): boolean | null {
  if (val === null || val === undefined || val === "") return null;
  if (typeof val === "boolean") return val;
  const norm = String(val).trim().toLowerCase();
  if (norm === "k" || norm === "kyllä" || norm === "true" || norm === "1" || norm === "y") {
    return true;
  }
  if (norm === "e" || norm === "ei" || norm === "false" || norm === "0" || norm === "n") {
    return false;
  }
  return null;
}

export function normalizeTraficomDate(raw: unknown): string | null {
  const s = String(raw ?? "").trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  if (/^\d{8}$/.test(s)) {
    return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  }
  return s;
}

export function mapTraficomFuel(
  kayttovoima?: string | null,
  sahkohybridi?: boolean | null,
  sahkohybridinLuokka?: string | null
): FuelKey {
  const code = String(kayttovoima ?? "").trim().padStart(2, "0");
  const lower = String(kayttovoima ?? "").trim().toLowerCase();
  const hybClass = String(sahkohybridinLuokka ?? "").trim().toUpperCase();

  if (code === "04" || lower === "sähkö" || lower === "electric") {
    return "electric";
  }

  // Traficom dual/hybrid codes or explicit sahkohybridi flag
  const isPlugIn =
    hybClass.includes("OVC") ||
    code === "38" ||
    code === "39" ||
    code === "41" ||
    code === "42";
  if (isPlugIn) return "plugin_hybrid";

  if (
    sahkohybridi ||
    hybClass.includes("NOVC") ||
    lower.includes("hybrid")
  ) {
    return "hybrid";
  }

  if (code === "02" || code === "03" || lower.includes("diesel")) {
    return "diesel";
  }
  return "petrol";
}

export function mapTraficomTransmission(vaihteisto?: string | null): TransmissionKey {
  const code = String(vaihteisto ?? "").trim().toLowerCase();
  if (code === "1" || code === "01" || code.includes("manuaal") || code === "käsivalintainen") {
    return "manual";
  }
  return "automatic";
}

export function mapTraficomBodyType(
  korityyppi?: string | null,
  ajoneuvoluokka?: string | null
): BodyTypeKey {
  const body = String(korityyppi ?? "").trim().toUpperCase();
  const vClass = String(ajoneuvoluokka ?? "").trim().toUpperCase();

  if (vClass.startsWith("N1") || body.startsWith("BB")) return "van";
  if (body === "AC") return "wagon";
  if (body === "AB") return "hatchback";
  if (body === "AD" || body === "AE") return "coupe";
  if (body === "AF" || vClass.endsWith("G")) return "suv";
  if (body === "AA") return "sedan";
  return "suv";
}

export function mapTraficomColor(vari?: string | null): ColorKey {
  const raw = String(vari ?? "").trim().toLowerCase();
  if (raw === "0" || raw.includes("musta") || raw === "black") return "black";
  if (raw === "9" || raw.includes("valkoin") || raw === "white") return "white";
  if (raw === "2" || raw.includes("punain") || raw === "red") return "red";
  if (raw === "5" || raw.includes("sinin") || raw === "blue") return "blue";
  if (raw === "6" || raw.includes("vihre") || raw === "green") return "green";
  if (raw === "1" || raw.includes("ruskea") || raw.includes("kupari") || raw === "copper") {
    return "copper";
  }
  if (raw.includes("hopea") || raw === "silver") return "silver";
  return "grey";
}

export function inferDrivetrainFromTraficomText(
  mallimerkinta?: string | null,
  variantti?: string | null
): DrivetrainKey {
  const text = `${mallimerkinta ?? ""} ${variantti ?? ""}`.toLowerCase();
  if (
    /\b(awd|4x4|4wd|xdrive|quattro|4matic|4motion|alltrack|dual motor|e-four)\b/.test(
      text
    )
  ) {
    return "awd";
  }
  if (/\b(rwd|takaveto|single motor)\b/.test(text)) {
    return "rwd";
  }
  return "fwd";
}

export function mapTraficomRowToNormalized(
  row: TraficomRawCsvRow
): NormalizedTraficomVehicle {
  const jarnro = toNullableInt(row.jarnro);
  const firstReg = normalizeTraficomDate(
    row.ensirekisterointipvm ?? row.kayttoonottopvm
  );
  const parsedYear = firstReg ? Number(firstReg.slice(0, 4)) : NaN;
  const year =
    Number.isFinite(parsedYear) && parsedYear >= 1960 && parsedYear <= 2030
      ? parsedYear
      : 2022;

  const hybridFlag = toNullableBool(row.sahkohybridi) ?? false;
  const fuel = mapTraficomFuel(
    row.kayttovoima,
    hybridFlag,
    row.sahkohybridinLuokka
  );
  const transmission = mapTraficomTransmission(row.vaihteisto);
  const bodyType = mapTraficomBodyType(row.korityyppi, row.ajoneuvoluokka);
  const drivetrain = inferDrivetrainFromTraficomText(
    row.mallimerkinta,
    row.variantti
  );

  const displacementCc =
    fuel === "electric" ? null : toNullableInt(row.iskutilavuus);
  const engineSizeLiters =
    displacementCc && displacementCc > 0
      ? Math.round((displacementCc / 100) ) / 10
      : null;

  const powerKwFloat = toNullableFloat(row.suurinNettoteho) ?? 110;
  const powerKw = Math.round(powerKwFloat);
  const powerHp = Math.round(powerKwFloat * 1.35962);

  const co2Val = toNullableInt(row.Co2 ?? row.co2) ?? (fuel === "electric" ? 0 : 120);
  const municipalityCode = row.kunta ? String(row.kunta).trim().padStart(3, "0") : null;
  const regionMeta = municipalityCode
    ? TRAFICOM_MUNICIPALITIES[municipalityCode]
    : undefined;

  const make = String(row.merkkiSelvakielinen ?? "").trim() || "Unknown";
  const commercial = String(row.kaupallinenNimi ?? "").trim();
  const modelLine = String(row.mallimerkinta ?? "").trim();
  const model = commercial || modelLine.split(/\s+/)[0] || "Unknown";
  const trim =
    modelLine && commercial && modelLine.toLowerCase().startsWith(commercial.toLowerCase())
      ? modelLine.slice(commercial.length).trim() || "Standard"
      : modelLine || "Standard";

  return {
    jarnro,
    vinPrefix: row.valmistenumero2 ? String(row.valmistenumero2).trim().toUpperCase() : null,
    vehicleClass: String(row.ajoneuvoluokka ?? "M1").trim().toUpperCase(),
    make,
    model,
    trim,
    year,
    fuel,
    transmission,
    drivetrain,
    bodyType,
    displacementCc,
    engineSizeLiters,
    powerKw,
    powerHp,
    co2Gkm: co2Val,
    doors: toNullableInt(row.ovienLukumaara),
    seats: toNullableInt(row.istumapaikkojenLkm),
    curbWeightKg: toNullableInt(row.omamassa),
    grossWeightKg:
      toNullableInt(row.tieliikSuurinSallKokmassa) ??
      toNullableInt(row.teknSuurinSallKokmassa),
    lengthMm: toNullableInt(row.ajonKokPituus),
    widthMm: toNullableInt(row.ajonLeveys),
    heightMm: toNullableInt(row.ajonKorkeus),
    latestOdometerKm: toNullableInt(row.matkamittarilukema),
    firstRegistrationDate: firstReg,
    color: mapTraficomColor(row.vari),
    municipalityCode,
    locationCity: regionMeta?.city,
    region: regionMeta?.region,
    rawFuelCode: row.kayttovoima ? String(row.kayttovoima).trim() : null,
    rawGearboxCode: row.vaihteisto ? String(row.vaihteisto).trim() : null,
    rawBodyTypeCode: row.korityyppi ? String(row.korityyppi).trim() : null,
    electricHybrid: hybridFlag,
  };
}

/**
 * Splits a Traficom semicolon-delimited CSV line handling double-quoted fields.
 */
export function splitTraficomCsvLine(line: string, delimiter = ";"): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}
