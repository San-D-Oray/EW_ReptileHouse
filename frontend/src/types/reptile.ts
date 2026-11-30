export type StockStatus = "AVAILABLE" | "RESERVED" | "SOLD";
export type CareLevel = "Beginner" | "Intermediate" | "Advanced";

export interface Reptile {
  id: string;
  code: string;
  slug: string;
  name: string;
  species: string;
  morph: string;
  sex: "Male" | "Female" | "Unsexed";
  dob: string | null;
  weightGrams: number | null;
  feedingStatus: string;
  careLevel: CareLevel;
  price: number;
  status: StockStatus;
  imageUrl: string;
  description: string;
  tempRange: string;
  humidity: string;
  enclosureSize: string;
  captiveBred: boolean;
  featured: boolean;
  reservationExpiresAt?: string | null;
}

export interface CareGuide {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  readMinutes: number;
  published?: boolean;
}
