export type FuelKey =
  | "electric"
  | "plugin_hybrid"
  | "hybrid"
  | "petrol"
  | "diesel";

export type TransmissionKey = "automatic" | "manual";

export type DrivetrainKey = "awd" | "fwd" | "rwd";

export type BodyTypeKey =
  | "suv"
  | "wagon"
  | "sedan"
  | "hatchback"
  | "coupe"
  | "van";

export type SellerTypeKey = "dealer" | "private";

export type ListingStatusKey = "PENDING" | "APPROVED" | "REJECTED";

export type ColorKey =
  | "black"
  | "white"
  | "grey"
  | "silver"
  | "blue"
  | "green"
  | "red"
  | "copper";

export type SortOption =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "mileage_asc"
  | "year_desc";

export interface EquipmentGroups {
  safety: string[];
  comfort: string[];
  tech: string[];
  nordic: string[];
}

export interface Dealer {
  id: string;
  name: string;
  city: string;
  region: string;
  yId: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  phone: string;
  email: string;
  address: string;
  hours: string;
  specialty: Record<"fi" | "sv" | "en", string>;
}

export interface CarListing {
  id: string;
  slug: string;
  plate: string;
  make: string;
  model: string;
  trim: string;
  year: number;
  priceEur: number;
  monthlyFromEur: number;
  mileageKm: number;
  fuel: FuelKey;
  transmission: TransmissionKey;
  drivetrain: DrivetrainKey;
  bodyType: BodyTypeKey;
  engineSizeLiters?: number;
  displacementCc?: number;
  powerKw: number;
  powerHp: number;
  batteryKwh?: number;
  wltpRangeKm?: number;
  dcChargeKw?: number;
  co2Gkm: number;
  annualTaxEur: number;
  consumption: string;
  color: ColorKey;
  doors: number;
  seats: number;
  nextInspection: string;
  registrationDate: string;
  firstRegistrationDate?: string;
  ownersCount: number;
  vatDeductible: boolean;
  twoSetsOfTires: boolean;
  serviceBook: boolean;
  towingKg: number;
  trunkLiters: number;
  curbWeightKg?: number;
  grossWeightKg?: number;
  lengthMm?: number;
  widthMm?: number;
  heightMm?: number;
  jarnro?: number;
  vinPrefix?: string;
  vehicleClass?: string;
  municipalityCode?: string;
  locationCity: string;
  region: string;
  sellerType: SellerTypeKey;
  sellerName: string;
  ownerId?: string;
  dealerId?: string;
  dealerRating?: number;
  dealerYId?: string;
  phone: string;
  email: string;
  images: string[];
  featured: boolean;
  badge?: "verified" | "new" | "price_drop" | "nordic_pack";
  status?: ListingStatusKey;
  moderationNote?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  highlights: Record<"fi" | "sv" | "en", string[]>;
  equipment: EquipmentGroups;
  description: Record<"fi" | "sv" | "en", string>;
}

export interface SearchFilters {
  q?: string;
  make?: string;
  model?: string;
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxYear?: number;
  minMileage?: number;
  maxMileage?: number;
  minEngineSize?: number;
  maxEngineSize?: number;
  fuel?: FuelKey;
  transmission?: TransmissionKey;
  drivetrain?: DrivetrainKey;
  bodyType?: BodyTypeKey;
  sellerType?: SellerTypeKey;
  region?: string;
  color?: ColorKey;
  vatDeductible?: boolean;
  twoSetsOfTires?: boolean;
  sort?: SortOption;
}

export const FINNISH_REGIONS = [
  "Uusimaa",
  "Pirkanmaa",
  "Varsinais-Suomi",
  "Pohjois-Pohjanmaa",
  "Keski-Suomi",
  "Pohjois-Savo",
  "Satakunta",
  "Päijät-Häme",
  "Lappi",
  "Etelä-Karjala",
  "Pohjanmaa",
  "Kanta-Häme",
] as const;

export const MAKES_AND_MODELS: Record<string, string[]> = {
  Volvo: ["XC60", "XC40", "EX30", "V60", "V90", "XC90"],
  Polestar: ["2", "3", "4"],
  Tesla: ["Model Y", "Model 3"],
  Toyota: ["RAV4", "Corolla", "bZ4X", "Yaris Cross"],
  Volkswagen: ["ID.4", "ID.7", "Golf", "Passat", "Transporter"],
  Skoda: ["Enyaq", "Octavia", "Superb", "Kodiaq"],
  BMW: ["i4", "320", "iX3", "530e"],
  "Mercedes-Benz": ["E-Class", "EQC", "EQE", "C-Class"],
  Audi: ["Q4 e-tron", "A6", "Q5"],
  Kia: ["EV6", "Niro EV", "Sportage"],
  Hyundai: ["Ioniq 5", "Kona Electric"],
  Ford: ["Transit Custom", "Mustang Mach-E"],
};

export const FUEL_KEYS: FuelKey[] = [
  "electric",
  "plugin_hybrid",
  "hybrid",
  "petrol",
  "diesel",
];

export const BODY_TYPE_KEYS: BodyTypeKey[] = [
  "suv",
  "wagon",
  "sedan",
  "hatchback",
  "coupe",
  "van",
];

export const TRANSMISSION_KEYS: TransmissionKey[] = ["automatic", "manual"];
export const DRIVETRAIN_KEYS: DrivetrainKey[] = ["awd", "fwd", "rwd"];
export const COLOR_KEYS: ColorKey[] = [
  "black",
  "white",
  "grey",
  "silver",
  "blue",
  "green",
  "red",
  "copper",
];

export const ENGINE_SIZE_OPTIONS = [1.0, 1.4, 1.5, 1.6, 2.0, 2.5, 3.0, 4.0] as const;
