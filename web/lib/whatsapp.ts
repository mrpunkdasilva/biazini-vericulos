import { formatPriceBRL } from "@/lib/format";

export const STORE_WHATSAPP_NUMBER = "5511941895523";

/**
 * Builds a pre-filled WhatsApp Web / App URL for the store.
 */
export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Formats a vehicle inquiry message for direct WhatsApp conversion.
 */
export function buildVehicleInquiryMessage(params: {
  brand: string;
  model: string;
  year: string;
  price: number;
  slug?: string;
}): string {
  const priceText = formatPriceBRL(params.price);
  const linkLine = params.slug
    ? `\nLink: https://biaziniveiculos.com.br/estoque/${params.slug}`
    : "";

  return (
    `Olá, Biazini Veículos! Vi o ${params.brand} ${params.model} ${params.year} (${priceText}) no site ` +
    `e gostaria de mais informações sobre disponibilidade e condições.${linkLine}`
  );
}

/**
 * Formats a pre-qualification / financing simulation message.
 */
export function buildSimulationMessage(params: {
  name: string;
  interest: string;
  hasTradeIn: "Sim" | "Não";
  downPayment: string;
}): string {
  const downPaymentText = params.downPayment.trim()
    ? params.downPayment.trim()
    : "A definir";

  return [
    "Olá, Biazini Veículos! Gostaria de simular uma condição pelo site:",
    `- Nome: ${params.name.trim()}`,
    `- Interesse: ${params.interest}`,
    `- Veículo na troca: ${params.hasTradeIn}`,
    `- Entrada aproximada: ${downPaymentText}`,
  ].join("\n");
}
