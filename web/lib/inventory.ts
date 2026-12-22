import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { SEED_VEHICLES } from "@/data/seed-vehicles";
import { slugifyVehicle } from "@/lib/format";
import type { CreateVehicleInput, UpdateVehicleInput, Vehicle } from "@/lib/types";

function getInventoryFilePath(): string {
  return path.join(
    process.env.BIAZINI_DATA_DIR || path.join(process.cwd(), "data"),
    "inventory.json"
  );
}

let memoryStore: Vehicle[] | null = null;

function readInventory(): Vehicle[] {
  const dataFilePath = getInventoryFilePath();
  try {
    if (fs.existsSync(dataFilePath)) {
      const raw = fs.readFileSync(dataFilePath, "utf-8");
      const parsed = JSON.parse(raw) as Vehicle[];
      memoryStore = parsed;
      return parsed;
    }
  } catch {
    if (memoryStore) {
      return memoryStore;
    }
  }

  const seeded = structuredClone(SEED_VEHICLES);
  writeInventory(seeded);
  return seeded;
}

function writeInventory(vehicles: Vehicle[]): void {
  memoryStore = vehicles;
  const dataFilePath = getInventoryFilePath();
  try {
    fs.mkdirSync(path.dirname(dataFilePath), { recursive: true });
    fs.writeFileSync(dataFilePath, JSON.stringify(vehicles, null, 2), "utf-8");
  } catch {
    // Keep memoryStore active if filesystem is read-only (e.g. serverless)
  }
}

export function resetMemoryStoreForTests(): void {
  memoryStore = null;
}

export function listVehicles(options?: { includeSold?: boolean }): Vehicle[] {
  const all = readInventory();
  if (options?.includeSold) {
    return [...all].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  return all
    .filter((vehicle) => vehicle.status !== "vendido")
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getVehicleBySlug(slug: string): Vehicle | undefined {
  return readInventory().find((vehicle) => vehicle.slug === slug);
}

export function getVehicleById(id: string): Vehicle | undefined {
  return readInventory().find((vehicle) => vehicle.id === id);
}

export function createVehicle(input: CreateVehicleInput): Vehicle {
  const all = readInventory();
  const now = new Date().toISOString();
  const id = `veh-${crypto.randomUUID().slice(0, 8)}`;

  let slug = slugifyVehicle(input.brand, input.model, input.year);
  if (all.some((item) => item.slug === slug)) {
    slug = slugifyVehicle(input.brand, input.model, input.year, id.slice(-4));
  }

  const created: Vehicle = {
    id,
    slug,
    brand: input.brand.trim(),
    model: input.model.trim(),
    version: input.version.trim(),
    year: input.year.trim(),
    km: Number(input.km),
    transmission: input.transmission,
    fuel: input.fuel,
    color: input.color.trim(),
    price: Number(input.price),
    category: input.category,
    status: "disponivel",
    highlight: input.highlight?.trim() || undefined,
    description: input.description?.trim() || undefined,
    features: (input.features ?? []).map((item) => item.trim()).filter(Boolean),
    images: (input.images ?? []).map((item) => item.trim()).filter(Boolean),
    createdAt: now,
    updatedAt: now,
  };

  writeInventory([created, ...all]);
  return created;
}

export function updateVehicle(id: string, patch: UpdateVehicleInput): Vehicle | null {
  const all = readInventory();
  const index = all.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const current = all[index];
  const nextStatus = patch.status ?? current.status;
  const nextReservation =
    nextStatus === "reservado"
      ? patch.reservation ?? current.reservation
      : undefined;

  const updated: Vehicle = {
    ...current,
    brand: patch.brand !== undefined ? patch.brand.trim() : current.brand,
    model: patch.model !== undefined ? patch.model.trim() : current.model,
    version: patch.version !== undefined ? patch.version.trim() : current.version,
    year: patch.year !== undefined ? patch.year.trim() : current.year,
    color: patch.color !== undefined ? patch.color.trim() : current.color,
    km: patch.km !== undefined ? Number(patch.km) : current.km,
    price: patch.price !== undefined ? Number(patch.price) : current.price,
    category: patch.category ?? current.category,
    transmission: patch.transmission ?? current.transmission,
    fuel: patch.fuel ?? current.fuel,
    status: nextStatus,
    reservation: nextReservation,
    highlight: patch.highlight !== undefined ? patch.highlight : current.highlight,
    description: patch.description !== undefined ? patch.description : current.description,
    features: patch.features !== undefined ? patch.features : current.features,
    images: patch.images !== undefined ? patch.images : current.images,
    updatedAt: new Date().toISOString(),
  };

  const next = [...all];
  next[index] = updated;
  writeInventory(next);
  return updated;
}

export function deleteVehicle(id: string): boolean {
  const all = readInventory();
  const filtered = all.filter((item) => item.id !== id);
  if (filtered.length === all.length) return false;
  writeInventory(filtered);
  return true;
}
