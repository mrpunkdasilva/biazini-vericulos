import { describe, expect, it } from "vitest";
import { calculateFinancingEstimate } from "@/lib/financing";
import { buildFinancingMessage } from "@/lib/whatsapp";

describe("financing simulator", () => {
  it("calculates financed amount and estimated monthly installment", () => {
    const result = calculateFinancingEstimate({
      vehiclePrice: 60000,
      downPayment: 20000,
      months: 48,
      monthlyRate: 0.0199,
    });

    expect(result.financedAmount).toBe(40000);
    expect(result.estimatedInstallment).toBeGreaterThan(1000);
    expect(result.totalPayable).toBeGreaterThan(result.vehiclePrice);
  });

  it("clamps down payment to vehicle price", () => {
    const result = calculateFinancingEstimate({
      vehiclePrice: 50000,
      downPayment: 80000,
      months: 24,
    });

    expect(result.downPayment).toBe(50000);
    expect(result.financedAmount).toBe(0);
    expect(result.estimatedInstallment).toBe(0);
  });

  it("formats a WhatsApp financing summary with trade-in details", () => {
    const message = buildFinancingMessage({
      name: "Ana Paula",
      brand: "Fiat",
      model: "Argo",
      year: "2022/2022",
      price: 62900,
      downPayment: 12580,
      financedAmount: 50320,
      months: 48,
      estimatedInstallment: 1638,
      hasTradeIn: "Sim",
      tradeInDetails: "Palio 2015",
      slug: "fiat-argo-2022-drive",
    });

    expect(message).toContain("Fiat Argo 2022/2022");
    expect(message).toContain("48x");
    expect(message).toContain("Palio 2015");
    expect(message).toContain("https://biaziniveiculos.com.br/estoque/fiat-argo-2022-drive");
  });
});
