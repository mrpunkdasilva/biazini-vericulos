import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { SEED_VEHICLES } from "@/data/seed-vehicles";
import {
  apiCreateLead,
  apiCreateVehicle,
  apiFetchLeads,
  apiFetchVehicles,
  apiLogin,
  apiLogout,
  apiUpdateLead,
  apiUpdateVehicleStatus,
  DEFAULT_API_URL,
  DEMO_ACCOUNTS,
} from "@/lib/api";
import type { CatalogFilters } from "@/lib/catalog";
import type {
  LeadItem,
  LeadStatus,
  SessionInfo,
  UserRole,
  Vehicle,
  VehicleStatus,
} from "@/lib/types";

const SESSION_STORAGE_KEY = "biazini_mobile_session_v1";
const API_URL_STORAGE_KEY = "biazini_mobile_api_url_v1";
const FAVORITES_STORAGE_KEY = "biazini_mobile_favorites_v1";

const DEMO_LEADS: LeadItem[] = [
  {
    id: "demo-lead-1",
    firstName: "Rafael Almeida",
    contactPhone: "11988776655",
    interest: "Fiat Argo 1.3 Drive (2022/2022)",
    hasTradeIn: "Sim",
    downPaymentHint: "R$ 15.000",
    vehicleLabel: "Fiat Argo 1.3 Drive (2022/2022)",
    source: "financiamento_veiculo",
    status: "novo",
    notes: "Interessado em avaliar Gol 2017 na troca.",
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-lead-2",
    firstName: "Camila Souza",
    contactPhone: "11977665544",
    interest: "SUV automático até R$ 80 mil",
    hasTradeIn: "Não",
    downPaymentHint: "R$ 20.000",
    source: "simulacao_home",
    status: "em_atendimento",
    notes: "Retorno agendado para sábado às 10h.",
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-lead-3",
    firstName: "Marcelo Ferreira",
    contactPhone: "11966554433",
    interest: "Fiat Strada Freedom (2022/2022)",
    hasTradeIn: "Sim",
    downPaymentHint: "R$ 25.000",
    vehicleLabel: "Fiat Strada Freedom (2022/2022)",
    source: "balcao_vendedor",
    status: "proposta_enviada",
    notes: "Proposta em 48x enviada pelo WhatsApp.",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
  },
];

async function saveSecureItem(key: string, value: string | null) {
  if (Platform.OS === "web") {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      // Ignore storage errors
    }
    return;
  }
  if (value === null) {
    await SecureStore.deleteItemAsync(key).catch(() => {});
  } else {
    await SecureStore.setItemAsync(key, value).catch(() => {});
  }
}

async function readSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key).catch(() => null);
}

interface BiaziniContextValue {
  apiBaseUrl: string;
  setApiBaseUrl: (url: string) => Promise<void>;
  vehicles: Vehicle[];
  leads: LeadItem[];
  loadingVehicles: boolean;
  isOfflineFallback: boolean;
  session: SessionInfo | null;
  compareIds: string[];
  favoriteIds: string[];
  pendingCatalogPreset: Partial<CatalogFilters> | null;
  setPendingCatalogPreset: (preset: Partial<CatalogFilters> | null) => void;
  toggleCompare: (id: string) => { added: boolean; limitReached: boolean };
  clearCompare: () => void;
  toggleFavorite: (id: string) => boolean;
  isFavorite: (id: string) => boolean;
  refreshData: () => Promise<void>;
  login: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; demoMode?: boolean }>;
  enterDemoRole: (role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  updateVehicleStatus: (id: string, status: VehicleStatus) => Promise<boolean>;
  createVehicle: (payload: Partial<Vehicle>) => Promise<{ ok: boolean; error?: string }>;
  createLead: (payload: {
    firstName: string;
    contactPhone?: string;
    interest: string;
    hasTradeIn: "Não" | "Sim";
    downPaymentHint?: string;
    vehicleId?: string;
    vehicleLabel?: string;
    source: LeadItem["source"];
  }) => Promise<void>;
  updateLeadStatus: (id: string, status: LeadStatus) => Promise<void>;
}

const BiaziniContext = createContext<BiaziniContextValue | null>(null);

export function BiaziniProvider({ children }: { children: React.ReactNode }) {
  const [apiBaseUrl, setApiBaseUrlState] = useState(DEFAULT_API_URL);
  const [vehicles, setVehicles] = useState<Vehicle[]>(SEED_VEHICLES);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [isOfflineFallback, setIsOfflineFallback] = useState(false);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [pendingCatalogPreset, setPendingCatalogPreset] =
    useState<Partial<CatalogFilters> | null>(null);

  useEffect(() => {
    (async () => {
      const storedUrl = await readSecureItem(API_URL_STORAGE_KEY);
      if (storedUrl) setApiBaseUrlState(storedUrl);

      const storedFavorites = await readSecureItem(FAVORITES_STORAGE_KEY);
      if (storedFavorites) {
        try {
          const parsed = JSON.parse(storedFavorites);
          if (Array.isArray(parsed)) {
            setFavoriteIds(parsed.filter((item): item is string => typeof item === "string"));
          }
        } catch {
          // Ignore malformed storage
        }
      }

      const storedSessionRaw = await readSecureItem(SESSION_STORAGE_KEY);
      if (storedSessionRaw) {
        try {
          const parsed = JSON.parse(storedSessionRaw) as SessionInfo;
          if (parsed.exp > Date.now()) {
            setSession(parsed);
          } else {
            await saveSecureItem(SESSION_STORAGE_KEY, null);
          }
        } catch {
          await saveSecureItem(SESSION_STORAGE_KEY, null);
        }
      }
    })();
  }, []);

  const refreshData = useCallback(async () => {
    setLoadingVehicles(true);
    const includeSold = session?.role === "admin";
    const result = await apiFetchVehicles(apiBaseUrl, includeSold);
    setVehicles(result.vehicles);
    setIsOfflineFallback(result.offline);

    if (session) {
      const leadsRes = await apiFetchLeads(apiBaseUrl);
      if (!leadsRes.offline) {
        setLeads(leadsRes.leads);
      } else {
        setLeads((prev) => (prev.length > 0 ? prev : DEMO_LEADS));
      }
    }
    setLoadingVehicles(false);
  }, [apiBaseUrl, session]);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const setApiBaseUrl = useCallback(async (url: string) => {
    const clean = url.trim().replace(/\/$/, "") || DEFAULT_API_URL;
    setApiBaseUrlState(clean);
    await saveSecureItem(API_URL_STORAGE_KEY, clean);
  }, []);

  const toggleCompare = useCallback((id: string) => {
    let added = false;
    let limitReached = false;
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        limitReached = true;
        return prev;
      }
      added = true;
      return [...prev, id];
    });
    return { added, limitReached };
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    let added = false;
    setFavoriteIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      added = !exists;
      void saveSecureItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    return added;
  }, []);

  const isFavorite = useCallback(
    (id: string) => favoriteIds.includes(id),
    [favoriteIds]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiLogin(apiBaseUrl, email.trim(), password);
      if (res.ok && res.session) {
        setSession(res.session);
        if (res.offline) {
          setIsOfflineFallback(true);
          setLeads((prev) => (prev.length > 0 ? prev : DEMO_LEADS));
        }
        await saveSecureItem(SESSION_STORAGE_KEY, JSON.stringify(res.session));
        return { ok: true, demoMode: res.offline };
      }
      return {
        ok: false,
        error: res.error,
        demoMode: res.offline,
      };
    },
    [apiBaseUrl]
  );

  const enterDemoRole = useCallback(
    async (role: UserRole) => {
      const account = DEMO_ACCOUNTS[role];
      const res = await login(account.email, account.password);
      if (!res.ok) {
        // Even if the online server rejects the demo password, keep local demo UX usable.
        const demoSession: SessionInfo = {
          email: account.email,
          name: account.name,
          role: account.role,
          exp: Date.now() + 8 * 60 * 60 * 1000,
        };
        setSession(demoSession);
        setIsOfflineFallback(true);
        setLeads((prev) => (prev.length > 0 ? prev : DEMO_LEADS));
        await saveSecureItem(SESSION_STORAGE_KEY, JSON.stringify(demoSession));
      }
    },
    [login]
  );

  const logout = useCallback(async () => {
    await apiLogout(apiBaseUrl);
    setSession(null);
    setLeads([]);
    await saveSecureItem(SESSION_STORAGE_KEY, null);
  }, [apiBaseUrl]);

  const updateVehicleStatus = useCallback(
    async (id: string, status: VehicleStatus) => {
      const res = await apiUpdateVehicleStatus(apiBaseUrl, id, status);
      if (res.ok && res.vehicle) {
        setVehicles((prev) => prev.map((v) => (v.id === id ? res.vehicle! : v)));
        return true;
      }
      if (res.offline) {
        setVehicles((prev) =>
          prev.map((v) =>
            v.id === id ? { ...v, status, updatedAt: new Date().toISOString() } : v
          )
        );
        return true;
      }
      return false;
    },
    [apiBaseUrl]
  );

  const createVehicle = useCallback(
    async (payload: Partial<Vehicle>) => {
      const res = await apiCreateVehicle(apiBaseUrl, payload);
      if (res.ok && res.vehicle) {
        setVehicles((prev) => [res.vehicle!, ...prev]);
        return { ok: true };
      }
      if (res.offline) {
        const now = new Date().toISOString();
        const slugBase = `${payload.brand ?? "veiculo"}-${payload.model ?? "seminovo"}-${Date.now()}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-");
        const localVehicle: Vehicle = {
          id: `local-${Date.now()}`,
          slug: slugBase,
          brand: payload.brand ?? "Fiat",
          model: payload.model ?? "Seminovo",
          version: payload.version ?? "",
          year: payload.year ?? "2022/2022",
          km: payload.km ?? 0,
          price: payload.price ?? 0,
          transmission: payload.transmission ?? "Manual",
          fuel: payload.fuel ?? "Flex",
          color: payload.color ?? "Prata",
          category: payload.category ?? "Hatch",
          status: "disponivel",
          highlight: payload.highlight,
          description: payload.description ?? "Seminovo selecionado Biazini Veículos.",
          features: payload.features ?? [],
          images: payload.images ?? [],
          createdAt: now,
          updatedAt: now,
        };
        setVehicles((prev) => [localVehicle, ...prev]);
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    [apiBaseUrl]
  );

  const createLead = useCallback(
    async (payload: {
      firstName: string;
      contactPhone?: string;
      interest: string;
      hasTradeIn: "Não" | "Sim";
      downPaymentHint?: string;
      vehicleId?: string;
      vehicleLabel?: string;
      source: LeadItem["source"];
    }) => {
      const res = await apiCreateLead(apiBaseUrl, payload);
      if (res.ok && res.lead) {
        setLeads((prev) => [res.lead!, ...prev]);
        return;
      }
      const now = new Date().toISOString();
      const localLead: LeadItem = {
        id: `local-lead-${Date.now()}`,
        ...payload,
        status: "novo",
        createdAt: now,
        updatedAt: now,
      };
      setLeads((prev) => [localLead, ...prev]);
    },
    [apiBaseUrl]
  );

  const updateLeadStatus = useCallback(
    async (id: string, status: LeadStatus) => {
      const res = await apiUpdateLead(apiBaseUrl, id, { status });
      if (res.ok && res.lead) {
        setLeads((prev) => prev.map((l) => (l.id === id ? res.lead! : l)));
      } else {
        setLeads((prev) =>
          prev.map((l) =>
            l.id === id ? { ...l, status, updatedAt: new Date().toISOString() } : l
          )
        );
      }
    },
    [apiBaseUrl]
  );

  const contextValue = useMemo<BiaziniContextValue>(
    () => ({
      apiBaseUrl,
      setApiBaseUrl,
      vehicles,
      leads,
      loadingVehicles,
      isOfflineFallback,
      session,
      compareIds,
      favoriteIds,
      pendingCatalogPreset,
      setPendingCatalogPreset,
      toggleCompare,
      clearCompare,
      toggleFavorite,
      isFavorite,
      refreshData,
      login,
      enterDemoRole,
      logout,
      updateVehicleStatus,
      createVehicle,
      createLead,
      updateLeadStatus,
    }),
    [
      apiBaseUrl,
      setApiBaseUrl,
      vehicles,
      leads,
      loadingVehicles,
      isOfflineFallback,
      session,
      compareIds,
      favoriteIds,
      pendingCatalogPreset,
      setPendingCatalogPreset,
      toggleCompare,
      clearCompare,
      toggleFavorite,
      isFavorite,
      refreshData,
      login,
      enterDemoRole,
      logout,
      updateVehicleStatus,
      createVehicle,
      createLead,
      updateLeadStatus,
    ]
  );

  return (
    <BiaziniContext.Provider value={contextValue}>
      {children}
    </BiaziniContext.Provider>
  );
}

export function useBiazini() {
  const ctx = useContext(BiaziniContext);
  if (!ctx) {
    throw new Error("useBiazini deve ser usado dentro de BiaziniProvider.");
  }
  return ctx;
}
