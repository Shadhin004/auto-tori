import { PrismaClient, UserRole, type Prisma } from "@prisma/client";
import { DEALERS, DEMO_PLATES, INITIAL_CARS } from "../src/lib/data/cars";
import { hashPassword } from "../src/lib/auth";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Finnish dealers...");
  for (const dealer of DEALERS) {
    await prisma.dealer.upsert({
      where: { id: dealer.id },
      update: {
        name: dealer.name,
        city: dealer.city,
        region: dealer.region,
        yId: dealer.yId,
        rating: dealer.rating,
        reviewCount: dealer.reviewCount,
        verified: dealer.verified,
        phone: dealer.phone,
        email: dealer.email,
        address: dealer.address,
        hours: dealer.hours,
        specialtyFi: dealer.specialty.fi,
        specialtySv: dealer.specialty.sv,
        specialtyEn: dealer.specialty.en,
      },
      create: {
        id: dealer.id,
        name: dealer.name,
        city: dealer.city,
        region: dealer.region,
        yId: dealer.yId,
        rating: dealer.rating,
        reviewCount: dealer.reviewCount,
        verified: dealer.verified,
        phone: dealer.phone,
        email: dealer.email,
        address: dealer.address,
        hours: dealer.hours,
        specialtyFi: dealer.specialty.fi,
        specialtySv: dealer.specialty.sv,
        specialtyEn: dealer.specialty.en,
      },
    });
  }

  console.log("Seeding user accounts (Normal Seller, Company, Admin)...");
  const demoPasswordHash = hashPassword("autotori123");

  const normalSeller = await prisma.user.upsert({
    where: { email: "mikko.halonen@autotori.fi" },
    update: {
      name: "Mikko Halonen",
      phone: "+358 40 712 8891",
      role: UserRole.NORMAL_SELLER,
      city: "Kuopio",
      region: "Pohjois-Savo",
      verified: true,
    },
    create: {
      email: "mikko.halonen@autotori.fi",
      passwordHash: demoPasswordHash,
      name: "Mikko Halonen",
      phone: "+358 40 712 8891",
      role: UserRole.NORMAL_SELLER,
      city: "Kuopio",
      region: "Pohjois-Savo",
      verified: true,
    },
  });

  const companyPohjolan = await prisma.user.upsert({
    where: { email: "myynti@pohjolanauto.fi" },
    update: {
      name: "Olli Mäkinen",
      phone: "+358 9 4245 1820",
      role: UserRole.COMPANY,
      city: "Helsinki",
      region: "Uusimaa",
      companyName: "Pohjolan Auto Oy",
      businessId: "2849103-4",
      companyAddress: "Mekaanikonkatu 14, 00880 Helsinki",
      companyHours: "Ma–Pe 09–18, La 10–15",
      companyWebsite: "https://pohjolanauto.fi",
      dealerId: "pohjolan-auto",
      verified: true,
    },
    create: {
      email: "myynti@pohjolanauto.fi",
      passwordHash: demoPasswordHash,
      name: "Olli Mäkinen",
      phone: "+358 9 4245 1820",
      role: UserRole.COMPANY,
      city: "Helsinki",
      region: "Uusimaa",
      companyName: "Pohjolan Auto Oy",
      businessId: "2849103-4",
      companyAddress: "Mekaanikonkatu 14, 00880 Helsinki",
      companyHours: "Ma–Pe 09–18, La 10–15",
      companyWebsite: "https://pohjolanauto.fi",
      dealerId: "pohjolan-auto",
      verified: true,
    },
  });

  const companySahko = await prisma.user.upsert({
    where: { email: "info@helsinginsahkoauto.fi" },
    update: {
      name: "Sanna Virtanen",
      phone: "+358 10 328 9400",
      role: UserRole.COMPANY,
      city: "Espoo",
      region: "Uusimaa",
      companyName: "Helsingin Sähköauto Oy",
      businessId: "3120498-7",
      companyAddress: "Niittyrinne 6, 02270 Espoo",
      companyHours: "Ma–Pe 09–18, La 10–16",
      dealerId: "helsingin-sahkoauto",
      verified: true,
    },
    create: {
      email: "info@helsinginsahkoauto.fi",
      passwordHash: demoPasswordHash,
      name: "Sanna Virtanen",
      phone: "+358 10 328 9400",
      role: UserRole.COMPANY,
      city: "Espoo",
      region: "Uusimaa",
      companyName: "Helsingin Sähköauto Oy",
      businessId: "3120498-7",
      companyAddress: "Niittyrinne 6, 02270 Espoo",
      companyHours: "Ma–Pe 09–18, La 10–16",
      dealerId: "helsingin-sahkoauto",
      verified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@autotori.fi" },
    update: {
      name: "Autotori Admin",
      role: UserRole.ADMIN,
      city: "Helsinki",
      region: "Uusimaa",
      verified: true,
    },
    create: {
      email: "admin@autotori.fi",
      passwordHash: hashPassword("admin1234"),
      name: "Autotori Admin",
      role: UserRole.ADMIN,
      city: "Helsinki",
      region: "Uusimaa",
      verified: true,
    },
  });

  console.log("Seeding vehicle listings...");
  for (const car of INITIAL_CARS) {
    const ownerId =
      car.dealerId === "pohjolan-auto"
        ? companyPohjolan.id
        : car.dealerId === "helsingin-sahkoauto"
        ? companySahko.id
        : car.sellerType === "private"
        ? normalSeller.id
        : null;

    await prisma.carListing.upsert({
      where: { slug: car.slug },
      update: {
        plate: car.plate,
        make: car.make,
        model: car.model,
        trim: car.trim,
        year: car.year,
        priceEur: car.priceEur,
        monthlyFromEur: car.monthlyFromEur,
        mileageKm: car.mileageKm,
        fuel: car.fuel,
        transmission: car.transmission,
        drivetrain: car.drivetrain,
        bodyType: car.bodyType,
        engineSizeLiters: car.engineSizeLiters ?? null,
        powerKw: car.powerKw,
        powerHp: car.powerHp,
        batteryKwh: car.batteryKwh ?? null,
        wltpRangeKm: car.wltpRangeKm ?? null,
        dcChargeKw: car.dcChargeKw ?? null,
        co2Gkm: car.co2Gkm,
        annualTaxEur: car.annualTaxEur,
        consumption: car.consumption,
        color: car.color,
        doors: car.doors,
        seats: car.seats,
        nextInspection: car.nextInspection,
        registrationDate: car.registrationDate,
        ownersCount: car.ownersCount,
        vatDeductible: car.vatDeductible,
        twoSetsOfTires: car.twoSetsOfTires,
        serviceBook: car.serviceBook,
        towingKg: car.towingKg,
        trunkLiters: car.trunkLiters,
        locationCity: car.locationCity,
        region: car.region,
        sellerType: car.sellerType,
        sellerName: car.sellerName,
        ownerId,
        dealerId: car.dealerId ?? null,
        dealerRating: car.dealerRating ?? null,
        dealerYId: car.dealerYId ?? null,
        phone: car.phone,
        email: car.email,
        images: car.images,
        featured: car.featured,
        badge: car.badge ?? null,
        highlightsJson: car.highlights as unknown as Prisma.InputJsonValue,
        equipmentJson: car.equipment as unknown as Prisma.InputJsonValue,
        descriptionJson: car.description as unknown as Prisma.InputJsonValue,
        createdAt: new Date(car.createdAt),
      },
      create: {
        id: car.id,
        slug: car.slug,
        plate: car.plate,
        make: car.make,
        model: car.model,
        trim: car.trim,
        year: car.year,
        priceEur: car.priceEur,
        monthlyFromEur: car.monthlyFromEur,
        mileageKm: car.mileageKm,
        fuel: car.fuel,
        transmission: car.transmission,
        drivetrain: car.drivetrain,
        bodyType: car.bodyType,
        engineSizeLiters: car.engineSizeLiters ?? null,
        powerKw: car.powerKw,
        powerHp: car.powerHp,
        batteryKwh: car.batteryKwh ?? null,
        wltpRangeKm: car.wltpRangeKm ?? null,
        dcChargeKw: car.dcChargeKw ?? null,
        co2Gkm: car.co2Gkm,
        annualTaxEur: car.annualTaxEur,
        consumption: car.consumption,
        color: car.color,
        doors: car.doors,
        seats: car.seats,
        nextInspection: car.nextInspection,
        registrationDate: car.registrationDate,
        ownersCount: car.ownersCount,
        vatDeductible: car.vatDeductible,
        twoSetsOfTires: car.twoSetsOfTires,
        serviceBook: car.serviceBook,
        towingKg: car.towingKg,
        trunkLiters: car.trunkLiters,
        locationCity: car.locationCity,
        region: car.region,
        sellerType: car.sellerType,
        sellerName: car.sellerName,
        ownerId,
        dealerId: car.dealerId ?? null,
        dealerRating: car.dealerRating ?? null,
        dealerYId: car.dealerYId ?? null,
        phone: car.phone,
        email: car.email,
        images: car.images,
        featured: car.featured,
        badge: car.badge ?? null,
        highlightsJson: car.highlights as unknown as Prisma.InputJsonValue,
        equipmentJson: car.equipment as unknown as Prisma.InputJsonValue,
        descriptionJson: car.description as unknown as Prisma.InputJsonValue,
        createdAt: new Date(car.createdAt),
      },
    });
  }

  console.log("Seeding Finnish plate registry...");
  for (const [plate, data] of Object.entries(DEMO_PLATES)) {
    await prisma.plateRegistry.upsert({
      where: { plate },
      update: {
        make: data.make ?? "Volvo",
        model: data.model ?? "XC60",
        trim: data.trim ?? "Standard",
        year: data.year ?? 2023,
        fuel: data.fuel ?? "electric",
        transmission: data.transmission ?? "automatic",
        drivetrain: data.drivetrain ?? "awd",
        bodyType: data.bodyType ?? "suv",
        engineSizeLiters: data.engineSizeLiters ?? null,
        powerKw: data.powerKw ?? 150,
        powerHp: data.powerHp ?? 204,
        co2Gkm: data.co2Gkm ?? 0,
        nextInspection: data.nextInspection ?? "06/2027",
        color: data.color ?? "grey",
        suggestedMinEur: data.suggestedMinEur ?? 35000,
        suggestedMaxEur: data.suggestedMaxEur ?? 40000,
      },
      create: {
        plate,
        make: data.make ?? "Volvo",
        model: data.model ?? "XC60",
        trim: data.trim ?? "Standard",
        year: data.year ?? 2023,
        fuel: data.fuel ?? "electric",
        transmission: data.transmission ?? "automatic",
        drivetrain: data.drivetrain ?? "awd",
        bodyType: data.bodyType ?? "suv",
        engineSizeLiters: data.engineSizeLiters ?? null,
        powerKw: data.powerKw ?? 150,
        powerHp: data.powerHp ?? 204,
        co2Gkm: data.co2Gkm ?? 0,
        nextInspection: data.nextInspection ?? "06/2027",
        color: data.color ?? "grey",
        suggestedMinEur: data.suggestedMinEur ?? 35000,
        suggestedMaxEur: data.suggestedMaxEur ?? 40000,
      },
    });
  }

  console.log(
    `Seed complete: ${DEALERS.length} dealers, 4 users (Normal Seller, 2 Companies, Admin), ${INITIAL_CARS.length} listings.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
