-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('NORMAL_SELLER', 'COMPANY', 'ADMIN');

-- CreateEnum
CREATE TYPE "ListingStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'NORMAL_SELLER',
    "city" TEXT,
    "region" TEXT,
    "companyName" TEXT,
    "businessId" TEXT,
    "companyAddress" TEXT,
    "companyHours" TEXT,
    "companyWebsite" TEXT,
    "dealerId" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Dealer" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "yId" TEXT NOT NULL,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 4.8,
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "verified" BOOLEAN NOT NULL DEFAULT true,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "hours" TEXT NOT NULL,
    "specialtyFi" TEXT NOT NULL,
    "specialtySv" TEXT NOT NULL,
    "specialtyEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Dealer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CarListing" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "plate" TEXT NOT NULL,
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "trim" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "priceEur" INTEGER NOT NULL,
    "monthlyFromEur" INTEGER NOT NULL,
    "mileageKm" INTEGER NOT NULL,
    "fuel" TEXT NOT NULL,
    "transmission" TEXT NOT NULL,
    "drivetrain" TEXT NOT NULL,
    "bodyType" TEXT NOT NULL,
    "engineSizeLiters" DOUBLE PRECISION,
    "displacementCc" INTEGER,
    "powerKw" INTEGER NOT NULL,
    "powerHp" INTEGER NOT NULL,
    "batteryKwh" DOUBLE PRECISION,
    "wltpRangeKm" INTEGER,
    "dcChargeKw" INTEGER,
    "co2Gkm" INTEGER NOT NULL DEFAULT 0,
    "annualTaxEur" INTEGER NOT NULL DEFAULT 180,
    "consumption" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "doors" INTEGER NOT NULL DEFAULT 5,
    "seats" INTEGER NOT NULL DEFAULT 5,
    "nextInspection" TEXT NOT NULL,
    "registrationDate" TEXT NOT NULL,
    "firstRegistrationDate" TEXT,
    "ownersCount" INTEGER NOT NULL DEFAULT 1,
    "vatDeductible" BOOLEAN NOT NULL DEFAULT false,
    "twoSetsOfTires" BOOLEAN NOT NULL DEFAULT true,
    "serviceBook" BOOLEAN NOT NULL DEFAULT true,
    "towingKg" INTEGER NOT NULL DEFAULT 1500,
    "trunkLiters" INTEGER NOT NULL DEFAULT 450,
    "curbWeightKg" INTEGER,
    "grossWeightKg" INTEGER,
    "lengthMm" INTEGER,
    "widthMm" INTEGER,
    "heightMm" INTEGER,
    "jarnro" INTEGER,
    "vinPrefix" TEXT,
    "vehicleClass" TEXT,
    "municipalityCode" TEXT,
    "locationCity" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "sellerType" TEXT NOT NULL,
    "sellerName" TEXT NOT NULL,
    "ownerId" TEXT,
    "dealerId" TEXT,
    "dealerRating" DOUBLE PRECISION,
    "dealerYId" TEXT,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "images" TEXT[],
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "badge" TEXT,
    "status" "ListingStatus" NOT NULL DEFAULT 'PENDING',
    "moderationNote" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewedById" TEXT,
    "highlightsJson" JSONB NOT NULL,
    "equipmentJson" JSONB NOT NULL,
    "descriptionJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CarListing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inquiry" (
    "id" TEXT NOT NULL,
    "carId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'message',
    "buyerName" TEXT NOT NULL,
    "buyerEmail" TEXT NOT NULL,
    "buyerPhone" TEXT,
    "tradeInPlate" TEXT,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Inquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlateRegistry" (
    "plate" TEXT NOT NULL,
    "jarnro" INTEGER,
    "vinPrefix" TEXT,
    "vehicleClass" TEXT NOT NULL DEFAULT 'M1',
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "trim" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "fuel" TEXT NOT NULL,
    "transmission" TEXT NOT NULL,
    "drivetrain" TEXT NOT NULL,
    "bodyType" TEXT NOT NULL,
    "engineSizeLiters" DOUBLE PRECISION,
    "displacementCc" INTEGER,
    "powerKw" INTEGER NOT NULL,
    "powerHp" INTEGER NOT NULL,
    "co2Gkm" INTEGER NOT NULL,
    "doors" INTEGER,
    "seats" INTEGER,
    "curbWeightKg" INTEGER,
    "grossWeightKg" INTEGER,
    "towingKg" INTEGER,
    "latestOdometerKm" INTEGER,
    "firstRegistrationDate" TEXT,
    "nextInspection" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "municipalityCode" TEXT,
    "rawFuelCode" TEXT,
    "rawGearboxCode" TEXT,
    "rawBodyTypeCode" TEXT,
    "electricHybrid" BOOLEAN,
    "source" TEXT NOT NULL DEFAULT 'seed',
    "suggestedMinEur" INTEGER NOT NULL,
    "suggestedMaxEur" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlateRegistry_pkey" PRIMARY KEY ("plate")
);

-- CreateTable
CREATE TABLE "TraficomVehicle" (
    "jarnro" INTEGER NOT NULL,
    "ajoneuvoluokka" TEXT NOT NULL,
    "ensirekisterointipvm" TEXT,
    "ajoneuvoryhma" INTEGER,
    "ajoneuvonkaytto" TEXT,
    "variantti" TEXT,
    "versio" TEXT,
    "kayttoonottopvm" TEXT,
    "vari" TEXT,
    "ovienLukumaara" INTEGER,
    "korityyppi" TEXT,
    "ohjaamotyyppi" INTEGER,
    "istumapaikkojenLkm" INTEGER,
    "omamassa" INTEGER,
    "teknSuurinSallKokmassa" INTEGER,
    "tieliikSuurinSallKokmassa" INTEGER,
    "ajonKokPituus" INTEGER,
    "ajonLeveys" INTEGER,
    "ajonKorkeus" INTEGER,
    "kayttovoima" TEXT,
    "iskutilavuus" INTEGER,
    "suurinNettoteho" DOUBLE PRECISION,
    "sylintereidenLkm" INTEGER,
    "ahdin" BOOLEAN,
    "sahkohybridi" BOOLEAN,
    "sahkohybridinLuokka" TEXT,
    "merkkiSelvakielinen" TEXT NOT NULL,
    "mallimerkinta" TEXT,
    "vaihteisto" TEXT,
    "vaihteidenLkm" INTEGER,
    "kaupallinenNimi" TEXT,
    "voimanvalJaTehostamistapa" TEXT,
    "tyyppihyvaksyntanro" TEXT,
    "yksittaisKayttovoima" TEXT,
    "kunta" TEXT,
    "co2" INTEGER,
    "matkamittarilukema" INTEGER,
    "alue" TEXT,
    "valmistenumero2" TEXT,
    "extractVersion" TEXT,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TraficomVehicle_pkey" PRIMARY KEY ("jarnro")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_dealerId_idx" ON "User"("dealerId");

-- CreateIndex
CREATE UNIQUE INDEX "Dealer_yId_key" ON "Dealer"("yId");

-- CreateIndex
CREATE INDEX "Dealer_region_idx" ON "Dealer"("region");

-- CreateIndex
CREATE UNIQUE INDEX "CarListing_slug_key" ON "CarListing"("slug");

-- CreateIndex
CREATE INDEX "CarListing_make_model_idx" ON "CarListing"("make", "model");

-- CreateIndex
CREATE INDEX "CarListing_fuel_idx" ON "CarListing"("fuel");

-- CreateIndex
CREATE INDEX "CarListing_bodyType_idx" ON "CarListing"("bodyType");

-- CreateIndex
CREATE INDEX "CarListing_region_idx" ON "CarListing"("region");

-- CreateIndex
CREATE INDEX "CarListing_priceEur_idx" ON "CarListing"("priceEur");

-- CreateIndex
CREATE INDEX "CarListing_year_idx" ON "CarListing"("year");

-- CreateIndex
CREATE INDEX "CarListing_mileageKm_idx" ON "CarListing"("mileageKm");

-- CreateIndex
CREATE INDEX "CarListing_engineSizeLiters_idx" ON "CarListing"("engineSizeLiters");

-- CreateIndex
CREATE INDEX "CarListing_ownerId_idx" ON "CarListing"("ownerId");

-- CreateIndex
CREATE INDEX "CarListing_status_idx" ON "CarListing"("status");

-- CreateIndex
CREATE INDEX "CarListing_jarnro_idx" ON "CarListing"("jarnro");

-- CreateIndex
CREATE INDEX "CarListing_vinPrefix_idx" ON "CarListing"("vinPrefix");

-- CreateIndex
CREATE INDEX "CarListing_createdAt_idx" ON "CarListing"("createdAt");

-- CreateIndex
CREATE INDEX "Inquiry_carId_idx" ON "Inquiry"("carId");

-- CreateIndex
CREATE INDEX "Inquiry_isRead_idx" ON "Inquiry"("isRead");

-- CreateIndex
CREATE INDEX "Inquiry_createdAt_idx" ON "Inquiry"("createdAt");

-- CreateIndex
CREATE INDEX "PlateRegistry_jarnro_idx" ON "PlateRegistry"("jarnro");

-- CreateIndex
CREATE INDEX "PlateRegistry_vinPrefix_idx" ON "PlateRegistry"("vinPrefix");

-- CreateIndex
CREATE INDEX "TraficomVehicle_valmistenumero2_idx" ON "TraficomVehicle"("valmistenumero2");

-- CreateIndex
CREATE INDEX "TraficomVehicle_ajoneuvoluokka_idx" ON "TraficomVehicle"("ajoneuvoluokka");

-- CreateIndex
CREATE INDEX "TraficomVehicle_merkkiSelvakielinen_kaupallinenNimi_idx" ON "TraficomVehicle"("merkkiSelvakielinen", "kaupallinenNimi");

-- CreateIndex
CREATE INDEX "TraficomVehicle_kayttovoima_idx" ON "TraficomVehicle"("kayttovoima");

-- CreateIndex
CREATE INDEX "TraficomVehicle_kunta_idx" ON "TraficomVehicle"("kunta");

-- CreateIndex
CREATE INDEX "TraficomVehicle_co2_idx" ON "TraficomVehicle"("co2");

-- CreateIndex
CREATE INDEX "TraficomVehicle_matkamittarilukema_idx" ON "TraficomVehicle"("matkamittarilukema");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "Dealer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CarListing" ADD CONSTRAINT "CarListing_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CarListing" ADD CONSTRAINT "CarListing_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES "Dealer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_carId_fkey" FOREIGN KEY ("carId") REFERENCES "CarListing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

