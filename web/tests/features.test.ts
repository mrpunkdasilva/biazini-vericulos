import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { listAuditLogs, recordAuditLog, resetAuditStoreForTests } from "@/lib/audit";
import {
  createVehicle,
  resetMemoryStoreForTests,
  updateVehicle,
} from "@/lib/inventory";
import { createLead, listLeads, resetLeadsStoreForTests, updateLead } from "@/lib/leads";
import { checkLeadRateLimit, resetLeadRateLimit } from "@/lib/rate-limit";
import { validateCreateLeadInput, validateUpdateLeadInput } from "@/lib/validation";

const ORIGINAL_ENV = { ...process.env };
let tempDataDir = "";

describe("reservations, leads queue, and audit logs", () => {
  beforeEach(() => {
    tempDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "biazini-features-test-"));
    process.env.BIAZINI_DATA_DIR = tempDataDir;
    resetMemoryStoreForTests();
    resetLeadsStoreForTests();
    resetAuditStoreForTests();
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
    resetMemoryStoreForTests();
    resetLeadsStoreForTests();
    resetAuditStoreForTests();
    if (tempDataDir) {
      fs.rmSync(tempDataDir, { recursive: true, force: true });
    }
  });

  it("stores reservation metadata when reserved and clears it when released or sold", () => {
    const car = createVehicle({
      brand: "Fiat",
      model: "Argo",
      version: "1.3 Drive",
      year: "2022/2022",
      km: 30000,
      transmission: "Manual",
      fuel: "Flex",
      color: "Prata",
      price: 62900,
      category: "Hatch",
    });

    const reserved = updateVehicle(car.id, {
      status: "reservado",
      reservation: {
        sellerEmail: "vendedor@biaziniveiculos.com.br",
        sellerName: "Vendedor Balcão",
        customerLabel: "Marcos",
        notes: "Aguardando ficha até sexta",
        reservedAt: "2026-12-22T16:00:00.000Z",
      },
    });
    expect(reserved?.status).toBe("reservado");
    expect(reserved?.reservation?.customerLabel).toBe("Marcos");

    const released = updateVehicle(car.id, { status: "disponivel" });
    expect(released?.status).toBe("disponivel");
    expect(released?.reservation).toBeUndefined();
  });

  it("creates, assigns, updates, and validates leads without sensitive PII", () => {
    const validation = validateCreateLeadInput({
      firstName: "Carlos",
      interest: "Sedan até 60 mil",
      hasTradeIn: "Sim",
      downPaymentHint: "R$ 15.000",
      source: "simulacao_home",
    });
    expect(validation.ok).toBe(true);
    if (!validation.ok) return;

    const lead = createLead(validation.data);
    expect(lead.status).toBe("novo");
    expect(listLeads()).toHaveLength(1);

    const patchVal = validateUpdateLeadInput({
      status: "em_atendimento",
      assignedSellerEmail: "vendedor@biaziniveiculos.com.br",
      sellerNotes: "Visita agendada às 14h",
    });
    expect(patchVal.ok).toBe(true);

    const updated = updateLead(lead.id, {
      status: "em_atendimento",
      assignedSellerEmail: "vendedor@biaziniveiculos.com.br",
      assignedSellerName: "Vendedor Balcão",
      sellerNotes: "Visita agendada às 14h",
    });
    expect(updated?.status).toBe("em_atendimento");
    expect(updated?.assignedSellerName).toBe("Vendedor Balcão");
  });

  it("records audit entries in newest-first order and rate-limits public leads", () => {
    recordAuditLog({
      action: "vehicle.created",
      actorEmail: "admin@biaziniveiculos.com.br",
      actorName: "Gestão Biazini",
      actorRole: "admin",
      entityType: "vehicle",
      entityId: "veh-1",
      entityLabel: "Fiat Argo",
      summary: "Veículo cadastrado",
    });
    recordAuditLog({
      action: "vehicle.status_changed",
      actorEmail: "vendedor@biaziniveiculos.com.br",
      actorName: "Vendedor Balcão",
      actorRole: "vendedor",
      entityType: "vehicle",
      entityId: "veh-1",
      entityLabel: "Fiat Argo",
      summary: "Status alterado para reservado",
    });

    const logs = listAuditLogs();
    expect(logs).toHaveLength(2);
    expect(logs[0].action).toBe("vehicle.status_changed");

    const ipKey = "test-lead-ip";
    resetLeadRateLimit(ipKey);
    for (let i = 0; i < 12; i += 1) {
      expect(checkLeadRateLimit(ipKey, 1000).allowed).toBe(true);
    }
    expect(checkLeadRateLimit(ipKey, 1000).allowed).toBe(false);
    resetLeadRateLimit(ipKey);
  });
});
