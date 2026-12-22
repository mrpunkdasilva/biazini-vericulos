import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { LeadItem, LeadSource, LeadStatus } from "@/lib/types";

let memoryLeads: LeadItem[] | null = null;

function getLeadsFilePath(): string {
  return path.join(
    process.env.BIAZINI_DATA_DIR || path.join(process.cwd(), "data"),
    "leads.json"
  );
}

function readLeads(): LeadItem[] {
  const filePath = getLeadsFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw) as LeadItem[];
      memoryLeads = parsed;
      return parsed;
    }
    memoryLeads = [];
    return [];
  } catch {
    return memoryLeads ?? [];
  }
}

function writeLeads(leads: LeadItem[]): void {
  memoryLeads = leads;
  const filePath = getLeadsFilePath();
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(leads, null, 2), {
      encoding: "utf-8",
      mode: 0o600,
    });
  } catch {
    // Keep memory store active in read-only environments
  }
}

export function resetLeadsStoreForTests(): void {
  memoryLeads = null;
}

export function listLeads(): LeadItem[] {
  return [...readLeads()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getLeadById(id: string): LeadItem | undefined {
  return readLeads().find((lead) => lead.id === id);
}

export function createLead(input: {
  firstName: string;
  contactPhone?: string;
  interest: string;
  vehicleId?: string;
  vehicleLabel?: string;
  hasTradeIn: "Sim" | "Não";
  downPaymentHint?: string;
  source: LeadSource;
  assignedSellerEmail?: string;
  assignedSellerName?: string;
}): LeadItem {
  const leads = readLeads();
  const now = new Date().toISOString();
  const created: LeadItem = {
    id: `lead-${crypto.randomUUID().slice(0, 8)}`,
    firstName: input.firstName.trim(),
    contactPhone: input.contactPhone?.trim() || undefined,
    interest: input.interest.trim(),
    vehicleId: input.vehicleId?.trim() || undefined,
    vehicleLabel: input.vehicleLabel?.trim() || undefined,
    hasTradeIn: input.hasTradeIn,
    downPaymentHint: input.downPaymentHint?.trim() || undefined,
    source: input.source,
    status: input.assignedSellerEmail ? "em_atendimento" : "novo",
    assignedSellerEmail: input.assignedSellerEmail,
    assignedSellerName: input.assignedSellerName,
    createdAt: now,
    updatedAt: now,
  };

  writeLeads([created, ...leads]);
  return created;
}

export function updateLead(
  id: string,
  patch: {
    status?: LeadStatus;
    assignedSellerEmail?: string | null;
    assignedSellerName?: string | null;
    sellerNotes?: string;
  }
): LeadItem | null {
  const leads = readLeads();
  const idx = leads.findIndex((lead) => lead.id === id);
  if (idx === -1) return null;

  const current = leads[idx];
  const updated: LeadItem = {
    ...current,
    status: patch.status ?? current.status,
    assignedSellerEmail:
      patch.assignedSellerEmail === null
        ? undefined
        : patch.assignedSellerEmail ?? current.assignedSellerEmail,
    assignedSellerName:
      patch.assignedSellerName === null
        ? undefined
        : patch.assignedSellerName ?? current.assignedSellerName,
    sellerNotes:
      patch.sellerNotes !== undefined
        ? patch.sellerNotes.trim() || undefined
        : current.sellerNotes,
    updatedAt: new Date().toISOString(),
  };

  const next = [...leads];
  next[idx] = updated;
  writeLeads(next);
  return updated;
}
