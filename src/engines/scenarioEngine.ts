import { BASELINE_CONSTANTS, ROLLOUT_BLUEPRINT } from '../data/baselineData';
import type {
  PeriodCode,
  PeriodSimulationRow,
  ScenarioInputs,
  ScenarioOutput,
} from '../types/saffron';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Computes interpolated attrition rate across FY27–Jun31 toward the user's FY31 target.
 * Matches exact Excel baseline [0.40, 0.32, 0.27, 0.23, 0.20, 0.20] when attritionTargetFY31 = 0.20.
 */
function getAttritionForPeriod(index: number, targetFY31: number): number {
  const baselineCurve = [0.4, 0.32, 0.27, 0.23, 0.2, 0.2];
  const baseStart = 0.46;
  const baseEnd = 0.2;
  if (Math.abs(targetFY31 - baseEnd) < 1e-6) {
    return baselineCurve[index];
  }
  const progress = (baseStart - baselineCurve[index]) / (baseStart - baseEnd);
  return round2(baseStart - progress * (baseStart - targetFY31));
}

/**
 * Computes academy & partner graduates scaled smoothly from FY26 baseline to FY31 target.
 * Matches exact Excel baseline when academyGradTargetFY31 = 600 and partnerGradTargetFY31 = 700.
 */
function getTrainingSupply(
  index: number,
  years: number,
  academyTargetFY31: number,
  partnerTargetFY31: number
): { academyGrads: number; partnerGrads: number } {
  const baseAcademy = [400, 450, 500, 550, 600, 150];
  const basePartner = [300, 400, 550, 650, 700, 200];

  const academyGrads =
    Math.abs(academyTargetFY31 - 600) < 1e-6
      ? baseAcademy[index]
      : Math.round((baseAcademy[index] / 600) * academyTargetFY31);

  const partnerGrads =
    Math.abs(partnerTargetFY31 - 700) < 1e-6
      ? basePartner[index]
      : Math.round((basePartner[index] / 700) * partnerTargetFY31);

  void years;
  return { academyGrads, partnerGrads };
}

/**
 * Deterministic multi-period expansion, liquidity, people & supply engine.
 * Reconciles 100% to the case Excel workbook on the baseline Hybrid preset.
 */
export function runScenarioSimulation(inputs: ScenarioInputs): ScenarioOutput {
  const rows: PeriodSimulationRow[] = [];

  let openingFull: number = BASELINE_CONSTANTS.initialFullStores; // 1080
  let indiaCoco: number = BASELINE_CONSTANTS.initialIndiaCoco; // 705
  let indiaFofo: number = BASELINE_CONSTANTS.initialIndiaFofo; // 335
  const overseas = BASELINE_CONSTANTS.initialOverseas; // 40 held flat
  let currentLiquidityCr: number = BASELINE_CONSTANTS.startingLiquidityCr; // 250

  // Also track parallel 12-month IPO delay shortfall on the current rollout for executive guardrail display
  let delayTrackLiquidityCr: number = BASELINE_CONSTANTS.startingLiquidityCr;
  let fy29DelayedShortfallCr = 0;

  let totalGrossOpens = 0;
  let totalCocoOpens = 0;
  let totalFofoOpens = 0;
  let totalCompanyCapexCr = 0;
  let totalPartnerCapexCr = 0;
  let preIpoAvailableLiquidityCr = 0;

  const kioskRampSchedule = [0.1, 0.25, 0.5, 0.75, 1.0, 1.0];

  ROLLOUT_BLUEPRINT.forEach((bp, idx) => {
    const closures = Math.round(openingFull * inputs.annualClosureRate * bp.years);

    // Baseline gross opens before partner recruitment constraint
    const plannedNet = Math.round(bp.proposedNetAdditions * inputs.openingPaceMultiplier);
    const baselineGrossForPeriod = plannedNet + closures;

    // Split baseline gross into COCO and FOFO
    let rawCocoShare = inputs.cocoOpeningShare;
    let cocoOpens: number;
    if (inputs.enforcePreIpoCocoCap && bp.period === 'FY27') {
      cocoOpens = Math.min(15, Math.round(baselineGrossForPeriod * rawCocoShare));
    } else if (inputs.enforcePreIpoCocoCap && bp.period === 'FY28') {
      cocoOpens = 0;
    } else {
      cocoOpens = Math.round(baselineGrossForPeriod * rawCocoShare);
    }

    const plannedFofoOpens = Math.max(0, baselineGrossForPeriod - cocoOpens);
    const fofoOpens = Math.round(plannedFofoOpens * inputs.partnerFundingFactor);
    const grossOpens = cocoOpens + fofoOpens;
    const netAdditions = grossOpens - closures;
    const closingFull = Math.max(0, openingFull + netAdditions);

    // Closures split across India COCO (65%) and India FOFO (35%)
    const cocoClosures = Math.round(closures * BASELINE_CONSTANTS.cocoClosureShare);
    const fofoClosures = closures - cocoClosures;

    const openingIndiaCoco = indiaCoco;
    const openingIndiaFofo = indiaFofo;
    indiaCoco = Math.max(0, indiaCoco + cocoOpens - cocoClosures);
    indiaFofo = Math.max(0, indiaFofo + fofoOpens - fofoClosures);

    // Kiosks (20 baseline pilots + any planned additions)
    const kiosksTotal =
      BASELINE_CONSTANTS.initialPilotKiosks +
      Math.round(inputs.plannedKiosksAdded * kioskRampSchedule[idx]);
    const physicalOutlets = closingFull + kiosksTotal;

    const recognisedKiosks = inputs.kioskRecognitionActive
      ? Math.min(
          Math.floor(kiosksTotal * inputs.kioskRecognitionRatio),
          300 // contractual cap on kiosk store-equivalents
        )
      : 0;
    const recognisedContractual = closingFull + recognisedKiosks;

    const headroomVs85 =
      bp.interventionThreshold85 !== null
        ? recognisedContractual - bp.interventionThreshold85
        : null;
    const headroomVsFullTarget = recognisedContractual - bp.contractualTarget;

    // Store Capex (₹ Cr)
    const cocoCapexCr = round2((cocoOpens * inputs.cocoCapexLakh) / 100);
    const partnerCapexCr = round2((fofoOpens * inputs.fofoCapexLakh) / 100);

    // Kiosk capex (only on incremental kiosks beyond 20 sunk pilots)
    const prevKiosks =
      idx === 0
        ? BASELINE_CONSTANTS.initialPilotKiosks
        : BASELINE_CONSTANTS.initialPilotKiosks +
          Math.round(inputs.plannedKiosksAdded * kioskRampSchedule[idx - 1]);
    const incrementalKiosks = Math.max(0, kiosksTotal - prevKiosks);
    const incrementalKioskCapexCr = round2(
      (incrementalKiosks * BASELINE_CONSTANTS.kioskCapexLakh) / 100
    );

    // Bakery Capex schedule
    let bakeryCapexCr = 0;
    if (inputs.bakeryCommissioning === 'FY29') {
      if (bp.period === 'FY27') bakeryCapexCr = 15;
      if (bp.period === 'FY28') bakeryCapexCr = 45;
    } else if (inputs.bakeryCommissioning === 'FY30_DELAYED') {
      if (bp.period === 'FY28') bakeryCapexCr = 20;
      if (bp.period === 'FY29') bakeryCapexCr = 40;
    }

    const storeCapexCompanyCr = round2(cocoCapexCr + incrementalKioskCapexCr);
    const preIpoLiquidityCr = round2(
      currentLiquidityCr -
        bp.operatingBurnBaseCr -
        storeCapexCompanyCr -
        bakeryCapexCr -
        bp.transformationBaseCr -
        bp.wcMaintenanceBaseCr
    );

    let ipoProceedsCr = 0;
    if (inputs.ipoTiming === 'FY28' && bp.period === 'FY28') {
      ipoProceedsCr = inputs.ipoProceedsCr;
    } else if (inputs.ipoTiming === 'FY29_DELAYED' && bp.period === 'FY29') {
      ipoProceedsCr = inputs.ipoProceedsCr;
    }

    const closingLiquidityCr = round2(preIpoLiquidityCr + ipoProceedsCr);
    const floorGapCr = round2(closingLiquidityCr - BASELINE_CONSTANTS.liquidityFloorCr);

    if (bp.period === 'FY28') {
      preIpoAvailableLiquidityCr = preIpoLiquidityCr;
    }

    // Track 12-month IPO delay counterfactual for executive bridge KPI
    const delayPreIpo = round2(
      delayTrackLiquidityCr -
        bp.operatingBurnBaseCr -
        storeCapexCompanyCr -
        bakeryCapexCr -
        bp.transformationBaseCr -
        bp.wcMaintenanceBaseCr
    );
    const delayIpoInflow = bp.period === 'FY29' ? inputs.ipoProceedsCr : 0;
    if (bp.period === 'FY29') {
      fy29DelayedShortfallCr = round2(
        Math.max(0, BASELINE_CONSTANTS.liquidityFloorCr - delayPreIpo)
      );
    }
    delayTrackLiquidityCr = round2(delayPreIpo + delayIpoInflow);

    // People Capacity
    const attritionRate = getAttritionForPeriod(idx, inputs.attritionTargetFY31);
    const cocoManagerDemand = Math.round(
      openingIndiaCoco * attritionRate * bp.years + cocoOpens
    );
    const fofoManagerDemand = Math.round(
      openingIndiaFofo * attritionRate * bp.years + fofoOpens
    );
    const { academyGrads, partnerGrads } = getTrainingSupply(
      idx,
      bp.years,
      inputs.academyGradTargetFY31,
      inputs.partnerGradTargetFY31
    );
    const cocoManagerGap = cocoManagerDemand - academyGrads;
    const fofoManagerGap = fofoManagerDemand - partnerGrads;

    // Supply Capacity (Throughput Equivalents)
    const throughputDemand = Math.round(
      closingFull + kiosksTotal * BASELINE_CONSTANTS.kioskThroughputWeight
    );
    const existingBakery = BASELINE_CONSTANTS.existingBakeryCapacity;
    const contractProduction = Math.min(
      bp.baselineContractProduction,
      inputs.contractMfgMax
    );

    let newBakery = 0;
    if (
      inputs.bakeryCommissioning === 'FY29' &&
      ['FY29', 'FY30', 'FY31', 'Jun31'].includes(bp.period)
    ) {
      newBakery = BASELINE_CONSTANTS.secondBakeryCapacity;
    } else if (
      inputs.bakeryCommissioning === 'FY30_DELAYED' &&
      ['FY30', 'FY31', 'Jun31'].includes(bp.period)
    ) {
      newBakery = BASELINE_CONSTANTS.secondBakeryCapacity;
    }

    const totalBakeryCapacity = existingBakery + contractProduction + newBakery;
    const bakeryCapacityGap = throughputDemand - totalBakeryCapacity;
    const bakeryUtilisationPct = round2((throughputDemand / totalBakeryCapacity) * 100);

    rows.push({
      period: bp.period,
      label: bp.dateLabel,
      years: bp.years,
      contractualTarget: bp.contractualTarget,
      interventionThreshold85: bp.interventionThreshold85,
      openingFull,
      netAdditions,
      closures,
      grossOpens,
      cocoOpens,
      fofoOpens,
      indiaCoco,
      indiaFofo,
      overseas,
      closingFull,
      kiosksTotal,
      physicalOutlets,
      recognisedContractual,
      headroomVs85,
      headroomVsFullTarget,
      cocoCapexCr,
      partnerCapexCr,
      openingLiquidityCr: round2(currentLiquidityCr),
      operatingBurnCr: bp.operatingBurnBaseCr,
      bakeryCapexCr,
      transformationCr: bp.transformationBaseCr,
      wcMaintenanceCr: bp.wcMaintenanceBaseCr,
      preIpoLiquidityCr,
      ipoProceedsCr,
      closingLiquidityCr,
      floorGapCr,
      attritionRate,
      cocoManagerDemand,
      academyGraduates: academyGrads,
      cocoManagerGap,
      fofoManagerDemand,
      partnerGraduates: partnerGrads,
      fofoManagerGap,
      throughputDemand,
      existingBakery,
      contractProduction,
      newBakery,
      totalBakeryCapacity,
      bakeryCapacityGap,
      bakeryUtilisationPct,
    });

    totalGrossOpens += grossOpens;
    totalCocoOpens += cocoOpens;
    totalFofoOpens += fofoOpens;
    totalCompanyCapexCr = round2(totalCompanyCapexCr + storeCapexCompanyCr);
    totalPartnerCapexCr = round2(totalPartnerCapexCr + partnerCapexCr);

    openingFull = closingFull;
    currentLiquidityCr = closingLiquidityCr;
  });

  const lastRow = rows[rows.length - 1];
  const totalCapexBoth = totalCompanyCapexCr + totalPartnerCapexCr;
  const companyFundingSharePct =
    totalCapexBoth > 0 ? round2((totalCompanyCapexCr / totalCapexBoth) * 100) : 0;
  const partnerFundingSharePct =
    totalCapexBoth > 0 ? round2((totalPartnerCapexCr / totalCapexBoth) * 100) : 0;

  // Minimum liquidity across both pre-IPO dips and period closings
  let minLiquidityCr = Infinity;
  let worstLiquidityPeriod: PeriodCode = 'FY28';
  for (const r of rows) {
    const lowestInPeriod = Math.min(r.preIpoLiquidityCr, r.closingLiquidityCr);
    if (lowestInPeriod < minLiquidityCr) {
      minLiquidityCr = lowestInPeriod;
      worstLiquidityPeriod = r.period;
    }
  }

  const liquidityFloorShortfallCr = round2(
    Math.max(0, BASELINE_CONSTANTS.liquidityFloorCr - minLiquidityCr)
  );

  const maxManagerDeficit = Math.max(
    0,
    ...rows.map((r) => Math.max(r.cocoManagerGap, r.fofoManagerGap))
  );
  const maxBakeryDeficit = Math.max(0, ...rows.map((r) => r.bakeryCapacityGap));
  const breaches85Count = rows.filter(
    (r) => r.headroomVs85 !== null && r.headroomVs85 < 0
  ).length;

  const finalIndiaTotal = lastRow.indiaCoco + lastRow.indiaFofo;
  const finalFofoShareIndiaPct =
    finalIndiaTotal > 0 ? round2((lastRow.indiaFofo / finalIndiaTotal) * 100) : 0;

  const needsWrittenRenegotiationFY28to30 = rows
    .filter((r) => ['FY28', 'FY29', 'FY30'].includes(r.period))
    .some((r) => r.headroomVsFullTarget < 0);

  return {
    inputs,
    rows,
    summary: {
      totalGrossOpens,
      totalCocoOpens,
      totalFofoOpens,
      totalCompanyCapexCr,
      totalPartnerCapexCr,
      companyFundingSharePct,
      partnerFundingSharePct,
      finalFullStores: lastRow.closingFull,
      finalPhysicalOutlets: lastRow.physicalOutlets,
      finalRecognisedStores: lastRow.recognisedContractual,
      finalFofoShareIndiaPct,
      preIpoAvailableLiquidityCr,
      minLiquidityCr: round2(minLiquidityCr),
      worstLiquidityPeriod,
      liquidityFloorShortfallCr,
      fy29DelayedShortfallCr,
      maxManagerDeficit,
      maxBakeryDeficit,
      breaches85Count,
      june2031RenewalReady: lastRow.recognisedContractual >= 2500,
      needsWrittenRenegotiationFY28to30,
    },
  };
}
