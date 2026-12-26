export const FINANCING_TERMS = [12, 24, 36, 48, 60] as const;
export type FinancingTerm = (typeof FINANCING_TERMS)[number];

export const DEFAULT_MONTHLY_RATE = 0.0199;

export interface FinancingEstimateInput {
  vehiclePrice: number;
  downPayment: number;
  months: FinancingTerm;
  monthlyRate?: number;
}

export interface FinancingEstimate {
  vehiclePrice: number;
  downPayment: number;
  financedAmount: number;
  months: FinancingTerm;
  monthlyRate: number;
  estimatedInstallment: number;
  totalPayable: number;
}

export function calculateFinancingEstimate({
  vehiclePrice,
  downPayment,
  months,
  monthlyRate = DEFAULT_MONTHLY_RATE,
}: FinancingEstimateInput): FinancingEstimate {
  const safePrice = Math.max(0, vehiclePrice);
  const safeDownPayment = Math.min(safePrice, Math.max(0, downPayment));
  const financedAmount = Math.max(0, safePrice - safeDownPayment);

  if (financedAmount === 0) {
    return {
      vehiclePrice: safePrice,
      downPayment: safeDownPayment,
      financedAmount: 0,
      months,
      monthlyRate,
      estimatedInstallment: 0,
      totalPayable: safeDownPayment,
    };
  }

  const factor = Math.pow(1 + monthlyRate, months);
  const estimatedInstallment = Math.round(
    (financedAmount * (monthlyRate * factor)) / (factor - 1)
  );

  return {
    vehiclePrice: safePrice,
    downPayment: safeDownPayment,
    financedAmount,
    months,
    monthlyRate,
    estimatedInstallment,
    totalPayable: safeDownPayment + estimatedInstallment * months,
  };
}
