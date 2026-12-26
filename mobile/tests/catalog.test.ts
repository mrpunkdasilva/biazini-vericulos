import { describe, expect, it } from "vitest";
import {
  countActiveAdvancedFilters,
  DEFAULT_CATALOG_FILTERS,
  extractModelYear,
  filterAndSortVehicles,
  getBestComparisonStats,
} from "../src/lib/catalog";
import type { Vehicle } from "../src/lib/types";

const SAMPLE_VEHICLES: Vehicle[] = [
  {
    id: "v1",
    slug: "hb20-2021",
    brand: "Hyundai",
    model: "HB20",
    version: "1.0 Comfort",
    year: "2020/2021",
    km: 48500,
    price: 53900,
    transmission: "Manual",
    fuel: "Flex",
    color: "Prata",
    category: "Hatch",
    status: "disponivel",
    description: "",
    features: [],
    images: [],
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "v2",
    slug: "cronos-2022",
    brand: "Fiat",
    model: "Cronos",
    version: "1.3 Drive AT",
    year: "2021/2022",
    km: 32000,
    price: 72900,
    transmission: "Automático",
    fuel: "Flex",
    color: "Cinza",
    category: "Sedan",
    status: "disponivel",
    description: "",
    features: [],
    images: [],
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "v3",
    slug: "duster-sold",
    brand: "Renault",
    model: "Duster",
    version: "1.6 Iconic",
    year: "2022/2022",
    km: 25000,
    price: 78900,
    transmission: "Automático",
    fuel: "Flex",
    color: "Preto",
    category: "SUV",
    status: "vendido",
    description: "",
    features: [],
    images: [],
    createdAt: "",
    updatedAt: "",
  },
];

describe("mobile catalog filtering, sorting, and comparison helpers", () => {
  it("hides sold vehicles and filters by favorites, transmission, and query", () => {
    const allActive = filterAndSortVehicles(SAMPLE_VEHICLES, DEFAULT_CATALOG_FILTERS, []);
    expect(allActive.map((v) => v.id)).toEqual(["v1", "v2"]);

    const favOnly = filterAndSortVehicles(
      SAMPLE_VEHICLES,
      { ...DEFAULT_CATALOG_FILTERS, onlyFavorites: true },
      ["v2"]
    );
    expect(favOnly.map((v) => v.id)).toEqual(["v2"]);

    const autoOnly = filterAndSortVehicles(
      SAMPLE_VEHICLES,
      { ...DEFAULT_CATALOG_FILTERS, transmission: "Automático" },
      []
    );
    expect(autoOnly.map((v) => v.id)).toEqual(["v2"]);

    const searched = filterAndSortVehicles(
      SAMPLE_VEHICLES,
      { ...DEFAULT_CATALOG_FILTERS, search: "hyundai" },
      []
    );
    expect(searched.map((v) => v.id)).toEqual(["v1"]);
  });

  it("sorts by lowest price, lowest km, and newest model year", () => {
    expect(extractModelYear("2021/2022")).toBe(2022);

    const byPriceDesc = filterAndSortVehicles(
      SAMPLE_VEHICLES,
      { ...DEFAULT_CATALOG_FILTERS, sortBy: "price-desc" },
      []
    );
    expect(byPriceDesc.map((v) => v.id)).toEqual(["v2", "v1"]);

    const byKmAsc = filterAndSortVehicles(
      SAMPLE_VEHICLES,
      { ...DEFAULT_CATALOG_FILTERS, sortBy: "km-asc" },
      []
    );
    expect(byKmAsc.map((v) => v.id)).toEqual(["v2", "v1"]);

    const byYearDesc = filterAndSortVehicles(
      SAMPLE_VEHICLES,
      { ...DEFAULT_CATALOG_FILTERS, sortBy: "year-desc" },
      []
    );
    expect(byYearDesc.map((v) => v.id)).toEqual(["v2", "v1"]);
  });

  it("counts active advanced filters and computes best comparison stats", () => {
    expect(countActiveAdvancedFilters(DEFAULT_CATALOG_FILTERS)).toBe(0);
    expect(
      countActiveAdvancedFilters({
        ...DEFAULT_CATALOG_FILTERS,
        brand: "Fiat",
        priceRange: "55k-to-80k",
        sortBy: "price-asc",
      })
    ).toBe(3);

    expect(getBestComparisonStats([SAMPLE_VEHICLES[0]])).toEqual({
      lowestPrice: null,
      lowestKm: null,
      newestYear: null,
    });

    expect(getBestComparisonStats([SAMPLE_VEHICLES[0], SAMPLE_VEHICLES[1]])).toEqual({
      lowestPrice: 53900,
      lowestKm: 32000,
      newestYear: 2022,
    });
  });
});
