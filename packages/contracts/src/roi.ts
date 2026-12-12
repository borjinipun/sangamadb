import { OUTCOME_PRICE_CENTS } from "./billing";

/**
 * ASSUMPTIONS, not data from the source documents. The owner must confirm them
 * before launch. The landing page shows them to the visitor.
 */
export const ROI_ASSUMPTIONS = {
  platformFeeMonthlyUsd: 2000,
  hoursPerIncident: 4, hoursPerTask: 2, routineHoursPerInstance: 1,
  reviewHoursPerIncident: 0.5, reviewHoursPerTask: 0.25, reviewHoursPerInstance: 0.25,
  taskMix: { "AGT-02": 0.3, "AGT-03": 0.4, "AGT-04": 0.3 },
} as const;

export const ROI_LIMITS = {
  instances: { min: 5, max: 200, default: 25 },
  incidents: { min: 5, max: 100, default: 20 },
  tasks: { min: 10, max: 200, default: 60 },
  hourlyRate: { min: 60, max: 200, default: 110 },
} as const;

export interface RoiInput { instances: number; incidents: number; tasks: number; hourlyRate: number }

export function computeRoi(i: RoiInput) {
  const a = ROI_ASSUMPTIONS;
  const taskPrice = (Object.keys(a.taskMix) as (keyof typeof a.taskMix)[])
    .reduce((sum, k) => sum + (a.taskMix[k] * OUTCOME_PRICE_CENTS[k]) / 100, 0);
  const manualHours = i.incidents * a.hoursPerIncident + i.tasks * a.hoursPerTask + i.instances * a.routineHoursPerInstance;
  const reviewHours = i.incidents * a.reviewHoursPerIncident + i.tasks * a.reviewHoursPerTask + i.instances * a.reviewHoursPerInstance;
  const traditionalAnnualUsd = Math.round(12 * manualHours * i.hourlyRate);
  const outcomeAnnualUsd = Math.round(12 * (a.platformFeeMonthlyUsd +
    i.incidents * (OUTCOME_PRICE_CENTS["AGT-01"] / 100) + i.tasks * taskPrice));
  const reviewAnnualUsd = Math.round(12 * reviewHours * i.hourlyRate);
  return {
    traditionalAnnualUsd, outcomeAnnualUsd, reviewAnnualUsd,
    // May be negative. Show it as it is.
    netSavingsAnnualUsd: traditionalAnnualUsd - outcomeAnnualUsd - reviewAnnualUsd,
    hoursReclaimedAnnual: Math.round(12 * (manualHours - reviewHours)),
  };
}
