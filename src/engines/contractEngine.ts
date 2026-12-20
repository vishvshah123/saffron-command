import { BASELINE_CONSTANTS, CONTRACT_PACKAGES } from '../data/baselineData';
import type {
  ContractOptionId,
  PeriodCode,
  ScenarioOutput,
} from '../types/saffron';

export interface ContractPeriodStatus {
  period: PeriodCode;
  label: string;
  projectedFullStores: number;
  projectedKiosks: number;
  recognisedKioskEquiv: number;
  recognisedTotal: number;
  contractualTarget: number;
  threshold85: number | null;
  varianceToTarget: number;
  headroomTo85: number | null;
  cureWindowApplies: boolean;
  statusLabel: 'ON TARGET' | 'ABOVE 85% (WAIVER / RESET NEEDED)' | 'BREACH RISK (<85%)';
}

export interface ContractComparisonResult {
  packageId: ContractOptionId;
  isSimulatedSigned: boolean;
  periodStatuses: ContractPeriodStatus[];
  fiveYearCocoRoyaltyUpliftCr: number;
  fiveYearKioskRoyaltyUpliftCr: number;
  pvTotalRoyaltyUpliftCr: number;
  avoidedCocoCapexCr: number;
  netKioskEconomicVerdict: string;
  renewalCompliant2031: boolean;
  maxInterimShortfall: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function evaluateContractPackage(
  packageId: ContractOptionId,
  isSimulatedSigned: boolean,
  scenario: ScenarioOutput,
  simulatedKioskCount: number
): ContractComparisonResult {
  const pkg = CONTRACT_PACKAGES[packageId];

  // If an amendment is unsigned, contractual targets & kiosk recognition remain on existing Package A terms
  const effectivePkg =
    packageId === 'A' || isSimulatedSigned ? pkg : CONTRACT_PACKAGES.A;

  const kioskRamp = [0.167, 0.333, 0.5, 0.75, 1.0, 1.0];

  const periodStatuses: ContractPeriodStatus[] = scenario.rows.map((row, idx) => {
    const target = effectivePkg.targetsByPeriod[row.period];
    const threshold85 = row.period === 'Jun31' ? null : Math.round(target * 0.85);
    const kiosksAtPeriod = Math.max(
      row.kiosksTotal,
      Math.round(simulatedKioskCount * kioskRamp[idx])
    );

    const recognisedKioskEquiv =
      effectivePkg.kioskCountRecognisedPerUnit > 0
        ? Math.min(
            Math.floor(kiosksAtPeriod * effectivePkg.kioskCountRecognisedPerUnit),
            effectivePkg.kioskCapEquivalents
          )
        : 0;

    const recognisedTotal = row.closingFull + recognisedKioskEquiv;
    const varianceToTarget = recognisedTotal - target;
    const headroomTo85 = threshold85 !== null ? recognisedTotal - threshold85 : null;
    const cureWindowApplies = ['FY27', 'FY28', 'FY29', 'FY30'].includes(row.period);

    let statusLabel: ContractPeriodStatus['statusLabel'] = 'ON TARGET';
    if (headroomTo85 !== null && headroomTo85 < 0) {
      statusLabel = 'BREACH RISK (<85%)';
    } else if (varianceToTarget < 0) {
      statusLabel = 'ABOVE 85% (WAIVER / RESET NEEDED)';
    }

    return {
      period: row.period,
      label: row.label,
      projectedFullStores: row.closingFull,
      projectedKiosks: kiosksAtPeriod,
      recognisedKioskEquiv,
      recognisedTotal,
      contractualTarget: target,
      threshold85,
      varianceToTarget,
      headroomTo85,
      cureWindowApplies,
      statusLabel,
    };
  });

  // 5-year royalty uplift & avoided capex sensitivity matching Excel Kiosk sensitivity table
  // COCO annual sales ~ ₹1.16 Cr/store; Kiosk annual sales ~ ₹0.438 Cr/unit
  const cocoUpliftRate = (pkg.cocoRoyaltyRatePct - 6.0) / 100;
  const kioskUpliftRate = (pkg.kioskRoyaltyRatePct - 6.0) / 100;

  let fiveYearCocoRoyaltyUpliftCr = 0;
  let fiveYearKioskRoyaltyUpliftCr = 0;
  let pvTotalRoyaltyUpliftCr = 0;

  const yearIndices = [0, 1, 2, 3, 4]; // FY27..FY31 (5 years)
  yearIndices.forEach((yrIdx) => {
    const row = scenario.rows[yrIdx];
    const cocoSalesCr = row.indiaCoco * 1.16;
    const kiosksInYear = Math.round(simulatedKioskCount * kioskRamp[yrIdx]);
    const kioskSalesCr = kiosksInYear * 0.438;

    const cocoDelta = cocoSalesCr * cocoUpliftRate;
    const kioskDelta = kioskSalesCr * kioskUpliftRate;
    fiveYearCocoRoyaltyUpliftCr += cocoDelta;
    fiveYearKioskRoyaltyUpliftCr += kioskDelta;

    const discountFactor = Math.pow(1 + BASELINE_CONSTANTS.discountRate, yrIdx + 1);
    pvTotalRoyaltyUpliftCr += (cocoDelta + kioskDelta) / discountFactor;
  });

  const maxKioskEquivUsed =
    pkg.kioskCountRecognisedPerUnit > 0
      ? Math.min(
          Math.floor(simulatedKioskCount * pkg.kioskCountRecognisedPerUnit),
          pkg.kioskCapEquivalents
        )
      : 0;
  const avoidedCocoCapexCr = round2(
    maxKioskEquivUsed * (BASELINE_CONSTANTS.cocoCapexBaseLakh / 100) -
      (simulatedKioskCount * BASELINE_CONSTANTS.kioskCapexLakh) / 100
  );

  const last = periodStatuses[periodStatuses.length - 1];
  const maxInterimShortfall = Math.min(
    0,
    ...periodStatuses.map((p) => p.varianceToTarget)
  );

  let netKioskEconomicVerdict =
    'No kiosk royalty uplift incurred; growth relies on full-store Franchise 2.0 network.';
  if (packageId === 'C') {
    netKioskEconomicVerdict = `Unfavourable base: 0.5pp uplift applies to all ₹665+ Cr COCO sales (PV ₹${round2(pvTotalRoyaltyUpliftCr)} Cr cost), requiring 140–340 kiosks just to break even.`;
  } else if (packageId === 'D') {
    netKioskEconomicVerdict = `Ring-fenced compromise: 6.5% applies to kiosk sales only (PV ₹${round2(pvTotalRoyaltyUpliftCr)} Cr incremental cost) while unlocking up to ${maxKioskEquivUsed} store-equivalents.`;
  }

  return {
    packageId,
    isSimulatedSigned,
    periodStatuses,
    fiveYearCocoRoyaltyUpliftCr: round2(fiveYearCocoRoyaltyUpliftCr),
    fiveYearKioskRoyaltyUpliftCr: round2(fiveYearKioskRoyaltyUpliftCr),
    pvTotalRoyaltyUpliftCr: round2(pvTotalRoyaltyUpliftCr),
    avoidedCocoCapexCr,
    netKioskEconomicVerdict,
    renewalCompliant2031: last.recognisedTotal >= last.contractualTarget,
    maxInterimShortfall,
  };
}
