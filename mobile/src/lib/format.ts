export function formatPriceBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatKm(value: number): string {
  return `${new Intl.NumberFormat("pt-BR").format(value)} km`;
}

export function parseDigits(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

export function formatCurrencyInput(value: number): string {
  if (value <= 0) return "";
  return `R$ ${new Intl.NumberFormat("pt-BR").format(Math.round(value))}`;
}

export function formatNumberInput(value: number): string {
  if (value <= 0) return "";
  return new Intl.NumberFormat("pt-BR").format(Math.round(value));
}

