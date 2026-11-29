import type {
  CarListing,
  Dealer,
  SearchFilters,
  FuelKey,
  BodyTypeKey,
  TransmissionKey,
  DrivetrainKey,
  SellerTypeKey,
  ColorKey,
  SortOption,
} from "./types";

export const DEALERS: Dealer[] = [
  {
    id: "pohjolan-auto",
    name: "Pohjolan Auto Oy",
    city: "Helsinki",
    region: "Uusimaa",
    yId: "2849103-4",
    rating: 4.9,
    reviewCount: 412,
    verified: true,
    phone: "+358 9 4245 1820",
    email: "myynti@pohjolanauto.fi",
    address: "Mekaanikonkatu 14, 00880 Helsinki",
    hours: "Ma–Pe 09–18, La 10–15",
    specialty: {
      fi: "Pohjoismaiset premium-autot & ladattavat hybridit",
      sv: "Nordiska premiumbilar & laddhybrider",
      en: "Nordic premium vehicles & plug-in hybrids",
    },
  },
  {
    id: "helsingin-sahkoauto",
    name: "Helsingin Sähköauto Oy",
    city: "Espoo",
    region: "Uusimaa",
    yId: "3120498-7",
    rating: 4.8,
    reviewCount: 289,
    verified: true,
    phone: "+358 10 328 9400",
    email: "info@helsinginsahkoauto.fi",
    address: "Niittyrinne 6, 02270 Espoo",
    hours: "Ma–Pe 09–18, La 10–16",
    specialty: {
      fi: "Täyssähköautot & SOH-akkutestatut vaihtoautot",
      sv: "Rena elbilar & SOH-batteritestade bilar",
      en: "Full electric vehicles & battery SOH certified stock",
    },
  },
  {
    id: "pirkanmaan-laatuauto",
    name: "Pirkanmaan Laatuauto Oy",
    city: "Tampere",
    region: "Pirkanmaa",
    yId: "2491820-1",
    rating: 4.7,
    reviewCount: 356,
    verified: true,
    phone: "+358 3 4108 7700",
    email: "tampere@pirkanmaanlaatuauto.fi",
    address: "Hatanpään valtatie 42, 33900 Tampere",
    hours: "Ma–Pe 09–18, La 10–15",
    specialty: {
      fi: "Perhefarmarit, nelivedot & huolletut yritysautot",
      sv: "Familjekombibilar, fyrhjulsdrift & företagsbilar",
      en: "Family wagons, AWD crossovers & fleet vehicles",
    },
  },
  {
    id: "turun-meritahti",
    name: "Turun Meritähti Auto",
    city: "Turku",
    region: "Varsinais-Suomi",
    yId: "2764512-9",
    rating: 4.8,
    reviewCount: 194,
    verified: true,
    phone: "+358 2 4809 3310",
    email: "myynti@meritahtiauto.fi",
    address: "Rieskalähteentie 71, 20300 Turku",
    hours: "Ma–Pe 09–17:30, La 10–14",
    specialty: {
      fi: "Saksalaiset & ruotsalaiset vaihtoautot",
      sv: "Tyska & svenska begagnade bilar",
      en: "German & Swedish inspected used cars",
    },
  },
  {
    id: "oulun-arktinen",
    name: "Oulun Arktinen Auto",
    city: "Oulu",
    region: "Pohjois-Pohjanmaa",
    yId: "2983410-2",
    rating: 4.9,
    reviewCount: 221,
    verified: true,
    phone: "+358 8 5520 9100",
    email: "oulu@arktinenauto.fi",
    address: "Limingantie 12, 90400 Oulu",
    hours: "Ma–Pe 09–17, La 10–14",
    specialty: {
      fi: "Talvivarustellut nelivedot & hyötyajoneuvot",
      sv: "Vinterutrustade fyrhjulsdrivna bilar & nyttofordon",
      en: "Arctic-equipped 4WD vehicles & commercial vans",
    },
  },
];

export const INITIAL_CARS: CarListing[] = [
  {
    id: "car-1",
    slug: "volvo-xc60-t8-recharge-awd-2023-helsinki",
    plate: "FIN-2024",
    make: "Volvo",
    model: "XC60",
    trim: "T8 Recharge AWD Ultimate Dark",
    year: 2023,
    priceEur: 54900,
    monthlyFromEur: 589,
    mileageKm: 34200,
    fuel: "plugin_hybrid",
    transmission: "automatic",
    drivetrain: "awd",
    bodyType: "suv",
    engineSizeLiters: 2.0,
    powerKw: 335,
    powerHp: 455,
    batteryKwh: 18.8,
    wltpRangeKm: 78,
    co2Gkm: 24,
    annualTaxEur: 128,
    consumption: "1,1 l/100 km + 16,4 kWh/100 km",
    color: "grey",
    doors: 5,
    seats: 5,
    nextInspection: "04/2027",
    registrationDate: "04/2023",
    ownersCount: 1,
    vatDeductible: true,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 2250,
    trunkLiters: 468,
    locationCity: "Helsinki",
    region: "Uusimaa",
    sellerType: "dealer",
    sellerName: "Pohjolan Auto Oy",
    dealerId: "pohjolan-auto",
    dealerRating: 4.9,
    dealerYId: "2849103-4",
    phone: "+358 9 4245 1820",
    email: "myynti@pohjolanauto.fi",
    images: ["/cars/suv-harbor.jpg", "/cars/interior-nordic.jpg", "/cars/ev-showroom.jpg"],
    featured: true,
    badge: "verified",
    createdAt: "2026-11-25T10:00:00Z",
    highlights: {
      fi: ["Bowers & Wilkins -äänentoisto", "Ilmajousitus", "Polttoainekäyttöinen lisälämmitin", "Kahdet renkaat vanteineen"],
      sv: ["Bowers & Wilkins-ljudsystem", "Luftfjädring", "Bränsledriven värmare", "Två uppsättningar däck med fälg"],
      en: ["Bowers & Wilkins audio", "Active air suspension", "Fuel-fired parking heater", "2x wheel sets included"],
    },
    equipment: {
      nordic: ["Volvo On Call + esilämmitys", "Lämmitettävä ohjauspyörä", "Lämmitettävät takaistuimet", "Nokian Hakkapeliitta 10 -nastarenkaat", "Lämmitettävä tuulilasi"],
      safety: ["Pilot Assist", "360° kamera", "BLIS kuolleen kulman varoitin", "LED-matriisiajovalot"],
      comfort: ["Nappa-nahkaverhoilu", "Panoraamakattoluukku", "Sähkösäätöiset istuimet muistilla", "Vetokoukku puoliautomaattinen"],
      tech: ["Google Automotive OS", "Apple CarPlay", "Head-Up Display", "Langaton puhelimen lataus"],
    },
    description: {
      fi: "Suomi-auto ensimmäiseltä omistajalta, täydellinen merkkiliikkeen huoltokirja. Upea Ultimate Dark -varustelu mm. ilmajousituksella, Bowers & Wilkins -äänentoistolla ja vetokoukulla. Kahdet hyväkuntoiset alumiinivanteiset renkaat.",
      sv: "Svensksåld/Finsksåld bil från första ägaren med fullständig märkesservicebok. Välutrustad Ultimate Dark med luftfjädring, Bowers & Wilkins och dragkrok. Två uppsättningar hjul på alufälg ingår.",
      en: "Finnish-delivered one-owner vehicle with complete authorized Volvo service history. Top Ultimate Dark specification including air suspension, Bowers & Wilkins audio, retractable towbar, and both summer and Nokian studded winter wheel sets.",
    },
  },
  {
    id: "car-2",
    slug: "polestar-2-long-range-dual-motor-2024-espoo",
    plate: "EV-900",
    make: "Polestar",
    model: "2",
    trim: "Long Range Dual Motor Pilot & Plus",
    year: 2024,
    priceEur: 47800,
    monthlyFromEur: 509,
    mileageKm: 18500,
    fuel: "electric",
    transmission: "automatic",
    drivetrain: "awd",
    bodyType: "sedan",
    powerKw: 310,
    powerHp: 421,
    batteryKwh: 82,
    wltpRangeKm: 591,
    dcChargeKw: 205,
    co2Gkm: 0,
    annualTaxEur: 196,
    consumption: "16,8 kWh/100 km",
    color: "white",
    doors: 5,
    seats: 5,
    nextInspection: "02/2028",
    registrationDate: "02/2024",
    ownersCount: 1,
    vatDeductible: true,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 1500,
    trunkLiters: 405,
    locationCity: "Espoo",
    region: "Uusimaa",
    sellerType: "dealer",
    sellerName: "Helsingin Sähköauto Oy",
    dealerId: "helsingin-sahkoauto",
    dealerRating: 4.8,
    dealerYId: "3120498-7",
    phone: "+358 10 328 9400",
    email: "info@helsinginsahkoauto.fi",
    images: ["/cars/ev-villa.jpg", "/cars/interior-nordic.jpg"],
    featured: true,
    badge: "nordic_pack",
    createdAt: "2026-11-26T08:30:00Z",
    highlights: {
      fi: ["SOH-akkutesti 99 %", "Lämpöpumppu", "Pilot + Plus -paketit", "ALV-vähennyskelpoinen"],
      sv: ["SOH-batteritest 99 %", "Värmepump", "Pilot + Plus-paket", "Avdragbar moms"],
      en: ["Battery SOH certified 99%", "Heat pump", "Pilot & Plus packs", "VAT deductible"],
    },
    equipment: {
      nordic: ["Ilmalämpöpumppu", "Lämmitettävä ohjauspyörä", "4x istuinlämmitys", "Kitkarenkaat 19\" vanteilla"],
      safety: ["Pixel LED -ajovalot", "Adaptiivinen vakionopeudensäädin", "360° pysäköintikamera"],
      comfort: ["WeaveTech-verhoilu", "Panoraamalasikatto", "Sähkötoiminen takaluukku"],
      tech: ["Google Maps & Assistant", "Harman Kardon Premium Audio", "OTA-päivitykset"],
    },
    description: {
      fi: "Uudempi facelift-malli päivitetyllä 82 kWh akulla ja parannetulla takapainotteisella nelivedolla. Akkukapasiteetti SOH 99 %. Erinomainen talviauto lämpöpumpulla ja pitkällä toimintamatkalla.",
      sv: "Uppdaterad facelift-modell med 82 kWh batteri och förbättrad fyrhjulsdrift. Batterihälsa SOH 99 %. Utmärkt vinterbil med värmepump och lång räckvidd.",
      en: "Updated 2024 facelift Long Range Dual Motor with 82 kWh battery, 205 kW DC charging, and heat pump. Independent battery SOH test at 99%.",
    },
  },
  {
    id: "car-3",
    slug: "audi-a6-avant-50-tfsi-e-quattro-2022-turku",
    plate: "VOL-450",
    make: "Audi",
    model: "A6",
    trim: "Avant 50 TFSI e Quattro S line",
    year: 2022,
    priceEur: 45900,
    monthlyFromEur: 489,
    mileageKm: 56400,
    fuel: "plugin_hybrid",
    transmission: "automatic",
    drivetrain: "awd",
    bodyType: "wagon",
    engineSizeLiters: 2.0,
    powerKw: 220,
    powerHp: 299,
    batteryKwh: 17.9,
    wltpRangeKm: 68,
    co2Gkm: 31,
    annualTaxEur: 134,
    consumption: "1,4 l/100 km",
    color: "blue",
    doors: 5,
    seats: 5,
    nextInspection: "09/2026",
    registrationDate: "09/2022",
    ownersCount: 1,
    vatDeductible: false,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 2000,
    trunkLiters: 405,
    locationCity: "Turku",
    region: "Varsinais-Suomi",
    sellerType: "dealer",
    sellerName: "Turun Meritähti Auto",
    dealerId: "turun-meritahti",
    dealerRating: 4.8,
    dealerYId: "2764512-9",
    phone: "+358 2 4809 3310",
    email: "myynti@meritahtiauto.fi",
    images: ["/cars/wagon-coast.jpg", "/cars/interior-nordic.jpg"],
    featured: true,
    badge: "price_drop",
    createdAt: "2026-11-24T15:10:00Z",
    highlights: {
      fi: ["Quattro-neliveto", "S line -sisä- & ulkopaketti", "Matrix LED -valot", "Seisontalämmitys sovelluksella"],
      sv: ["Quattro fyrhjulsdrift", "S line inne & ute", "Matrix LED-strålkastare", "Appstyrd parkeringsvärmare"],
      en: ["Quattro AWD", "S line interior & exterior", "Matrix LED headlights", "App-controlled pre-heating"],
    },
    equipment: {
      nordic: ["Etälämmitys myAudi-sovelluksella", "Penkinlämmittimet edessä", "Kahdet 18\" renkaat"],
      safety: ["Adaptiivinen ajoavustin", "Kaistallapitoavustin", "Liikennemerkkitunnistin"],
      comfort: ["Urheiluistuimet Alcantara/nahka", "4-alueinen automaatti-ilmastointi", "Sähkötoiminen takaluukku"],
      tech: ["Audi Virtual Cockpit Plus", "MMI Navigointi Plus", "Bang & Olufsen 3D"],
    },
    description: {
      fi: "Tyylikäs Navarran sininen A6 Avant ladattavana hybridinä. Sähköinen toimintamatka arjessa jopa 68 km ja matka-ajossa taloudellinen quattro-neliveto.",
      sv: "Stilren Navarrablå A6 Avant laddhybrid. Elektrisk räckvidd upp till 68 km och trygg quattro-fyrhjulsdrift för längre resor.",
      en: "Elegant Navarra Blue A6 Avant plug-in hybrid combining up to 68 km electric city driving with effortless quattro long-distance comfort.",
    },
  },
  {
    id: "car-4",
    slug: "volkswagen-id4-pro-performance-2022-turku",
    plate: "KLM-412",
    make: "Volkswagen",
    model: "ID.4",
    trim: "Pro Performance 77 kWh",
    year: 2022,
    priceEur: 33900,
    monthlyFromEur: 365,
    mileageKm: 49800,
    fuel: "electric",
    transmission: "automatic",
    drivetrain: "rwd",
    bodyType: "suv",
    powerKw: 150,
    powerHp: 204,
    batteryKwh: 77,
    wltpRangeKm: 516,
    dcChargeKw: 135,
    co2Gkm: 0,
    annualTaxEur: 185,
    consumption: "16,9 kWh/100 km",
    color: "silver",
    doors: 5,
    seats: 5,
    nextInspection: "06/2026",
    registrationDate: "06/2022",
    ownersCount: 1,
    vatDeductible: true,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 1000,
    trunkLiters: 543,
    locationCity: "Turku",
    region: "Varsinais-Suomi",
    sellerType: "dealer",
    sellerName: "Turun Meritähti Auto",
    dealerId: "turun-meritahti",
    dealerRating: 4.8,
    dealerYId: "2764512-9",
    phone: "+358 2 4809 3310",
    email: "myynti@meritahtiauto.fi",
    images: ["/cars/ev-showroom.jpg", "/cars/interior-nordic.jpg"],
    featured: true,
    badge: "verified",
    createdAt: "2026-11-23T12:00:00Z",
    highlights: {
      fi: ["Iso 77 kWh akku", "Lämpöpumppu", "Vetokoukku", "Suomi-auto"],
      sv: ["Stort 77 kWh batteri", "Värmepump", "Dragkrok", "Finsksåld"],
      en: ["77 kWh net battery", "Heat pump", "Retractable towbar", "Finnish history"],
    },
    equipment: {
      nordic: ["Lämpöpumppu", "Lämmitettävä tuulilasi", "Ratinlämmitys", "Nokian kitkarenkaat"],
      safety: ["Travel Assist", "IQ.Light LED-matriisivalot", "Peruutuskamera"],
      comfort: ["Avaimeton lukitus ja käynnistys", "543 litran tavaratila", "3-alue ilmastointi"],
      tech: ["Discover Pro 12\" näyttö", "Langaton Apple CarPlay", "We Connect -etähallinta"],
    },
    description: {
      fi: "Tilava ja taloudellinen täyssähkö-SUV isolla 77 kWh akulla. Täysi VW-huoltohistoria, lämpöpumppu ja esiin taittuva vetokoukku.",
      sv: "Rymlig och ekonomisk el-SUV med stort 77 kWh batteri. Fullständig VW-servicehistorik, värmepump och infällbar dragkrok.",
      en: "Spacious family EV with the 77 kWh long-range battery, heat pump, IQ.Light matrix headlights, and retractable towbar.",
    },
  },
  {
    id: "car-5",
    slug: "mercedes-benz-e300-de-4matic-2022-kuopio",
    plate: "MBE-884",
    make: "Mercedes-Benz",
    model: "E-Class",
    trim: "E 300 de 4MATIC Avantgarde",
    year: 2022,
    priceEur: 46200,
    monthlyFromEur: 495,
    mileageKm: 61500,
    fuel: "plugin_hybrid",
    transmission: "automatic",
    drivetrain: "awd",
    bodyType: "sedan",
    engineSizeLiters: 2.0,
    powerKw: 225,
    powerHp: 306,
    batteryKwh: 13.5,
    wltpRangeKm: 52,
    co2Gkm: 38,
    annualTaxEur: 342,
    consumption: "1,5 l/100 km",
    color: "black",
    doors: 4,
    seats: 5,
    nextInspection: "11/2026",
    registrationDate: "11/2022",
    ownersCount: 2,
    vatDeductible: false,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 2100,
    trunkLiters: 370,
    locationCity: "Kuopio",
    region: "Pohjois-Savo",
    sellerType: "private",
    sellerName: "Mikko Halonen",
    phone: "+358 40 712 8891",
    email: "mikko.halonen@example.fi",
    images: ["/cars/sedan-winter.jpg", "/cars/interior-nordic.jpg"],
    featured: false,
    badge: "new",
    createdAt: "2026-11-26T07:15:00Z",
    highlights: {
      fi: ["4MATIC-neliveto", "Diesel-lataushybridi pitkille matkoille", "Multibeam LED", "Kahdet renkaat"],
      sv: ["4MATIC fyrhjulsdrift", "Dieselladdhybrid för långresor", "Multibeam LED", "Två däckuppsättningar"],
      en: ["4MATIC AWD", "Diesel plug-in hybrid", "Multibeam LED", "2x tire sets"],
    },
    equipment: {
      nordic: ["Mercedes me -esilämmitys", "Lämmitettävät etuistuimet", "Nastarenkaat AMG-vanteilla"],
      safety: ["Distronic Plus", "Aktiivinen kaista-avustin", "360-kamera"],
      comfort: ["Osanahkaverhoilu", "Tunnelmavalaistus 64 väriä", "Sähköinen takaluukku"],
      tech: ["MBUX Widescreen Cockpit", "Apple CarPlay / Android Auto", "Navigointi"],
    },
    description: {
      fi: "Poikkeuksellisen taloudellinen pitkän matkan taittaja: kaupungissa sähköllä ja maantiellä dieselin pienellä kulutuksella. Huollettu säännöllisesti Veholla.",
      sv: "Exceptionellt bränslesnål långfärdsbil: på el i stan och diesel på landsväg. Regelbundet servad hos märkesverkstad.",
      en: "Unmatched long-range efficiency across Finland: electric commute in town and low-consumption diesel cruising with 4MATIC traction.",
    },
  },
  {
    id: "car-6",
    slug: "toyota-rav4-hybrid-awd-style-2021-jyvaskyla",
    plate: "TOY-319",
    make: "Toyota",
    model: "RAV4",
    trim: "2.5 Hybrid AWD-i Style",
    year: 2021,
    priceEur: 33800,
    monthlyFromEur: 360,
    mileageKm: 72400,
    fuel: "hybrid",
    transmission: "automatic",
    drivetrain: "awd",
    bodyType: "suv",
    engineSizeLiters: 2.5,
    powerKw: 163,
    powerHp: 222,
    co2Gkm: 128,
    annualTaxEur: 168,
    consumption: "5,7 l/100 km",
    color: "green",
    doors: 5,
    seats: 5,
    nextInspection: "05/2027",
    registrationDate: "05/2021",
    ownersCount: 1,
    vatDeductible: false,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 1650,
    trunkLiters: 580,
    locationCity: "Jyväskylä",
    region: "Keski-Suomi",
    sellerType: "dealer",
    sellerName: "Pirkanmaan Laatuauto Oy",
    dealerId: "pirkanmaan-laatuauto",
    dealerRating: 4.7,
    dealerYId: "2491820-1",
    phone: "+358 3 4108 7700",
    email: "tampere@pirkanmaanlaatuauto.fi",
    images: ["/cars/crossover-forest.jpg", "/cars/interior-nordic.jpg"],
    featured: true,
    badge: "verified",
    createdAt: "2026-11-22T14:20:00Z",
    highlights: {
      fi: ["Toyota Relax -turva voimassa", "AWD-i neliveto", "JBL-äänentoisto", "Lämmitettävä tuulilasi"],
      sv: ["Toyota Relax-garanti aktiv", "AWD-i fyrhjulsdrift", "JBL-ljudsystem", "Eluppvärmd vindruta"],
      en: ["Toyota Relax warranty active", "AWD-i drivetrain", "JBL premium audio", "Heated windshield"],
    },
    equipment: {
      nordic: ["Lämmitettävä tuulilasi", "Ratinlämmitys", "Kumimatot + kaukalomatto", "2x renkaat"],
      safety: ["Toyota Safety Sense", "Kuolleen kulman varoitin", "Peruutuskamera"],
      comfort: ["Sähkötoiminen kuljettajan istuin", "Sähköinen takaluukku", "Kaksialueinen automaatti-ilmastointi"],
      tech: ["Apple CarPlay & Android Auto", "JBL 9-kaiutinjärjestelmä", "Langaton lataus"],
    },
    description: {
      fi: "Luotettava nelivetoinen RAV4 täydellisellä Toyota-huoltohistorialla (Relax-turva aktivoitavissa 10v/200 tkm asti). Ei lataushuolia, pieni kulutus.",
      sv: "Pålitlig fyrhjulsdriven RAV4 med fullständig Toyota-servicehistorik. Låg förbrukning utan laddningsbehov.",
      en: "Rock-solid AWD-i self-charging hybrid with complete authorized Toyota service history eligible for Toyota Relax coverage.",
    },
  },
  {
    id: "car-7",
    slug: "tesla-model-y-long-range-awd-2023-tampere",
    plate: "TSL-701",
    make: "Tesla",
    model: "Model Y",
    trim: "Long Range AWD",
    year: 2023,
    priceEur: 43900,
    monthlyFromEur: 469,
    mileageKm: 29100,
    fuel: "electric",
    transmission: "automatic",
    drivetrain: "awd",
    bodyType: "suv",
    powerKw: 378,
    powerHp: 514,
    batteryKwh: 75,
    wltpRangeKm: 533,
    dcChargeKw: 250,
    co2Gkm: 0,
    annualTaxEur: 190,
    consumption: "16,9 kWh/100 km",
    color: "white",
    doors: 5,
    seats: 5,
    nextInspection: "03/2027",
    registrationDate: "03/2023",
    ownersCount: 1,
    vatDeductible: true,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 1600,
    trunkLiters: 854,
    locationCity: "Tampere",
    region: "Pirkanmaa",
    sellerType: "dealer",
    sellerName: "Pirkanmaan Laatuauto Oy",
    dealerId: "pirkanmaan-laatuauto",
    dealerRating: 4.7,
    dealerYId: "2491820-1",
    phone: "+358 3 4108 7700",
    email: "tampere@pirkanmaanlaatuauto.fi",
    images: ["/cars/ev-villa.jpg", "/cars/ev-showroom.jpg"],
    featured: false,
    badge: "new",
    createdAt: "2026-11-25T16:40:00Z",
    highlights: {
      fi: ["Lämpöpumppu", "Tehdasvetokoukku", "Matrix LED -valot", "ALV-vähennyskelpoinen"],
      sv: ["Värmepump", "Fabriksmonterad dragkrok", "Matrix LED", "Avdragbar moms"],
      en: ["Heat pump", "Factory tow hitch (1,600 kg)", "Matrix LED", "VAT deductible"],
    },
    equipment: {
      nordic: ["Lämpöpumppu", "Kaikkien 5 istuimen lämmitys", "Ratinlämmitys", "Tuulilasinpyyhkijöiden lämmitys"],
      safety: ["Autopilot", "Sentry Mode -kamerat", "Törmäysvaroitin"],
      comfort: ["Panoraamalasikatto", "Sähkötoiminen takaluukku", "Etutavaratila (frunk)"],
      tech: ["AMD Ryzen infotainment", "Tesla Supercharger Plug & Charge", "Puhelinavain"],
    },
    description: {
      fi: "Berliinissä valmistettu Model Y Long Range AWD päivitetyllä alustalla ja tehdasvetokoukulla. Mukana kahdet renkaat 19\" Gemini-vanteilla.",
      sv: "Berlin-tillverkad Model Y Long Range AWD med uppdaterat chassi och fabriksmonterad dragkrok. Två hjuluppsättningar på 19\" fälg.",
      en: "Giga Berlin Model Y Long Range AWD with comfort suspension, AMD Ryzen processor, factory towbar, and both seasonal tire sets.",
    },
  },
  {
    id: "car-8",
    slug: "kia-ev6-gt-line-awd-2023-lahti",
    plate: "KIA-640",
    make: "Kia",
    model: "EV6",
    trim: "GT-Line AWD 77.4 kWh",
    year: 2023,
    priceEur: 44600,
    monthlyFromEur: 475,
    mileageKm: 26300,
    fuel: "electric",
    transmission: "automatic",
    drivetrain: "awd",
    bodyType: "coupe",
    powerKw: 239,
    powerHp: 325,
    batteryKwh: 77.4,
    wltpRangeKm: 484,
    dcChargeKw: 233,
    co2Gkm: 0,
    annualTaxEur: 185,
    consumption: "18,0 kWh/100 km",
    color: "copper",
    doors: 5,
    seats: 5,
    nextInspection: "07/2027",
    registrationDate: "07/2023",
    ownersCount: 1,
    vatDeductible: false,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 1600,
    trunkLiters: 490,
    locationCity: "Lahti",
    region: "Päijät-Häme",
    sellerType: "dealer",
    sellerName: "Helsingin Sähköauto Oy",
    dealerId: "helsingin-sahkoauto",
    dealerRating: 4.8,
    dealerYId: "3120498-7",
    phone: "+358 10 328 9400",
    email: "info@helsinginsahkoauto.fi",
    images: ["/cars/copper-ev.jpg", "/cars/interior-nordic.jpg"],
    featured: true,
    badge: "nordic_pack",
    createdAt: "2026-11-24T11:00:00Z",
    highlights: {
      fi: ["800V huippunopea lataus (18 min)", "Tehdastakuu 7v / 150 tkm", "V2L virranulosotto", "Head-Up Display AR"],
      sv: ["800V ultrasnabb laddning (18 min)", "Fabriksgaranti 7 år", "V2L strömuttag", "AR Head-Up Display"],
      en: ["800V ultra-fast charging (10–80% in 18 min)", "7-yr factory warranty", "V2L 3.6 kW power output", "AR HUD"],
    },
    equipment: {
      nordic: ["Lämpöpumppu", "Akun esilämmitys navigoidessa laturille", "Ilmastoidut & lämmitetyt etuistuimet"],
      safety: ["Highway Driving Assist 2", "Katvealueen kameranäyttö", "360° kamera"],
      comfort: ["GT-Line mokkanahkaverhoilu", "Sähkösäätöiset muisti-istuimet", "Meridian Premium Audio"],
      tech: ["Kaksois 12.3\" kaareva näyttö", "Remote Smart Parking Assist", "V2L-adapteri mukana"],
    },
    description: {
      fi: "Huippunopealla 800 voltin latausarkkitehtuurilla varustettu GT-Line neliveto. Akun automaattinen esilämmitys takaa täyden lataustehon myös pakkasella.",
      sv: "GT-Line fyrhjulsdrift med 800V snabbladdning och automatisk batteriförvärmning för nordisk vinter.",
      en: "800V architecture EV6 GT-Line AWD with winter battery preconditioning, Meridian sound, and Kia 7-year transferable warranty.",
    },
  },
  {
    id: "car-9",
    slug: "skoda-octavia-combi-tdi-dsg-2021-oulu",
    plate: "SKO-218",
    make: "Skoda",
    model: "Octavia",
    trim: "Combi 2.0 TDI 150 Style DSG",
    year: 2021,
    priceEur: 24900,
    monthlyFromEur: 268,
    mileageKm: 88900,
    fuel: "diesel",
    transmission: "automatic",
    drivetrain: "fwd",
    bodyType: "wagon",
    engineSizeLiters: 2.0,
    powerKw: 110,
    powerHp: 150,
    co2Gkm: 119,
    annualTaxEur: 498,
    consumption: "4,5 l/100 km",
    color: "blue",
    doors: 5,
    seats: 5,
    nextInspection: "08/2026",
    registrationDate: "08/2021",
    ownersCount: 1,
    vatDeductible: true,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 1600,
    trunkLiters: 640,
    locationCity: "Oulu",
    region: "Pohjois-Pohjanmaa",
    sellerType: "dealer",
    sellerName: "Oulun Arktinen Auto",
    dealerId: "oulun-arktinen",
    dealerRating: 4.9,
    dealerYId: "2983410-2",
    phone: "+358 8 5520 9100",
    email: "oulu@arktinenauto.fi",
    images: ["/cars/wagon-coast.jpg", "/cars/interior-nordic.jpg"],
    featured: false,
    badge: "price_drop",
    createdAt: "2026-11-21T09:00:00Z",
    highlights: {
      fi: ["Webasto kaukosäätimellä", "640 l tavaratila", "Vetokoukku", "Matrix LED -ajovalot"],
      sv: ["Webasto med fjärrkontroll", "640 l bagage", "Dragkrok", "Matrix LED"],
      en: ["Webasto heater w/ remote", "640 L boot", "Towbar", "Matrix LED"],
    },
    equipment: {
      nordic: ["Webasto seisontalämmitys + ajastin", "Lämmitettävä tuulilasi", "Lämmitettävä ohjauspyörä", "Nastarenkaat"],
      safety: ["Travel Assist", "Adaptiivinen vakionopeudensäädin", "Kaistavahti"],
      comfort: ["ErgoComfort-istuimet", "Sähkötoiminen takaluukku", "3-alue ilmastointi"],
      tech: ["Columbus 10\" navigointi", "Virtual Cockpit", "Langaton SmartLink"],
    },
    description: {
      fi: "Pohjoisen teille varusteltu suosikkifarmari! Tehdas-Webasto, lämmitettävä tuulilasi ja erittäin tilava 640 litran tavaratila.",
      sv: "Vinterutrustad favoritkombi med fabriksmonterad Webasto, uppvärmd vindruta och 640 liters bagageutrymme.",
      en: "Finland's favorite family estate with factory Webasto parking heater, heated windshield, and class-leading 640 L cargo bay.",
    },
  },
  {
    id: "car-10",
    slug: "volkswagen-golf-etsi-style-dsg-2021-pori",
    plate: "GOLF-55",
    make: "Volkswagen",
    model: "Golf",
    trim: "1.5 eTSI 150 Style DSG",
    year: 2021,
    priceEur: 19800,
    monthlyFromEur: 215,
    mileageKm: 67000,
    fuel: "hybrid",
    transmission: "automatic",
    drivetrain: "fwd",
    bodyType: "hatchback",
    engineSizeLiters: 1.5,
    powerKw: 110,
    powerHp: 150,
    co2Gkm: 127,
    annualTaxEur: 154,
    consumption: "5,6 l/100 km",
    color: "white",
    doors: 5,
    seats: 5,
    nextInspection: "10/2026",
    registrationDate: "10/2021",
    ownersCount: 2,
    vatDeductible: false,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 1500,
    trunkLiters: 381,
    locationCity: "Pori",
    region: "Satakunta",
    sellerType: "private",
    sellerName: "Anna Lindqvist",
    phone: "+358 44 902 3318",
    email: "anna.lindqvist@example.fi",
    images: ["/cars/hatchback-city.jpg", "/cars/interior-nordic.jpg"],
    featured: false,
    badge: "verified",
    createdAt: "2026-11-20T18:00:00Z",
    highlights: {
      fi: ["Alle 20 000 €", "Kevythybridi DSG-automaatilla", "Digimittaristo", "Kahdet renkaat"],
      sv: ["Under 20 000 €", "Mildhybrid med DSG-automat", "Digital cockpit", "Två däckuppsättningar"],
      en: ["Under €20,000", "Mild-hybrid DSG automatic", "Digital Cockpit Pro", "2x tire sets"],
    },
    equipment: {
      nordic: ["Lohkolämmitin + sisäpistoke", "Ratinlämmitys", "Hyväkuntoiset talvirenkaat"],
      safety: ["Adaptiivinen vakionopeudensäädin", "Front Assist", "Kaistavahti"],
      comfort: ["ErgoActive-kuljettajan istuin hieronnalla", "Tunnelmavalaistus", "Avaimeton käynnistys"],
      tech: ["Digital Cockpit Pro", "Apple CarPlay langaton", "Peruutuskamera"],
    },
    description: {
      fi: "Siistikuntoinen ja taloudellinen Golf 8 kevythybridi. Huoltokirja täydellinen, viimeisin määräaikaishuolto tehty 64 tkm kohdalla.",
      sv: "Välvårdad och snål Golf 8 mildhybrid med fullständig servicebok. Senaste service utförd vid 64 000 km.",
      en: "Clean and economical Golf 8 eTSI mild-hybrid with full service history, heated steering wheel, and block heater + cabin outlet.",
    },
  },
  {
    id: "car-11",
    slug: "ford-transit-custom-320l-van-2023-vantaa",
    plate: "TRN-902",
    make: "Ford",
    model: "Transit Custom",
    trim: "320L 2.0 TDCi 136 Trend ALV",
    year: 2023,
    priceEur: 36900,
    monthlyFromEur: 398,
    mileageKm: 41200,
    fuel: "diesel",
    transmission: "manual",
    drivetrain: "fwd",
    bodyType: "van",
    engineSizeLiters: 2.0,
    powerKw: 100,
    powerHp: 136,
    co2Gkm: 184,
    annualTaxEur: 412,
    consumption: "7,0 l/100 km",
    color: "white",
    doors: 4,
    seats: 3,
    nextInspection: "01/2027",
    registrationDate: "01/2023",
    ownersCount: 1,
    vatDeductible: true,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 2500,
    trunkLiters: 6200,
    locationCity: "Vantaa",
    region: "Uusimaa",
    sellerType: "dealer",
    sellerName: "Pohjolan Auto Oy",
    dealerId: "pohjolan-auto",
    dealerRating: 4.9,
    dealerYId: "2849103-4",
    phone: "+358 9 4245 1820",
    email: "myynti@pohjolanauto.fi",
    images: ["/cars/van-nordic.jpg"],
    featured: false,
    badge: "verified",
    createdAt: "2026-11-19T10:30:00Z",
    highlights: {
      fi: ["ALV-vähennyskelpoinen", "Webasto ajastimella", "Vanerointi + LED-työvalot", "Vetokoukku 2500 kg"],
      sv: ["Avdragbar moms", "Webasto med timer", "Inkätt lastutrymme + LED", "Dragkrok 2500 kg"],
      en: ["25.5% VAT deductible", "Webasto auxiliary heater", "Ply-lined cargo bay", "2,500 kg towbar"],
    },
    equipment: {
      nordic: ["Polttoainekäyttöinen lisälämmitin", "Lämmitettävä tuulilasi", "C-kantavuus talvirenkaat"],
      safety: ["Pysäköintitutkat edessä & takana", "Peruutuskamera", "Sivutuuliavustin"],
      comfort: ["3-paikkainen ohjaamo", "Läpilastausluukku väliseinässä", "Vakionopeudensäädin"],
      tech: ["Ford SYNC 4 13\" kosketusnäyttö", "Apple CarPlay", "230V invertteri"],
    },
    description: {
      fi: "Yritysvalmis pitkä L2 Transit Custom kattavalla tavaratilan vaneroinnilla, hyllyvalmiudella ja ALV-vähennysoikeudella.",
      sv: "Företagsklar lång L2 Transit Custom med komplett inkädning i lastutrymmet och avdragbar moms.",
      en: "Work-ready L2 Transit Custom panel van with full cargo bay ply lining, Webasto heater, and full VAT deductibility.",
    },
  },
  {
    id: "car-12",
    slug: "volvo-ex30-single-motor-extended-2024-helsinki",
    plate: "EX-304",
    make: "Volvo",
    model: "EX30",
    trim: "Single Motor Extended Range Plus",
    year: 2024,
    priceEur: 38900,
    monthlyFromEur: 418,
    mileageKm: 9800,
    fuel: "electric",
    transmission: "automatic",
    drivetrain: "rwd",
    bodyType: "hatchback",
    powerKw: 200,
    powerHp: 272,
    batteryKwh: 69,
    wltpRangeKm: 476,
    dcChargeKw: 153,
    co2Gkm: 0,
    annualTaxEur: 174,
    consumption: "16,7 kWh/100 km",
    color: "white",
    doors: 5,
    seats: 5,
    nextInspection: "05/2028",
    registrationDate: "05/2024",
    ownersCount: 1,
    vatDeductible: true,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 1400,
    trunkLiters: 318,
    locationCity: "Helsinki",
    region: "Uusimaa",
    sellerType: "dealer",
    sellerName: "Helsingin Sähköauto Oy",
    dealerId: "helsingin-sahkoauto",
    dealerRating: 4.8,
    dealerYId: "3120498-7",
    phone: "+358 10 328 9400",
    email: "info@helsinginsahkoauto.fi",
    images: ["/cars/hatchback-city.jpg", "/cars/interior-nordic.jpg"],
    featured: true,
    badge: "new",
    createdAt: "2026-11-26T09:10:00Z",
    highlights: {
      fi: ["Uudenveroinen 9 800 km", "Harman Kardon Soundbar", "Lämpöpumppu", "Toimintamatka 476 km"],
      sv: ["Nyskick 9 800 km", "Harman Kardon Soundbar", "Värmepump", "Räckvidd 476 km"],
      en: ["Nearly new 9,800 km", "Harman Kardon Soundbar", "Heat pump", "476 km WLTP range"],
    },
    equipment: {
      nordic: ["Lämpöpumppu", "Ratinlämmitys", "Etäohjattava esilämmitys", "Talvirenkaat 18\""],
      safety: ["Pilot Assist", "Ovenavausvaroitin", "360° kamera"],
      comfort: ["Indigo/Mist-kierrätysvillasisusta", "Sähköinen takaluukku", "2-alue ilmastointi"],
      tech: ["Google Built-In", "Harman Kardon 1040W", "Digitaalinen avain"],
    },
    description: {
      fi: "Ketterä ja laadukas pohjoismainen sähköauto lähes uudenveroisena. Extended Range -akulla ja Plus-varustelulla.",
      sv: "Smidig nordisk elbil i nära nyskick med Extended Range-batteri och Plus-utrustning.",
      en: "Compact Scandinavian electric crossover with Extended Range 69 kWh battery, Harman Kardon soundbar, and heat pump.",
    },
  },
  {
    id: "car-13",
    slug: "audi-q4-etron-45-quattro-2024-rovaniemi",
    plate: "LAP-450",
    make: "Audi",
    model: "Q4 e-tron",
    trim: "45 Quattro S line",
    year: 2024,
    priceEur: 51900,
    monthlyFromEur: 556,
    mileageKm: 14200,
    fuel: "electric",
    transmission: "automatic",
    drivetrain: "awd",
    bodyType: "suv",
    powerKw: 210,
    powerHp: 286,
    batteryKwh: 82,
    wltpRangeKm: 512,
    dcChargeKw: 175,
    co2Gkm: 0,
    annualTaxEur: 192,
    consumption: "17,2 kWh/100 km",
    color: "silver",
    doors: 5,
    seats: 5,
    nextInspection: "01/2028",
    registrationDate: "01/2024",
    ownersCount: 1,
    vatDeductible: true,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 1200,
    trunkLiters: 520,
    locationCity: "Rovaniemi",
    region: "Lappi",
    sellerType: "dealer",
    sellerName: "Oulun Arktinen Auto",
    dealerId: "oulun-arktinen",
    dealerRating: 4.9,
    dealerYId: "2983410-2",
    phone: "+358 8 5520 9100",
    email: "oulu@arktinenauto.fi",
    images: ["/cars/ev-showroom.jpg", "/cars/suv-harbor.jpg"],
    featured: false,
    badge: "nordic_pack",
    createdAt: "2026-11-23T08:00:00Z",
    highlights: {
      fi: ["Uusi 210 kW moottori", "Quattro-neliveto", "Akun esilämmitys", "Lapin talvirenkaat"],
      sv: ["Ny 210 kW-motor", "Quattro fyrhjulsdrift", "Batteriförvärmning", "Nordiska dubbdäck"],
      en: ["Updated 210 kW motor", "Quattro AWD", "Battery preconditioning", "Arctic studded tires"],
    },
    equipment: {
      nordic: ["Lämpöpumppu", "Akun manuaalinen & automaattinen esilämmitys", "Nokian Hakkapeliitta 10 EV"],
      safety: ["Matrix LED -ajovalot", "Adaptiivinen vakionopeudensäädin", "360° kamera"],
      comfort: ["S line urheiluistuimet", "Sähkötoiminen takaluukku", "Lämmitettävä urheiluohjauspyörä"],
      tech: ["Sonos Premium Sound", "AR Head-Up Display", "MMI Navigointi"],
    },
    description: {
      fi: "Uuden sukupolven Q4 45 Quattro suuremmalla 210 kW teholla ja 175 kW pikalatauksella. Varusteltu Lapin talviolosuhteisiin.",
      sv: "Uppdaterad Q4 45 Quattro med 210 kW och 175 kW snabbladdning. Utrustad för nordiskt vinterklimat.",
      en: "Latest-gen Q4 45 Quattro featuring 286 hp, 175 kW DC charging, battery preconditioning, and Nokian EV winter tires.",
    },
  },
  {
    id: "car-14",
    slug: "volvo-v60-b4-momentum-2020-vaasa",
    plate: "VAA-602",
    make: "Volvo",
    model: "V60",
    trim: "B4 Mild Hybrid Momentum",
    year: 2020,
    priceEur: 26400,
    monthlyFromEur: 285,
    mileageKm: 94500,
    fuel: "petrol",
    transmission: "automatic",
    drivetrain: "fwd",
    bodyType: "wagon",
    engineSizeLiters: 2.0,
    powerKw: 145,
    powerHp: 197,
    co2Gkm: 152,
    annualTaxEur: 204,
    consumption: "6,7 l/100 km",
    color: "grey",
    doors: 5,
    seats: 5,
    nextInspection: "04/2027",
    registrationDate: "04/2020",
    ownersCount: 2,
    vatDeductible: false,
    twoSetsOfTires: true,
    serviceBook: true,
    towingKg: 1800,
    trunkLiters: 529,
    locationCity: "Vaasa",
    region: "Pohjanmaa",
    sellerType: "private",
    sellerName: "Johan Holmberg",
    phone: "+358 50 481 2290",
    email: "johan.holmberg@example.fi",
    images: ["/cars/suv-harbor.jpg", "/cars/wagon-coast.jpg"],
    featured: false,
    badge: "verified",
    createdAt: "2026-11-18T13:15:00Z",
    highlights: {
      fi: ["Polttoainelämmitin Volvo On Call", "Katsastettu 04/2026", "Vetokoukku", "Suomi-auto"],
      sv: ["Bränslevärmare med Volvo On Call", "Besiktad 04/2026", "Dragkrok", "Finsksåld"],
      en: ["Fuel heater w/ Volvo On Call", "Inspected 04/2026", "Towbar", "Finnish history"],
    },
    equipment: {
      nordic: ["Volvo On Call + Webasto", "Ratinlämmitys", "Lämmitettävät takaistuimet", "2x renkaat"],
      safety: ["Intellisafe Assist", "City Safety", "LED-ajovalot kaukovaloavustimella"],
      comfort: ["Puolinahkaverhoilu", "Sähkötoiminen takaluukku", "Säädettävä reisituki"],
      tech: ["Sensus Navigointi", "Apple CarPlay", "Digimittaristo 12.3\""],
    },
    description: {
      fi: "Hyvin pidetty V60 Momentum kattavilla talvivarusteilla. Seuraava katsastus vasta keväällä 2027. Asiallinen hinta-laatusuhde.",
      sv: "Välhållen V60 Momentum med omfattande vinterutrustning. Nästa besiktning först våren 2027.",
      en: "Well-maintained V60 Momentum estate with Volvo On Call pre-heating, fresh inspection until 2027, and two wheel sets.",
    },
  },
];

// Runtime store for newly published listings during server session
const globalForCars = globalThis as unknown as { __autotoriCars?: CarListing[] };
if (!globalForCars.__autotoriCars) {
  globalForCars.__autotoriCars = [...INITIAL_CARS];
}

export function getAllCars(): CarListing[] {
  return globalForCars.__autotoriCars ?? INITIAL_CARS;
}

export function addCarListing(car: CarListing): CarListing {
  const list = getAllCars();
  list.unshift(car);
  return car;
}

export function getCarBySlug(slug: string): CarListing | undefined {
  return getAllCars().find((c) => c.slug === slug || c.id === slug);
}

export function getCarsByIds(ids: string[]): CarListing[] {
  const set = new Set(ids);
  return getAllCars().filter((c) => set.has(c.id) || set.has(c.slug));
}

export function getSimilarCars(car: CarListing, limit = 3): CarListing[] {
  return getAllCars()
    .filter((c) => c.id !== car.id)
    .sort((a, b) => {
      const scoreA =
        (a.make === car.make ? 3 : 0) +
        (a.fuel === car.fuel ? 2 : 0) +
        (a.bodyType === car.bodyType ? 2 : 0);
      const scoreB =
        (b.make === car.make ? 3 : 0) +
        (b.fuel === car.fuel ? 2 : 0) +
        (b.bodyType === car.bodyType ? 2 : 0);
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export function searchCars(filters: SearchFilters): CarListing[] {
  const query = filters.q?.trim().toLowerCase();

  let results = getAllCars().filter((car) => {
    if (query) {
      const haystack = `${car.make} ${car.model} ${car.trim} ${car.plate} ${car.locationCity} ${car.region}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (filters.make && car.make.toLowerCase() !== filters.make.toLowerCase()) {
      return false;
    }
    if (filters.model && car.model.toLowerCase() !== filters.model.toLowerCase()) {
      return false;
    }
    if (filters.minPrice !== undefined && car.priceEur < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== undefined && car.priceEur > filters.maxPrice) {
      return false;
    }
    if (filters.minYear !== undefined && car.year < filters.minYear) {
      return false;
    }
    if (filters.maxYear !== undefined && car.year > filters.maxYear) {
      return false;
    }
    if (filters.minMileage !== undefined && car.mileageKm < filters.minMileage) {
      return false;
    }
    if (filters.maxMileage !== undefined && car.mileageKm > filters.maxMileage) {
      return false;
    }
    if (
      filters.minEngineSize !== undefined &&
      (car.engineSizeLiters === undefined || car.engineSizeLiters < filters.minEngineSize)
    ) {
      return false;
    }
    if (
      filters.maxEngineSize !== undefined &&
      (car.engineSizeLiters === undefined || car.engineSizeLiters > filters.maxEngineSize)
    ) {
      return false;
    }
    if (filters.fuel && car.fuel !== filters.fuel) {
      return false;
    }
    if (filters.transmission && car.transmission !== filters.transmission) {
      return false;
    }
    if (filters.drivetrain && car.drivetrain !== filters.drivetrain) {
      return false;
    }
    if (filters.bodyType && car.bodyType !== filters.bodyType) {
      return false;
    }
    if (filters.sellerType && car.sellerType !== filters.sellerType) {
      return false;
    }
    if (filters.region && car.region !== filters.region) {
      return false;
    }
    if (filters.color && car.color !== filters.color) {
      return false;
    }
    if (filters.vatDeductible && !car.vatDeductible) {
      return false;
    }
    if (filters.twoSetsOfTires && !car.twoSetsOfTires) {
      return false;
    }
    return true;
  });

  const sort = filters.sort ?? "newest";
  results = [...results].sort((a, b) => {
    switch (sort) {
      case "price_asc":
        return a.priceEur - b.priceEur;
      case "price_desc":
        return b.priceEur - a.priceEur;
      case "mileage_asc":
        return a.mileageKm - b.mileageKm;
      case "year_desc":
        return b.year - a.year || b.priceEur - a.priceEur;
      case "newest":
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  return results;
}

export function parseSearchParamsToFilters(
  sp: Record<string, string | string[] | undefined>
): SearchFilters {
  const str = (key: string): string | undefined => {
    const val = sp[key];
    return typeof val === "string" && val.trim() !== "" ? val.trim() : undefined;
  };
  const num = (key: string): number | undefined => {
    const val = str(key);
    if (!val) return undefined;
    const parsed = Number(val);
    return Number.isFinite(parsed) ? parsed : undefined;
  };
  const bool = (key: string): boolean | undefined => {
    const val = str(key);
    return val === "true" || val === "1" ? true : undefined;
  };

  return {
    q: str("q"),
    make: str("make"),
    model: str("model"),
    minPrice: num("minPrice"),
    maxPrice: num("maxPrice"),
    minYear: num("minYear"),
    maxYear: num("maxYear"),
    minMileage: num("minMileage"),
    maxMileage: num("maxMileage"),
    minEngineSize: num("minEngineSize"),
    maxEngineSize: num("maxEngineSize"),
    fuel: str("fuel") as FuelKey | undefined,
    transmission: str("transmission") as TransmissionKey | undefined,
    drivetrain: str("drivetrain") as DrivetrainKey | undefined,
    bodyType: str("bodyType") as BodyTypeKey | undefined,
    sellerType: str("sellerType") as SellerTypeKey | undefined,
    region: str("region"),
    color: str("color") as ColorKey | undefined,
    vatDeductible: bool("vatDeductible"),
    twoSetsOfTires: bool("twoSetsOfTires"),
    sort: (str("sort") as SortOption | undefined) ?? "newest",
  };
}

export function filtersToQueryString(filters: SearchFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.make) params.set("make", filters.make);
  if (filters.model) params.set("model", filters.model);
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  if (filters.minYear !== undefined) params.set("minYear", String(filters.minYear));
  if (filters.maxYear !== undefined) params.set("maxYear", String(filters.maxYear));
  if (filters.minMileage !== undefined) params.set("minMileage", String(filters.minMileage));
  if (filters.maxMileage !== undefined) params.set("maxMileage", String(filters.maxMileage));
  if (filters.minEngineSize !== undefined) params.set("minEngineSize", String(filters.minEngineSize));
  if (filters.maxEngineSize !== undefined) params.set("maxEngineSize", String(filters.maxEngineSize));
  if (filters.fuel) params.set("fuel", filters.fuel);
  if (filters.transmission) params.set("transmission", filters.transmission);
  if (filters.drivetrain) params.set("drivetrain", filters.drivetrain);
  if (filters.bodyType) params.set("bodyType", filters.bodyType);
  if (filters.sellerType) params.set("sellerType", filters.sellerType);
  if (filters.region) params.set("region", filters.region);
  if (filters.color) params.set("color", filters.color);
  if (filters.vatDeductible) params.set("vatDeductible", "true");
  if (filters.twoSetsOfTires) params.set("twoSetsOfTires", "true");
  if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
  return params.toString();
}

export interface PlateLookupResult {
  found: boolean;
  plate: string;
  jarnro?: number;
  vinPrefix?: string;
  vehicleClass?: string;
  make?: string;
  model?: string;
  trim?: string;
  year?: number;
  fuel?: FuelKey;
  transmission?: TransmissionKey;
  drivetrain?: DrivetrainKey;
  bodyType?: BodyTypeKey;
  engineSizeLiters?: number;
  displacementCc?: number;
  powerKw?: number;
  powerHp?: number;
  co2Gkm?: number;
  doors?: number;
  seats?: number;
  curbWeightKg?: number;
  grossWeightKg?: number;
  towingKg?: number;
  latestOdometerKm?: number;
  firstRegistrationDate?: string;
  nextInspection?: string;
  color?: ColorKey;
  municipalityCode?: string;
  source?: string;
  suggestedMinEur?: number;
  suggestedMaxEur?: number;
}

export const DEMO_PLATES: Record<string, Omit<PlateLookupResult, "found" | "plate">> = {
  "FIN-2024": {
    jarnro: 9001001,
    vinPrefix: "YV1UZH5V1P",
    vehicleClass: "M1",
    make: "Volvo",
    model: "XC60",
    trim: "T8 Recharge AWD Ultimate",
    year: 2023,
    fuel: "plugin_hybrid",
    transmission: "automatic",
    drivetrain: "awd",
    bodyType: "suv",
    engineSizeLiters: 2.0,
    displacementCc: 1969,
    powerKw: 335,
    powerHp: 455,
    co2Gkm: 24,
    doors: 5,
    seats: 5,
    curbWeightKg: 2150,
    grossWeightKg: 2660,
    towingKg: 2250,
    latestOdometerKm: 28500,
    firstRegistrationDate: "2023-04-12",
    nextInspection: "04/2027",
    color: "grey",
    municipalityCode: "091",
    source: "seed",
    suggestedMinEur: 52500,
    suggestedMaxEur: 56900,
  },
  "EV-900": {
    jarnro: 9001002,
    vinPrefix: "LPSVSEDEER",
    vehicleClass: "M1",
    make: "Polestar",
    model: "2",
    trim: "Long Range Dual Motor",
    year: 2024,
    fuel: "electric",
    transmission: "automatic",
    drivetrain: "awd",
    bodyType: "sedan",
    powerKw: 310,
    powerHp: 421,
    co2Gkm: 0,
    doors: 5,
    seats: 5,
    curbWeightKg: 2113,
    grossWeightKg: 2600,
    towingKg: 1500,
    latestOdometerKm: 14200,
    firstRegistrationDate: "2024-02-08",
    nextInspection: "02/2028",
    color: "white",
    municipalityCode: "049",
    source: "seed",
    suggestedMinEur: 45500,
    suggestedMaxEur: 49900,
  },
  "VOL-450": {
    jarnro: 9001003,
    vinPrefix: "WVGZZZE2ZP",
    vehicleClass: "M1",
    make: "Volkswagen",
    model: "ID.4",
    trim: "Pro 4MOTION",
    year: 2023,
    fuel: "electric",
    transmission: "automatic",
    drivetrain: "awd",
    bodyType: "suv",
    powerKw: 210,
    powerHp: 286,
    co2Gkm: 0,
    doors: 5,
    seats: 5,
    curbWeightKg: 2224,
    grossWeightKg: 2750,
    towingKg: 1200,
    latestOdometerKm: 31400,
    firstRegistrationDate: "2023-08-19",
    nextInspection: "08/2027",
    color: "silver",
    municipalityCode: "837",
    source: "seed",
    suggestedMinEur: 36900,
    suggestedMaxEur: 41200,
  },
};

export function getPlateLookupData(rawPlate: string): PlateLookupResult {
  const plate = rawPlate.trim().toUpperCase();
  const hit = DEMO_PLATES[plate];
  if (hit) {
    return { found: true, plate, ...hit };
  }
  return { found: false, plate };
}
