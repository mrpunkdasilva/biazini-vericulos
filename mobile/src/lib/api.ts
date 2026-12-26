import Constants from "expo-constants";
import { SEED_VEHICLES } from "@/data/seed-vehicles";
import type {
  LeadItem,
  LeadStatus,
  SessionInfo,
  Vehicle,
  VehicleStatus,
} from "@/lib/types";

function resolveDefaultApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(":")[0];
    if (host && host !== "localhost" && host !== "127.0.0.1") {
      return `http://${host}:3101`;
    }
  }

  return "http://localhost:3101";
}

export const DEFAULT_API_URL = resolveDefaultApiUrl();

async function fetchJson<T>(
  url: string,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; data: T }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(url, {
      ...init,
      credentials: "include",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
    const data = (await response.json().catch(() => ({}))) as T;
    return { ok: response.ok, status: response.status, data };
  } finally {
    clearTimeout(timer);
  }
}

export async function apiFetchVehicles(
  apiBaseUrl: string,
  includeSold = false
): Promise<{ vehicles: Vehicle[]; offline: boolean }> {
  try {
    const query = includeSold ? "?includeSold=true" : "";
    const res = await fetchJson<{ vehicles?: Vehicle[] }>(
      `${apiBaseUrl}/api/vehicles${query}`
    );
    if (res.ok && Array.isArray(res.data.vehicles)) {
      return { vehicles: res.data.vehicles, offline: false };
    }
  } catch {
    // Fallback to offline demo catalog when server is unreachable.
  }

  return {
    vehicles: includeSold
      ? SEED_VEHICLES
      : SEED_VEHICLES.filter((v) => v.status !== "vendido"),
    offline: true,
  };
}

export const DEMO_ACCOUNTS: Record<
  "admin" | "vendedor",
  { email: string; name: string; password: string; role: "admin" | "vendedor" }
> = {
  admin: {
    email: "admin@biaziniveiculos.com.br",
    name: "Gestão Biazini",
    password: "demo-admin-local",
    role: "admin",
  },
  vendedor: {
    email: "vendedor@biaziniveiculos.com.br",
    name: "Vendedor Balcão",
    password: "demo-vendedor-local",
    role: "vendedor",
  },
};

export async function apiLogin(
  apiBaseUrl: string,
  email: string,
  password: string
): Promise<{ ok: boolean; session?: SessionInfo; error?: string; offline?: boolean }> {
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const res = await fetchJson<{
      ok?: boolean;
      role?: "admin" | "vendedor";
      name?: string;
      email?: string;
      error?: string;
    }>(`${apiBaseUrl}/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email: normalizedEmail, password }),
    });

    if (res.ok && res.data.role) {
      return {
        ok: true,
        offline: false,
        session: {
          email: res.data.email ?? normalizedEmail,
          name: res.data.name ?? normalizedEmail.split("@")[0],
          role: res.data.role,
          exp: Date.now() + 8 * 60 * 60 * 1000,
        },
      };
    }

    return { ok: false, offline: false, error: res.data.error ?? "Credenciais inválidas." };
  } catch {
    // Offline fallback: matches mock demo accounts after attempting the real API first.
    const matched = Object.values(DEMO_ACCOUNTS).find(
      (account) => account.email.toLowerCase() === normalizedEmail
    );
    if (matched) {
      return {
        ok: true,
        offline: true,
        session: {
          email: matched.email,
          name: matched.name,
          role: matched.role,
          exp: Date.now() + 8 * 60 * 60 * 1000,
        },
      };
    }

    return {
      ok: false,
      offline: true,
      error: "Servidor indisponível. Use um dos acessos de demonstração.",
    };
  }
}

export async function apiLogout(apiBaseUrl: string): Promise<void> {
  try {
    await fetchJson(`${apiBaseUrl}/api/auth/logout`, { method: "POST" });
  } catch {
    // Ignore network errors on logout.
  }
}

export async function apiUpdateVehicleStatus(
  apiBaseUrl: string,
  id: string,
  status: VehicleStatus
): Promise<{ ok: boolean; vehicle?: Vehicle; error?: string; offline?: boolean }> {
  try {
    const res = await fetchJson<{ vehicle?: Vehicle; error?: string }>(
      `${apiBaseUrl}/api/vehicles/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    );
    if (res.ok && res.data.vehicle) {
      return { ok: true, vehicle: res.data.vehicle };
    }
    return { ok: false, error: res.data.error ?? "Não foi possível atualizar o status." };
  } catch {
    return { ok: false, offline: true, error: "Modo offline." };
  }
}

export async function apiCreateVehicle(
  apiBaseUrl: string,
  payload: Partial<Vehicle>
): Promise<{ ok: boolean; vehicle?: Vehicle; error?: string; offline?: boolean }> {
  try {
    const res = await fetchJson<{ vehicle?: Vehicle; error?: string }>(
      `${apiBaseUrl}/api/vehicles`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    if (res.ok && res.data.vehicle) {
      return { ok: true, vehicle: res.data.vehicle };
    }
    return { ok: false, error: res.data.error ?? "Não foi possível cadastrar o veículo." };
  } catch {
    return { ok: false, offline: true, error: "Modo offline." };
  }
}

export async function apiFetchLeads(
  apiBaseUrl: string
): Promise<{ leads: LeadItem[]; offline: boolean }> {
  try {
    const res = await fetchJson<{ leads?: LeadItem[] }>(`${apiBaseUrl}/api/leads`);
    if (res.ok && Array.isArray(res.data.leads)) {
      return { leads: res.data.leads, offline: false };
    }
  } catch {
    // Fallback below
  }
  return { leads: [], offline: true };
}

export async function apiCreateLead(
  apiBaseUrl: string,
  payload: {
    firstName: string;
    contactPhone?: string;
    interest: string;
    hasTradeIn: "Não" | "Sim";
    downPaymentHint?: string;
    vehicleId?: string;
    vehicleLabel?: string;
    source: LeadItem["source"];
  }
): Promise<{ ok: boolean; lead?: LeadItem }> {
  try {
    const res = await fetchJson<{ lead?: LeadItem }>(`${apiBaseUrl}/api/leads`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (res.ok && res.data.lead) {
      return { ok: true, lead: res.data.lead };
    }
  } catch {
    // Silently ignore if offline.
  }
  return { ok: false };
}

export async function apiUpdateLead(
  apiBaseUrl: string,
  id: string,
  patch: { status?: LeadStatus; notes?: string }
): Promise<{ ok: boolean; lead?: LeadItem }> {
  try {
    const res = await fetchJson<{ lead?: LeadItem }>(`${apiBaseUrl}/api/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    if (res.ok && res.data.lead) {
      return { ok: true, lead: res.data.lead };
    }
  } catch {
    // Offline fallback handled in context.
  }
  return { ok: false };
}
