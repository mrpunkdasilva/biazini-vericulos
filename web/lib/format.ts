/**
 * Formats an integer BRL value as currency (e.g. R$ 53.900).
 */
export function formatPriceBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Formats mileage in kilometers (e.g. 48.000 km).
 */
export function formatKm(km: number): string {
  return `${new Intl.NumberFormat("pt-BR").format(km)} km`;
}

/**
 * Generates a URL-safe slug for a vehicle.
 */
export function slugifyVehicle(brand: string, model: string, year: string, suffix?: string): string {
  const base = `${brand}-${model}-${year}${suffix ? `-${suffix}` : ""}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base;
}
