export type VehicleCategory = "Hatch" | "Sedan" | "SUV" | "Utilitário";
export type VehicleTransmission = "Manual" | "Automático";
export type VehicleFuel = "Flex" | "Diesel" | "Gasolina" | "Elétrico";
export type VehicleStatus = "disponivel" | "reservado" | "vendido";
export type PriceRangeKey = "all" | "up-to-55k" | "55k-to-80k" | "above-80k";

export type UserRole = "admin" | "vendedor";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  active: boolean;
  phone?: string;
  unit?: string;
  notes?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type PublicUser = Omit<AppUser, "passwordHash">;

export interface Vehicle {
  id: string;
  slug: string;
  brand: string;
  model: string;
  version: string;
  year: string;
  km: number;
  transmission: VehicleTransmission;
  fuel: VehicleFuel;
  color: string;
  price: number;
  category: VehicleCategory;
  status: VehicleStatus;
  highlight?: string;
  description?: string;
  features: string[];
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateVehicleInput {
  brand: string;
  model: string;
  version: string;
  year: string;
  km: number;
  transmission: VehicleTransmission;
  fuel: VehicleFuel;
  color: string;
  price: number;
  category: VehicleCategory;
  highlight?: string;
  description?: string;
  features?: string[];
  images?: string[];
}

export interface UpdateVehicleInput extends Partial<CreateVehicleInput> {
  status?: VehicleStatus;
}
