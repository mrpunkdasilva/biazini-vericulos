export type VehicleStatus = "disponivel" | "reservado" | "vendido";
export type VehicleCategory = "Hatch" | "Sedan" | "SUV" | "Utilitário";
export type VehicleTransmission = "Manual" | "Automático";
export type VehicleFuel = "Flex" | "Diesel" | "Gasolina" | "Elétrico";
export type UserRole = "admin" | "vendedor";
export type LeadStatus =
  | "novo"
  | "em_atendimento"
  | "proposta_enviada"
  | "fechado"
  | "perdido";

export interface Vehicle {
  id: string;
  slug: string;
  brand: string;
  model: string;
  version: string;
  year: string;
  km: number;
  price: number;
  transmission: VehicleTransmission;
  fuel: VehicleFuel;
  color: string;
  category: VehicleCategory;
  status: VehicleStatus;
  highlight?: string;
  description: string;
  features: string[];
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface LeadItem {
  id: string;
  firstName: string;
  contactPhone?: string;
  interest: string;
  hasTradeIn: "Não" | "Sim";
  downPaymentHint?: string;
  vehicleId?: string;
  vehicleLabel?: string;
  source: "simulacao_home" | "financiamento_veiculo" | "balcao_vendedor";
  status: LeadStatus;
  assignedToEmail?: string;
  assignedToName?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionInfo {
  email: string;
  name: string;
  role: UserRole;
  exp: number;
}
