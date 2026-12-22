import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { AuditAction, AuditLogEntry, UserRole } from "@/lib/types";

const MAX_AUDIT_ENTRIES = 200;

let memoryAudit: AuditLogEntry[] | null = null;

function getAuditFilePath(): string {
  return path.join(
    process.env.BIAZINI_DATA_DIR || path.join(process.cwd(), "data"),
    "audit.json"
  );
}

function readAuditLogs(): AuditLogEntry[] {
  const filePath = getAuditFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw) as AuditLogEntry[];
      memoryAudit = parsed;
      return parsed;
    }
    memoryAudit = [];
    return [];
  } catch {
    return memoryAudit ?? [];
  }
}

function writeAuditLogs(entries: AuditLogEntry[]): void {
  const trimmed = entries.slice(0, MAX_AUDIT_ENTRIES);
  memoryAudit = trimmed;
  const filePath = getAuditFilePath();
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(trimmed, null, 2), {
      encoding: "utf-8",
      mode: 0o600,
    });
  } catch {
    // Keep memory store active in read-only environments
  }
}

export function resetAuditStoreForTests(): void {
  memoryAudit = null;
}

/**
 * Records an operational change to vehicles or leads for accountability in /admin.
 */
export function recordAuditLog(params: {
  action: AuditAction;
  actorEmail: string;
  actorName: string;
  actorRole: UserRole;
  entityType: "vehicle" | "lead";
  entityId: string;
  entityLabel: string;
  summary: string;
}): AuditLogEntry {
  const existing = readAuditLogs();
  const entry: AuditLogEntry = {
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    action: params.action,
    actorEmail: params.actorEmail,
    actorName: params.actorName,
    actorRole: params.actorRole,
    entityType: params.entityType,
    entityId: params.entityId,
    entityLabel: params.entityLabel,
    summary: params.summary,
    createdAt: new Date().toISOString(),
  };
  writeAuditLogs([entry, ...existing]);
  return entry;
}

export function listAuditLogs(limit = 50): AuditLogEntry[] {
  return readAuditLogs().slice(0, Math.max(1, limit));
}
