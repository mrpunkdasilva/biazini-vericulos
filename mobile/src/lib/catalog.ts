import type {
  Vehicle,
  VehicleCategory,
  VehicleFuel,
  VehicleTransmission,
} from "./types";

export type PriceRangeKey = "all" | "up-to-55k" | "55k-to-80k" | "above-80k";
export type SortOption = "featured" | "price-asc" | "price-desc" | "km-asc" | "year-desc";

export interface CatalogFilters {
  search: string;
  category: "Todas" | VehicleCategory;
  brand: string;
  priceRange: PriceRangeKey;
  transmission: "Todos" | VehicleTransmission;
  fuel: "Todos" | VehicleFuel;
  onlyFavorites: boolean;
  sortBy: SortOption;
}

export const DEFAULT_CATALOG_FILTERS: CatalogFilters = {
  search: "",
  category: "Todas",
  brand: "Todas",
  priceRange: "all",
  transmission: "Todos",
  fuel: "Todos",
  onlyFavorites: false,
  sortBy: "featured",
};

export function extractModelYear(yearLabel: string): number {
  const parts = yearLabel.split("/");
  const candidate = parts[parts.length - 1] ?? yearLabel;
  const numeric = Number(candidate.replace(/\D/g, ""));
  return Number.isFinite(numeric) ? numeric : 0;
}

export function matchesPriceRange(price: number, range: PriceRangeKey): boolean {
  if (range === "up-to-55k") return price <= 55000;
  if (range === "55k-to-80k") return price >= 55000 && price <= 80000;
  if (range === "above-80k") return price > 80000;
  return true;
}

export function countActiveAdvancedFilters(filters: CatalogFilters): number {
  let count = 0;
  if (filters.category !== "Todas") count += 1;
  if (filters.brand !== "Todas") count += 1;
  if (filters.priceRange !== "all") count += 1;
  if (filters.transmission !== "Todos") count += 1;
  if (filters.fuel !== "Todos") count += 1;
  if (filters.onlyFavorites) count += 1;
  if (filters.sortBy !== "featured") count += 1;
  return count;
}

export function filterAndSortVehicles(
  vehicles: Vehicle[],
  filters: CatalogFilters,
  favoriteIds: string[]
): Vehicle[] {
  const query = filters.search.trim().toLowerCase();

  const matched = vehicles.filter((v) => {
    if (v.status === "vendido") return false;
    if (filters.onlyFavorites && !favoriteIds.includes(v.id)) return false;
    if (filters.category !== "Todas" && v.category !== filters.category) return false;
    if (filters.brand !== "Todas" && v.brand !== filters.brand) return false;
    if (!matchesPriceRange(v.price, filters.priceRange)) return false;
    if (filters.transmission !== "Todos" && v.transmission !== filters.transmission)
      return false;
    if (filters.fuel !== "Todos" && v.fuel !== filters.fuel) return false;

    if (!query) return true;
    const haystack = `${v.brand} ${v.model} ${v.version} ${v.year} ${v.category} ${v.color} ${v.features.join(" ")}`.toLowerCase();
    return haystack.includes(query);
  });

  if (filters.sortBy === "price-asc") {
    return [...matched].sort((a, b) => a.price - b.price);
  }
  if (filters.sortBy === "price-desc") {
    return [...matched].sort((a, b) => b.price - a.price);
  }
  if (filters.sortBy === "km-asc") {
    return [...matched].sort((a, b) => a.km - b.km);
  }
  if (filters.sortBy === "year-desc") {
    return [...matched].sort(
      (a, b) => extractModelYear(b.year) - extractModelYear(a.year)
    );
  }
  return matched;
}

export function getBestComparisonStats(vehicles: Vehicle[]): {
  lowestPrice: number | null;
  lowestKm: number | null;
  newestYear: number | null;
} {
  if (vehicles.length < 2) {
    return { lowestPrice: null, lowestKm: null, newestYear: null };
  }
  return {
    lowestPrice: Math.min(...vehicles.map((v) => v.price)),
    lowestKm: Math.min(...vehicles.map((v) => v.km)),
    newestYear: Math.max(...vehicles.map((v) => extractModelYear(v.year))),
  };
}
