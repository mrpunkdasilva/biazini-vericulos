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

export interface VehicleReservation {
  sellerEmail: string;
  sellerName: string;
  customerLabel?: string;
  notes?: string;
  reservedAt: string;
  expiresAt?: string;
}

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
  reservation?: VehicleReservation;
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
  reservation?: VehicleReservation;
}

export type AuditAction =
  | "vehicle.created"
  | "vehicle.updated"
  | "vehicle.status_changed"
  | "vehicle.deleted"
  | "lead.created"
  | "lead.updated";

export interface AuditLogEntry {
  id: string;
  action: AuditAction;
  actorEmail: string;
  actorName: string;
  actorRole: UserRole;
  entityType: "vehicle" | "lead";
  entityId: string;
  entityLabel: string;
  summary: string;
  createdAt: string;
}

export type LeadStatus =
  | "novo"
  | "em_atendimento"
  | "proposta_enviada"
  | "fechado"
  | "perdido";

export type LeadSource = "simulacao_home" | "vitrine_veiculo" | "balcao";

export interface LeadItem {
  id: string;
  firstName: string;
  contactPhone?: string;
  interest: string;
  vehicleId?: string;
  vehicleLabel?: string;
  hasTradeIn: "Sim" | "Não";
  downPaymentHint?: string;
  source: LeadSource;
  status: LeadStatus;
  assignedSellerEmail?: string;
  assignedSellerName?: string;
  sellerNotes?: string;
  createdAt: string;
  updatedAt: string;
}
