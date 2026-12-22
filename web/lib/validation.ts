import type {
  CreateVehicleInput,
  LeadSource,
  LeadStatus,
  UpdateVehicleInput,
  UserRole,
  VehicleCategory,
  VehicleFuel,
  VehicleStatus,
  VehicleTransmission,
} from "@/lib/types";

const ALLOWED_CATEGORIES: readonly VehicleCategory[] = ["Hatch", "Sedan", "SUV", "Utilitário"];
const ALLOWED_TRANSMISSIONS: readonly VehicleTransmission[] = ["Manual", "Automático"];
const ALLOWED_FUELS: readonly VehicleFuel[] = ["Flex", "Diesel", "Gasolina", "Elétrico"];
const ALLOWED_STATUSES: readonly VehicleStatus[] = ["disponivel", "reservado", "vendido"];

/**
 * Checks whether a string is a valid absolute HTTP or HTTPS URL.
 */
export function isHttpImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  return isHttpImageUrl(trimmed);
}

function asTrimmedString(value: unknown, maxLen: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length > maxLen) return null;
  return trimmed;
}

export function validateCreateVehicleInput(
  raw: unknown
): { ok: true; data: CreateVehicleInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Payload inválido." };
  }

  const input = raw as Record<string, unknown>;
  const brand = asTrimmedString(input.brand, 60);
  const model = asTrimmedString(input.model, 80);
  const year = asTrimmedString(input.year, 20);
  const version = input.version === undefined ? "" : asTrimmedString(input.version, 80);
  const color = input.color === undefined ? "Não informada" : asTrimmedString(input.color, 40);

  if (!brand || !model || !year) {
    return { ok: false, error: "Marca, modelo e ano são obrigatórios." };
  }
  if (version === null || color === null) {
    return { ok: false, error: "Versão ou cor inválida." };
  }

  const price = Number(input.price);
  if (!Number.isFinite(price) || price < 1000 || price > 5000000) {
    return { ok: false, error: "Preço inválido." };
  }

  const km = input.km === undefined ? 0 : Number(input.km);
  if (!Number.isFinite(km) || km < 0 || km > 2000000) {
    return { ok: false, error: "Quilometragem inválida." };
  }

  const category = (input.category ?? "Hatch") as VehicleCategory;
  const transmission = (input.transmission ?? "Manual") as VehicleTransmission;
  const fuel = (input.fuel ?? "Flex") as VehicleFuel;

  if (!ALLOWED_CATEGORIES.includes(category)) {
    return { ok: false, error: "Categoria inválida." };
  }
  if (!ALLOWED_TRANSMISSIONS.includes(transmission)) {
    return { ok: false, error: "Câmbio inválido." };
  }
  if (!ALLOWED_FUELS.includes(fuel)) {
    return { ok: false, error: "Combustível inválido." };
  }

  const highlight =
    input.highlight === undefined ? undefined : asTrimmedString(input.highlight, 40) ?? undefined;
  const description =
    input.description === undefined
      ? undefined
      : asTrimmedString(input.description, 1000) ?? undefined;

  let images: string[] | undefined;
  if (input.images !== undefined) {
    if (!Array.isArray(input.images) || !input.images.every((i) => typeof i === "string" && isSafeImageUrl(i))) {
      return { ok: false, error: "URLs de imagem devem usar http://, https:// ou caminho relativo /." };
    }
    images = input.images.slice(0, 12);
  }

  let features: string[] | undefined;
  if (input.features !== undefined) {
    if (!Array.isArray(input.features) || !input.features.every((f) => typeof f === "string" && f.length <= 80)) {
      return { ok: false, error: "Lista de opcionais inválida." };
    }
    features = input.features.slice(0, 30);
  }

  return {
    ok: true,
    data: {
      brand,
      model,
      version,
      year,
      km,
      transmission,
      fuel,
      color,
      price,
      category,
      highlight,
      description,
      features,
      images,
    },
  };
}

export function validateUpdateVehicleInput(
  raw: unknown
): { ok: true; data: UpdateVehicleInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Payload inválido." };
  }

  const input = raw as Record<string, unknown>;
  const data: UpdateVehicleInput = {};

  if (input.brand !== undefined) {
    const val = asTrimmedString(input.brand, 60);
    if (!val) return { ok: false, error: "Marca inválida." };
    data.brand = val;
  }
  if (input.model !== undefined) {
    const val = asTrimmedString(input.model, 80);
    if (!val) return { ok: false, error: "Modelo inválido." };
    data.model = val;
  }
  if (input.version !== undefined) {
    const val = asTrimmedString(input.version, 80);
    if (val === null) return { ok: false, error: "Versão inválida." };
    data.version = val;
  }
  if (input.year !== undefined) {
    const val = asTrimmedString(input.year, 20);
    if (!val) return { ok: false, error: "Ano inválido." };
    data.year = val;
  }
  if (input.color !== undefined) {
    const val = asTrimmedString(input.color, 40);
    if (val === null) return { ok: false, error: "Cor inválida." };
    data.color = val;
  }
  if (input.price !== undefined) {
    const price = Number(input.price);
    if (!Number.isFinite(price) || price < 1000 || price > 5000000) {
      return { ok: false, error: "Preço inválido." };
    }
    data.price = price;
  }
  if (input.km !== undefined) {
    const km = Number(input.km);
    if (!Number.isFinite(km) || km < 0 || km > 2000000) {
      return { ok: false, error: "Quilometragem inválida." };
    }
    data.km = km;
  }
  if (input.category !== undefined) {
    if (!ALLOWED_CATEGORIES.includes(input.category as VehicleCategory)) {
      return { ok: false, error: "Categoria inválida." };
    }
    data.category = input.category as VehicleCategory;
  }
  if (input.transmission !== undefined) {
    if (!ALLOWED_TRANSMISSIONS.includes(input.transmission as VehicleTransmission)) {
      return { ok: false, error: "Câmbio inválido." };
    }
    data.transmission = input.transmission as VehicleTransmission;
  }
  if (input.fuel !== undefined) {
    if (!ALLOWED_FUELS.includes(input.fuel as VehicleFuel)) {
      return { ok: false, error: "Combustível inválido." };
    }
    data.fuel = input.fuel as VehicleFuel;
  }
  if (input.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(input.status as VehicleStatus)) {
      return { ok: false, error: "Status inválido." };
    }
    data.status = input.status as VehicleStatus;
  }
  if (input.reservation !== undefined && input.reservation !== null) {
    if (typeof input.reservation !== "object") {
      return { ok: false, error: "Dados de reserva inválidos." };
    }
    const res = input.reservation as Record<string, unknown>;
    const customerLabel =
      res.customerLabel === undefined ? "" : asTrimmedString(res.customerLabel, 60);
    const notes = res.notes === undefined ? "" : asTrimmedString(res.notes, 240);
    const expiresAt =
      res.expiresAt === undefined ? "" : asTrimmedString(res.expiresAt, 40);

    if (customerLabel === null || notes === null || expiresAt === null) {
      return { ok: false, error: "Observações da reserva inválidas." };
    }

    data.reservation = {
      sellerEmail: typeof res.sellerEmail === "string" ? res.sellerEmail : "",
      sellerName: typeof res.sellerName === "string" ? res.sellerName : "",
      customerLabel: customerLabel || undefined,
      notes: notes || undefined,
      reservedAt:
        typeof res.reservedAt === "string" ? res.reservedAt : new Date().toISOString(),
      expiresAt: expiresAt || undefined,
    };
  }
  if (input.images !== undefined) {
    if (!Array.isArray(input.images) || !input.images.every((i) => typeof i === "string" && isSafeImageUrl(i))) {
      return { ok: false, error: "URLs de imagem devem usar http://, https:// ou caminho relativo /." };
    }
    data.images = input.images.slice(0, 12);
  }
  if (input.features !== undefined) {
    if (!Array.isArray(input.features) || !input.features.every((f) => typeof f === "string" && f.length <= 80)) {
      return { ok: false, error: "Lista de opcionais inválida." };
    }
    data.features = input.features.slice(0, 30);
  }
  if (input.highlight !== undefined) {
    const val = asTrimmedString(input.highlight, 40);
    if (val === null) return { ok: false, error: "Destaque inválido." };
    data.highlight = val || undefined;
  }
  if (input.description !== undefined) {
    const val = asTrimmedString(input.description, 1000);
    if (val === null) return { ok: false, error: "Descrição inválida." };
    data.description = val || undefined;
  }

  return { ok: true, data };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ROLES: readonly UserRole[] = ["admin", "vendedor"];

export function validateCreateUserInput(
  raw: unknown
):
  | {
      ok: true;
      data: {
        name: string;
        email: string;
        password: string;
        role: UserRole;
        phone?: string;
        unit?: string;
        notes?: string;
      };
    }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Payload inválido." };
  }

  const input = raw as Record<string, unknown>;
  const name = asTrimmedString(input.name, 80);
  const emailRaw = asTrimmedString(input.email, 120);
  const password = typeof input.password === "string" ? input.password : "";
  const role = (input.role ?? "vendedor") as UserRole;
  const phone = input.phone === undefined ? "" : asTrimmedString(input.phone, 30);
  const unit = input.unit === undefined ? "" : asTrimmedString(input.unit, 80);
  const notes = input.notes === undefined ? "" : asTrimmedString(input.notes, 500);

  if (!name || name.length < 2) {
    return { ok: false, error: "Informe o nome completo (mínimo 2 caracteres)." };
  }
  if (!emailRaw || !EMAIL_PATTERN.test(emailRaw)) {
    return { ok: false, error: "Informe um e-mail válido." };
  }
  if (password.length < 8 || password.length > 128) {
    return { ok: false, error: "A senha deve ter entre 8 e 128 caracteres." };
  }
  if (!ALLOWED_ROLES.includes(role)) {
    return { ok: false, error: "Perfil inválido." };
  }
  if (phone === null || unit === null || notes === null) {
    return { ok: false, error: "Telefone, unidade ou observações inválidas." };
  }

  return {
    ok: true,
    data: {
      name,
      email: emailRaw.toLowerCase(),
      password,
      role,
      phone: phone || undefined,
      unit: unit || undefined,
      notes: notes || undefined,
    },
  };
}

export function validateUpdateUserInput(
  raw: unknown
):
  | {
      ok: true;
      data: {
        name?: string;
        active?: boolean;
        password?: string;
        role?: UserRole;
        phone?: string;
        unit?: string;
        notes?: string;
      };
    }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Payload inválido." };
  }

  const input = raw as Record<string, unknown>;
  const data: {
    name?: string;
    active?: boolean;
    password?: string;
    role?: UserRole;
    phone?: string;
    unit?: string;
    notes?: string;
  } = {};

  if (input.name !== undefined) {
    const name = asTrimmedString(input.name, 80);
    if (!name || name.length < 2) {
      return { ok: false, error: "Nome inválido." };
    }
    data.name = name;
  }
  if (input.active !== undefined) {
    if (typeof input.active !== "boolean") {
      return { ok: false, error: "Status ativo inválido." };
    }
    data.active = input.active;
  }
  if (input.password !== undefined) {
    if (
      typeof input.password !== "string" ||
      input.password.length < 8 ||
      input.password.length > 128
    ) {
      return { ok: false, error: "A nova senha deve ter entre 8 e 128 caracteres." };
    }
    data.password = input.password;
  }
  if (input.role !== undefined) {
    if (!ALLOWED_ROLES.includes(input.role as UserRole)) {
      return { ok: false, error: "Perfil inválido." };
    }
    data.role = input.role as UserRole;
  }
  if (input.phone !== undefined) {
    const phone = asTrimmedString(input.phone, 30);
    if (phone === null) return { ok: false, error: "Telefone inválido." };
    data.phone = phone;
  }
  if (input.unit !== undefined) {
    const unit = asTrimmedString(input.unit, 80);
    if (unit === null) return { ok: false, error: "Unidade inválida." };
    data.unit = unit;
  }
  if (input.notes !== undefined) {
    const notes = asTrimmedString(input.notes, 500);
    if (notes === null) return { ok: false, error: "Observações inválidas." };
    data.notes = notes;
  }

  if (Object.keys(data).length === 0) {
    return { ok: false, error: "Nenhum campo informado para atualização." };
  }

  return { ok: true, data };
}

const ALLOWED_LEAD_SOURCES: readonly LeadSource[] = [
  "simulacao_home",
  "vitrine_veiculo",
  "balcao",
];

const ALLOWED_LEAD_STATUSES: readonly LeadStatus[] = [
  "novo",
  "em_atendimento",
  "proposta_enviada",
  "fechado",
  "perdido",
];

export function validateCreateLeadInput(
  raw: unknown
):
  | {
      ok: true;
      data: {
        firstName: string;
        contactPhone?: string;
        interest: string;
        vehicleId?: string;
        vehicleLabel?: string;
        hasTradeIn: "Sim" | "Não";
        downPaymentHint?: string;
        source: LeadSource;
      };
    }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Payload inválido." };
  }

  const input = raw as Record<string, unknown>;
  const firstName = asTrimmedString(input.firstName, 60);
  const interest = asTrimmedString(input.interest, 160);
  const contactPhone =
    input.contactPhone === undefined ? "" : asTrimmedString(input.contactPhone, 30);
  const vehicleId =
    input.vehicleId === undefined ? "" : asTrimmedString(input.vehicleId, 40);
  const vehicleLabel =
    input.vehicleLabel === undefined ? "" : asTrimmedString(input.vehicleLabel, 100);
  const downPaymentHint =
    input.downPaymentHint === undefined
      ? ""
      : asTrimmedString(input.downPaymentHint, 60);
  const source = (input.source ?? "simulacao_home") as LeadSource;
  const hasTradeIn = input.hasTradeIn === "Sim" ? "Sim" : "Não";

  if (!firstName || firstName.length < 2) {
    return { ok: false, error: "Informe pelo menos o primeiro nome." };
  }
  if (!interest || interest.length < 2) {
    return { ok: false, error: "Informe o interesse ou veículo desejado." };
  }
  if (
    contactPhone === null ||
    vehicleId === null ||
    vehicleLabel === null ||
    downPaymentHint === null
  ) {
    return { ok: false, error: "Dados de contato ou interesse inválidos." };
  }
  if (!ALLOWED_LEAD_SOURCES.includes(source)) {
    return { ok: false, error: "Origem do atendimento inválida." };
  }

  return {
    ok: true,
    data: {
      firstName,
      contactPhone: contactPhone || undefined,
      interest,
      vehicleId: vehicleId || undefined,
      vehicleLabel: vehicleLabel || undefined,
      hasTradeIn,
      downPaymentHint: downPaymentHint || undefined,
      source,
    },
  };
}

export function validateUpdateLeadInput(
  raw: unknown
):
  | {
      ok: true;
      data: {
        status?: LeadStatus;
        assignedSellerEmail?: string | null;
        sellerNotes?: string;
      };
    }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Payload inválido." };
  }

  const input = raw as Record<string, unknown>;
  const data: {
    status?: LeadStatus;
    assignedSellerEmail?: string | null;
    sellerNotes?: string;
  } = {};

  if (input.status !== undefined) {
    if (!ALLOWED_LEAD_STATUSES.includes(input.status as LeadStatus)) {
      return { ok: false, error: "Status de atendimento inválido." };
    }
    data.status = input.status as LeadStatus;
  }

  if (input.assignedSellerEmail !== undefined) {
    if (input.assignedSellerEmail === null || input.assignedSellerEmail === "") {
      data.assignedSellerEmail = null;
    } else if (typeof input.assignedSellerEmail === "string") {
      const normalized = input.assignedSellerEmail.trim().toLowerCase();
      if (!EMAIL_PATTERN.test(normalized)) {
        return { ok: false, error: "E-mail do vendedor inválido." };
      }
      data.assignedSellerEmail = normalized;
    } else {
      return { ok: false, error: "E-mail do vendedor inválido." };
    }
  }

  if (input.sellerNotes !== undefined) {
    const notes = asTrimmedString(input.sellerNotes, 500);
    if (notes === null) {
      return { ok: false, error: "Observações inválidas." };
    }
    data.sellerNotes = notes;
  }

  if (Object.keys(data).length === 0) {
    return { ok: false, error: "Nenhuma alteração informada." };
  }

  return { ok: true, data };
}
