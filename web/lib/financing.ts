export const DEFAULT_MONTHLY_RATE = 0.0199; // 1.99% a.m. indicative reference rate
export const FINANCING_TERMS = [12, 24, 36, 48, 60] as const;

export type FinancingTerm = (typeof FINANCING_TERMS)[number];

export interface FinancingEstimate {
  vehiclePrice: number;
  downPayment: number;
  financedAmount: number;
  months: number;
  monthlyRate: number;
  estimatedInstallment: number;
  totalPayable: number;
}

/**
 * Calculates an indicative monthly installment using the Price (amortization) formula.
 * Values are purely illustrative and subject to bank credit approval.
 */
export function calculateFinancingEstimate(params: {
  vehiclePrice: number;
  downPayment: number;
  months: number;
  monthlyRate?: number;
}): FinancingEstimate {
  const vehiclePrice = Math.max(0, Number(params.vehiclePrice) || 0);
  const rawDown = Math.max(0, Number(params.downPayment) || 0);
  const downPayment = Math.min(rawDown, vehiclePrice);
  const financedAmount = Math.max(0, vehiclePrice - downPayment);
  const months = Math.max(1, Math.round(params.months));
  const monthlyRate =
    params.monthlyRate !== undefined ? Math.max(0, params.monthlyRate) : DEFAULT_MONTHLY_RATE;

  if (financedAmount === 0) {
    return {
      vehiclePrice,
      downPayment,
      financedAmount: 0,
      months,
      monthlyRate,
      estimatedInstallment: 0,
      totalPayable: downPayment,
    };
  }

  let estimatedInstallment: number;
  if (monthlyRate === 0) {
    estimatedInstallment = financedAmount / months;
  } else {
    const factor = Math.pow(1 + monthlyRate, months);
    estimatedInstallment = (financedAmount * (monthlyRate * factor)) / (factor - 1);
  }

  const roundedInstallment = Math.round(estimatedInstallment);
  return {
    vehiclePrice,
    downPayment,
    financedAmount,
    months,
    monthlyRate,
    estimatedInstallment: roundedInstallment,
    totalPayable: downPayment + roundedInstallment * months,
  };
}
