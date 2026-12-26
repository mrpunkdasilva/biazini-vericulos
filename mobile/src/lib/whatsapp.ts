import { formatPriceBRL } from "./format";

export const BIAZINI_WHATSAPP_E164 = "5511941895523";

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BIAZINI_WHATSAPP_E164}?text=${encodeURIComponent(message)}`;
}

export function buildSimulationMessage(params: {
  name: string;
  interest: string;
  hasTradeIn: string;
  downPayment: string;
}): string {
  return [
    "Olá, Biazini Veículos! Vim pelo app e gostaria de simular uma opção.",
    `Nome: ${params.name.trim()}`,
    `Categoria / Faixa: ${params.interest.trim()}`,
    `Carro na troca: ${params.hasTradeIn}`,
    `Entrada aproximada: ${params.downPayment.trim() || "A definir"}`,
  ].join("\n");
}

export function buildFinancingMessage(params: {
  name: string;
  brand: string;
  model: string;
  year: string;
  price: number;
  downPayment: number;
  financedAmount: number;
  months: number;
  estimatedInstallment: number;
  hasTradeIn: string;
  tradeInDetails?: string;
}): string {
  const lines = [
    `Olá, Biazini Veículos! Simulei no app o financiamento do ${params.brand} ${params.model} (${params.year}).`,
    `Valor do veículo: ${formatPriceBRL(params.price)}`,
    `Entrada: ${formatPriceBRL(params.downPayment)}`,
    `Valor financiado estimado: ${formatPriceBRL(params.financedAmount)}`,
    `Plano: ${params.months}x de aprox. ${formatPriceBRL(params.estimatedInstallment)}/mês`,
    `Carro na troca: ${params.hasTradeIn}`,
  ];
  if (params.hasTradeIn === "Sim" && params.tradeInDetails?.trim()) {
    lines.push(`Dados do usado: ${params.tradeInDetails.trim()}`);
  }
  lines.push(`Nome: ${params.name.trim()}`);
  return lines.join("\n");
}
