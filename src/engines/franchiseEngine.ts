import type {
  FranchiseCalcInputs,
  FranchiseCalcOutput,
  FranchiseUnitEconomics,
} from '../types/saffron';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Deterministic Franchise 2.0 unit & parent economics engine.
 * Reconciles exactly to the Excel Franchise sheet:
 * - Legacy: 94.9L sales, 80L capex, 11.43L cash recovery, 7.00 yr payback
 * - Proposed: 94.9L sales, 60L capex, 13.63L cash recovery, 4.40 yr payback
 * - Net royalty: 2.37L | Supply gross profit (20% of 30%): 5.69L | Support cost (2%): 1.90L | Parent contribution: 6.17L
 */
export function evaluateFranchiseEconomics(
  inputs: FranchiseCalcInputs
): FranchiseCalcOutput {
  const annualSalesLakh = (inputs.dailySalesRs * 365) / 100000;

  // Baseline legacy cash recovery is anchored at 1/7 of ₹80L at ₹26,000/day (12.04% margin)
  // Scales linearly with sales delta vs ₹26,000/day using the implied store cash margin, plus royalty changes vs 8%
  const baseAnnualSalesLakh = (26000 * 365) / 100000; // 94.9
  const baseLegacyRecoveryLakh = 80 / 7; // 11.4285714286
  const baseCashMargin = baseLegacyRecoveryLakh / baseAnnualSalesLakh; // ~0.1204275

  const salesLinkedRecovery = annualSalesLakh * baseCashMargin;
  const royaltyAdjustmentLakh =
    annualSalesLakh * ((8.0 - inputs.franchiseRoyaltyPct) / 100);

  const legacyCashRecoveryLakh = Math.max(0.5, salesLinkedRecovery + royaltyAdjustmentLakh);
  const proposedCashRecoveryLakh = Math.max(
    0.5,
    legacyCashRecoveryLakh + inputs.annualOperatingSavingsLakh
  );

  const buildUnit = (
    capexLakh: number,
    cashRecoveryLakh: number
  ): FranchiseUnitEconomics => {
    const netRoyaltySpreadPct = inputs.franchiseRoyaltyPct - inputs.hollinsFofoRoyaltyPct;
    const netRoyaltyLakh = annualSalesLakh * (netRoyaltySpreadPct / 100);
    const supplyPurchasesRevenueLakh =
      annualSalesLakh * (inputs.supplyPurchasesSharePct / 100);
    const supplyGrossProfitLakh =
      supplyPurchasesRevenueLakh * (inputs.supplyGrossMarginPct / 100);
    const partnerSupportCostLakh =
      annualSalesLakh * (inputs.partnerSupportCostPct / 100);
    const parentContributionLakh =
      netRoyaltyLakh + supplyGrossProfitLakh - partnerSupportCostLakh;
    const marketingFeeRestrictedLakh = annualSalesLakh * (inputs.marketingFeePct / 100);

    return {
      annualSalesLakh: round2(annualSalesLakh),
      capexLakh: round2(capexLakh),
      annualCashRecoveryLakh: round2(cashRecoveryLakh),
      paybackYears: round2(capexLakh / cashRecoveryLakh),
      netRoyaltySpreadPct: round2(netRoyaltySpreadPct),
      netRoyaltyLakh: round2(netRoyaltyLakh),
      supplyPurchasesRevenueLakh: round2(supplyPurchasesRevenueLakh),
      supplyGrossProfitLakh: round2(supplyGrossProfitLakh),
      partnerSupportCostLakh: round2(partnerSupportCostLakh),
      parentContributionLakh: round2(parentContributionLakh),
      marketingFeeRestrictedLakh: round2(marketingFeeRestrictedLakh),
    };
  };

  const legacy = buildUnit(inputs.legacyCapexLakh, legacyCashRecoveryLakh);
  const proposed = buildUnit(inputs.proposedCapexLakh, proposedCashRecoveryLakh);

  return {
    legacy,
    proposed,
    paybackImprovementYears: round2(legacy.paybackYears - proposed.paybackYears),
    capexReductionLakh: round2(legacy.capexLakh - proposed.capexLakh),
    viableAtTarget: proposed.paybackYears <= 4.5,
  };
}
