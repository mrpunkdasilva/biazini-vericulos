import { describe, expect, it } from "vitest";
import {
  buildSimulationMessage,
  buildVehicleInquiryMessage,
  buildWhatsAppUrl,
  STORE_WHATSAPP_NUMBER,
} from "@/lib/whatsapp";

describe("whatsapp helpers", () => {
  it("builds a wa.me URL with encoded message", () => {
    const url = buildWhatsAppUrl("Olá, Biazini!");
    expect(url).toBe(
      `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent("Olá, Biazini!")}`
    );
  });

  it("formats a vehicle inquiry message with formatted price and slug", () => {
    const msg = buildVehicleInquiryMessage({
      brand: "Hyundai",
      model: "HB20",
      year: "2021/2021",
      price: 53900,
      slug: "hyundai-hb20-2021-comfort",
    });

    expect(msg).toContain("Hyundai HB20 2021/2021");
    expect(msg).toContain("53.900");
    expect(msg).toContain("https://biaziniveiculos.com.br/estoque/hyundai-hb20-2021-comfort");
  });

  it("formats a simulation message with fallback down payment", () => {
    const msg = buildSimulationMessage({
      name: "Carlos Silva",
      interest: "Hatch até R$ 60 mil",
      hasTradeIn: "Sim",
      downPayment: "",
    });

    expect(msg).toContain("- Nome: Carlos Silva");
    expect(msg).toContain("- Interesse: Hatch até R$ 60 mil");
    expect(msg).toContain("- Veículo na troca: Sim");
    expect(msg).toContain("- Entrada aproximada: A definir");
  });
});
