import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  createVehicle,
  deleteVehicle,
  getVehicleBySlug,
  listVehicles,
  resetMemoryStoreForTests,
  updateVehicle,
} from "@/lib/inventory";

const ORIGINAL_ENV = { ...process.env };
let tempDataDir = "";

describe("inventory store", () => {
  beforeEach(() => {
    tempDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "biazini-inv-test-"));
    process.env.BIAZINI_DATA_DIR = tempDataDir;
    resetMemoryStoreForTests();
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
    resetMemoryStoreForTests();
    if (tempDataDir) {
      fs.rmSync(tempDataDir, { recursive: true, force: true });
    }
  });

  it("creates a vehicle, marks it as sold, and hides it from public listing", () => {
    const created = createVehicle({
      brand: "Volkswagen",
      model: "Polo",
      version: "1.0 TSI",
      year: "2023/2023",
      km: 22000,
      transmission: "Automático",
      fuel: "Flex",
      color: "Branco",
      price: 82900,
      category: "Hatch",
    });

    expect(created.status).toBe("disponivel");
    expect(getVehicleBySlug(created.slug)?.id).toBe(created.id);

    const updated = updateVehicle(created.id, { status: "vendido" });
    expect(updated?.status).toBe("vendido");

    const publicList = listVehicles({ includeSold: false });
    expect(publicList.some((v) => v.id === created.id)).toBe(false);

    const adminList = listVehicles({ includeSold: true });
    expect(adminList.some((v) => v.id === created.id)).toBe(true);

    expect(deleteVehicle(created.id)).toBe(true);
  });
});
