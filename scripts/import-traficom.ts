/**
 * Streaming importer for Traficom "Ajoneuvojen avoin data" CSV extracts.
 *
 * Usage:
 *   npm run db:import-traficom -- ./data/Ajoneuvojen_avoin_data_5_26.csv --limit=50000 --since-year=2010
 *
 * Official Traficom CSV files are semicolon-delimited (;) and ISO-8859-1 (latin1) encoded.
 */
import fs from "node:fs";
import readline from "node:readline";
import { PrismaClient, type Prisma } from "@prisma/client";
import {
  normalizeTraficomDate,
  splitTraficomCsvLine,
  toNullableBool,
  toNullableFloat,
  toNullableInt,
} from "../src/lib/traficom/mappers";

const prisma = new PrismaClient();

function parseCliArgs(argv: string[]) {
  let filePath = "";
  let classes = new Set(["M1", "M1G", "N1", "N1G"]);
  let limit = Infinity;
  let sinceYear = 0;
  let makeFilter = "";
  let extractVersion = "5.26";
  let delimiter = ";";

  for (const arg of argv) {
    if (!arg.startsWith("--") && !filePath) {
      filePath = arg;
    } else if (arg.startsWith("--classes=")) {
      const items = arg
        .slice("--classes=".length)
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      classes = new Set(items);
    } else if (arg.startsWith("--limit=")) {
      limit = Math.max(1, Number(arg.slice("--limit=".length)) || Infinity);
    } else if (arg.startsWith("--since-year=")) {
      sinceYear = Number(arg.slice("--since-year=".length)) || 0;
    } else if (arg.startsWith("--make=")) {
      makeFilter = arg.slice("--make=".length).trim().toLowerCase();
    } else if (arg.startsWith("--version=")) {
      extractVersion = arg.slice("--version=".length).trim();
    } else if (arg.startsWith("--delimiter=")) {
      delimiter = arg.slice("--delimiter=".length) || ";";
    }
  }

  return { filePath, classes, limit, sinceYear, makeFilter, extractVersion, delimiter };
}

function normalizeHeaderName(raw: string): string {
  return raw.replace(/^\uFEFF/, "").trim();
}

async function flushBatch(batch: Prisma.TraficomVehicleCreateManyInput[]) {
  if (batch.length === 0) return 0;
  const res = await prisma.traficomVehicle.createMany({
    data: batch,
    skipDuplicates: true,
  });
  return res.count;
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (!opts.filePath || !fs.existsSync(opts.filePath)) {
    console.error(
      "Usage: npm run db:import-traficom -- <path-to-traficom.csv> [--classes=M1,M1G,N1,N1G] [--since-year=2010] [--limit=50000] [--make=Volvo]"
    );
    process.exit(1);
  }

  console.log(`Streaming Traficom CSV extract: ${opts.filePath}`);
  const rl = readline.createInterface({
    input: fs.createReadStream(opts.filePath, { encoding: "latin1" }),
    crlfDelay: Infinity,
  });

  let headers: string[] | null = null;
  let scanned = 0;
  let matched = 0;
  let inserted = 0;
  const BATCH_SIZE = 1000;
  let batch: Prisma.TraficomVehicleCreateManyInput[] = [];

  for await (const line of rl) {
    if (!line.trim()) continue;
    if (!headers) {
      headers = splitTraficomCsvLine(line, opts.delimiter).map(
        normalizeHeaderName
      );
      continue;
    }

    scanned += 1;
    const values = splitTraficomCsvLine(line, opts.delimiter);
    const record: Record<string, string> = {};
    for (let i = 0; i < headers.length; i += 1) {
      record[headers[i]] = values[i] ?? "";
    }

    const jarnro = toNullableInt(record.jarnro);
    const ajoneuvoluokka = (record.ajoneuvoluokka || "").trim().toUpperCase();
    const make = (record.merkkiSelvakielinen || "").trim();
    if (!jarnro || !make) continue;
    if (opts.classes.size > 0 && !opts.classes.has(ajoneuvoluokka)) continue;
    if (opts.makeFilter && !make.toLowerCase().includes(opts.makeFilter)) {
      continue;
    }

    const firstReg = normalizeTraficomDate(
      record.ensirekisterointipvm || record.kayttoonottopvm
    );
    if (opts.sinceYear > 0 && firstReg) {
      const yr = Number(firstReg.slice(0, 4));
      if (Number.isFinite(yr) && yr < opts.sinceYear) continue;
    }

    batch.push({
      jarnro,
      ajoneuvoluokka,
      ensirekisterointipvm: firstReg,
      ajoneuvoryhma: toNullableInt(record.ajoneuvoryhma),
      ajoneuvonkaytto: record.ajoneuvonkaytto?.trim() || null,
      variantti: record.variantti?.trim() || null,
      versio: record.versio?.trim() || null,
      kayttoonottopvm: normalizeTraficomDate(record.kayttoonottopvm),
      vari: record.vari?.trim() || null,
      ovienLukumaara: toNullableInt(record.ovienLukumaara),
      korityyppi: record.korityyppi?.trim() || null,
      ohjaamotyyppi: toNullableInt(record.ohjaamotyyppi),
      istumapaikkojenLkm: toNullableInt(record.istumapaikkojenLkm),
      omamassa: toNullableInt(record.omamassa),
      teknSuurinSallKokmassa: toNullableInt(record.teknSuurinSallKokmassa),
      tieliikSuurinSallKokmassa: toNullableInt(record.tieliikSuurinSallKokmassa),
      ajonKokPituus: toNullableInt(record.ajonKokPituus),
      ajonLeveys: toNullableInt(record.ajonLeveys),
      ajonKorkeus: toNullableInt(record.ajonKorkeus),
      kayttovoima: record.kayttovoima?.trim() || null,
      iskutilavuus: toNullableInt(record.iskutilavuus),
      suurinNettoteho: toNullableFloat(record.suurinNettoteho),
      sylintereidenLkm: toNullableInt(record.sylintereidenLkm),
      ahdin: toNullableBool(record.ahdin),
      sahkohybridi: toNullableBool(record.sahkohybridi),
      sahkohybridinLuokka: record.sahkohybridinLuokka?.trim() || null,
      merkkiSelvakielinen: make,
      mallimerkinta: record.mallimerkinta?.trim() || null,
      vaihteisto: record.vaihteisto?.trim() || null,
      vaihteidenLkm: toNullableInt(record.vaihteidenLkm),
      kaupallinenNimi: record.kaupallinenNimi?.trim() || null,
      voimanvalJaTehostamistapa:
        record.voimanvalJaTehostamistapa?.trim() || null,
      tyyppihyvaksyntanro: record.tyyppihyvaksyntanro?.trim() || null,
      yksittaisKayttovoima: record.yksittaisKayttovoima?.trim() || null,
      kunta: record.kunta ? record.kunta.trim().padStart(3, "0") : null,
      co2: toNullableInt(record.Co2 ?? record.co2),
      matkamittarilukema: toNullableInt(record.matkamittarilukema),
      alue: record.alue?.trim() || null,
      valmistenumero2: record.valmistenumero2?.trim().toUpperCase() || null,
      extractVersion: opts.extractVersion,
    });

    matched += 1;
    if (batch.length >= BATCH_SIZE) {
      inserted += await flushBatch(batch);
      batch = [];
      if (matched % 10000 === 0) {
        console.log(`Scanned ${scanned} · Matched ${matched} · Inserted ${inserted}`);
      }
    }

    if (matched >= opts.limit) break;
  }

  inserted += await flushBatch(batch);
  console.log(
    `Traficom import complete. Scanned=${scanned}, Matched=${matched}, Inserted=${inserted}`
  );
}

main()
  .catch((err) => {
    console.error("Traficom import failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
