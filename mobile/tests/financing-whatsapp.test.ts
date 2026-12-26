import { describe, expect, it } from "vitest";
import { calculateFinancingEstimate } from "../src/lib/financing";
import {
  formatCurrencyInput,
  formatKm,
  formatNumberInput,
  formatPriceBRL,
  parseDigits,
} from "../src/lib/format";
import { buildFinancingMessage, buildSimulationMessage } from "../src/lib/whatsapp";

describe("Biazini mobile helpers", () => {
  it("calculates financing installments and zero-financed edge case", () => {
    const estimate = calculateFinancingEstimate({
      vehiclePrice: 60000,
      downPayment: 12000,
      months: 48,
    });
    expect(estimate.financedAmount).toBe(48000);
    expect(estimate.estimatedInstallment).toBeGreaterThan(1400);
    expect(estimate.totalPayable).toBeGreaterThan(60000);

    const paidInFull = calculateFinancingEstimate({
      vehiclePrice: 60000,
      downPayment: 60000,
      months: 48,
    });
    expect(paidInFull.financedAmount).toBe(0);
    expect(paidInFull.estimatedInstallment).toBe(0);
  });

  it("formats BRL currency, km values, and masked numeric inputs", () => {
    expect(formatPriceBRL(62900)).toContain("62.900");
    expect(formatKm(41000)).toBe("41.000 km");
    expect(parseDigits("R$ 15.000")).toBe(15000);
    expect(formatCurrencyInput(15000)).toBe("R$ 15.000");
    expect(formatCurrencyInput(0)).toBe("");
    expect(formatNumberInput(42000)).toBe("42.000");
  });

  it("builds WhatsApp messages for quick simulation and financing", () => {
    const quick = buildSimulationMessage({
      name: "Carlos",
      interest: "Hatch até 60 mil",
      hasTradeIn: "Sim",
      downPayment: "15000",
    });
    expect(quick).toContain("Carlos");
    expect(quick).toContain("Carro na troca: Sim");

    const fin = buildFinancingMessage({
      name: "Maria",
      brand: "Fiat",
      model: "Argo",
      year: "2022/2022",
      price: 62900,
      downPayment: 12580,
      financedAmount: 50320,
      months: 48,
      estimatedInstallment: 1638,
      hasTradeIn: "Não",
    });
    expect(fin).toContain("Fiat Argo");
    expect(fin).toContain("Maria");
  });
});
