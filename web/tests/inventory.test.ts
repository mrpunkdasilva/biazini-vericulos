import fs from "node:fs";
import path from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  createVehicle,
  deleteVehicle,
  getVehicleBySlug,
  listVehicles,
  resetMemoryStoreForTests,
  updateVehicle,
} from "@/lib/inventory";

const INVENTORY_FILE = path.join(process.cwd(), "data", "inventory.json");
let ORIGINAL_INVENTORY_BACKUP: string | null = null;

describe("inventory store", () => {
  beforeAll(() => {
    ORIGINAL_INVENTORY_BACKUP = fs.existsSync(INVENTORY_FILE)
      ? fs.readFileSync(INVENTORY_FILE, "utf-8")
      : null;
  });

  afterAll(() => {
    if (ORIGINAL_INVENTORY_BACKUP !== null) {
      fs.writeFileSync(INVENTORY_FILE, ORIGINAL_INVENTORY_BACKUP, "utf-8");
    } else if (fs.existsSync(INVENTORY_FILE)) {
      fs.unlinkSync(INVENTORY_FILE);
    }
    resetMemoryStoreForTests();
  });
  beforeEach(() => {
    resetMemoryStoreForTests();
    if (fs.existsSync(INVENTORY_FILE)) {
      fs.unlinkSync(INVENTORY_FILE);
    }
  });

  afterEach(() => {
    resetMemoryStoreForTests();
    if (fs.existsSync(INVENTORY_FILE)) {
      fs.unlinkSync(INVENTORY_FILE);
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
