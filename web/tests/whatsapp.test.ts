import { describe, expect, it } from "vitest";
import {
  buildSimulationMessage,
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
