import { BASELINE_CONSTANTS } from '../data/baselineData';
import type {
  ApprovalDecision,
  ClusterProposal,
  GateEvaluation,
  GateResult,
  ScenarioOutput,
} from '../types/saffron';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Deterministic 5-Gate Store Launch Approval Engine.
 * Enforces the strict rule: failed mandatory readiness gates CANNOT be overridden
 * by a favourable overall score or commercial payback.
 */
export function evaluateClusterProposal(
  proposal: ClusterProposal,
  scenario: ScenarioOutput
): GateEvaluation {
  const periodRow =
    scenario.rows.find((r) => r.period === proposal.openingPeriod) ?? scenario.rows[1];

  const annualSalesPerStoreLakh = round2((proposal.dailySalesRs * 365) / 100000);
  const simplePaybackYears =
    proposal.annualOperatingCashRecoveryLakh > 0
      ? round2(proposal.upfrontCapexPerStoreLakh / proposal.annualOperatingCashRecoveryLakh)
      : 99;

  const totalCapexCr = round2((proposal.stores * proposal.upfrontCapexPerStoreLakh) / 100);
  const companyCapexCr = proposal.ownershipModel === 'FOFO' ? 0 : totalCapexCr;
  const partnerCapexCr = proposal.ownershipModel === 'FOFO' ? totalCapexCr : 0;

  const liquidityFloorCr = BASELINE_CONSTANTS.liquidityFloorCr;
  // Evaluate pre-IPO liquidity constraint when opening in FY27 or FY28 (or closing liquidity post-IPO)
  const relevantLiquidityCr =
    proposal.openingPeriod === 'FY27' || proposal.openingPeriod === 'FY28'
      ? periodRow.preIpoLiquidityCr
      : periodRow.closingLiquidityCr;
  const projectedLiquidityAfterCr = round2(relevantLiquidityCr - companyCapexCr);

  // G1: Commercial Viability
  const fofoPaybackTarget = 4.5;
  const cocoMetroMaxPayback = 4.0;
  const cocoSmallCityMaxPayback = 5.5;
  const kioskMaxPayback = 3.5;

  let g1Status: GateResult['status'] = 'PASS';
  let g1Summary = '';
  let g1Action = 'Economics meet format hurdle; lock site lease ceiling before execution.';

  if (proposal.ownershipModel === 'FOFO') {
    if (simplePaybackYears <= fofoPaybackTarget) {
      g1Status = 'PASS';
      g1Summary = `FOFO simple payback is ${simplePaybackYears.toFixed(2)} yrs (≤ ${fofoPaybackTarget} yr Franchise 2.0 target).`;
    } else if (simplePaybackYears <= 5.2) {
      g1Status = 'CONDITIONAL';
      g1Summary = `FOFO payback is ${simplePaybackYears.toFixed(2)} yrs, exceeding the ${fofoPaybackTarget} yr target.`;
      g1Action = `Reduce fit-out capex by ₹${round2(proposal.upfrontCapexPerStoreLakh - proposal.annualOperatingCashRecoveryLakh * fofoPaybackTarget)}L/store or lift cash recovery to ₹${round2(proposal.upfrontCapexPerStoreLakh / fofoPaybackTarget)}L/yr.`;
    } else {
      g1Status = 'FAIL';
      g1Summary = `FOFO payback of ${simplePaybackYears.toFixed(2)} yrs replicates legacy unviable unit economics (7.0-yr failure trap).`;
      g1Action = `Reject legacy capex structure. Re-scope to ₹60L compact fit-out + ₹2.2L shared cluster savings before resubmission.`;
    }
  } else if (proposal.ownershipModel === 'KIOSK') {
    if (simplePaybackYears <= kioskMaxPayback) {
      g1Status = 'PASS';
      g1Summary = `Captive kiosk payback is ${simplePaybackYears.toFixed(2)} yrs (≤ ${kioskMaxPayback} yr hurdle).`;
    } else {
      g1Status = 'FAIL';
      g1Summary = `Kiosk payback of ${simplePaybackYears.toFixed(2)} yrs breaches ${kioskMaxPayback} yr captive-site hurdle.`;
      g1Action = `Relocate to ≥₹12,000/day captive transit/office site or hold capex at ₹18L/kiosk.`;
    }
  } else {
    const cocoLimit =
      proposal.marketCategory === 'Tier-2 Cluster'
        ? cocoSmallCityMaxPayback
        : cocoMetroMaxPayback;
    if (simplePaybackYears <= cocoLimit) {
      g1Status = 'PASS';
      g1Summary = `COCO ${proposal.marketCategory} payback is ${simplePaybackYears.toFixed(2)} yrs (≤ ${cocoLimit} yr format hurdle).`;
    } else {
      g1Status = 'FAIL';
      g1Summary = `COCO ${proposal.marketCategory} payback of ${simplePaybackYears.toFixed(2)} yrs breaches ${cocoLimit} yr format threshold.`;
      g1Action = `Convert cluster to Compact FOFO or defer small-city COCO expansion.`;
    }
  }

  const g1: GateResult = {
    gateId: 'G1',
    title: 'G1: Commercial Viability',
    status: g1Status,
    mandatory: true,
    summary: g1Summary,
    assumptions: [
      `Annualised sales = ₹${proposal.dailySalesRs.toLocaleString('en-IN')}/day × 365 = ₹${annualSalesPerStoreLakh}L/yr`,
      `Cash recovery proxy = ₹${proposal.annualOperatingCashRecoveryLakh}L/yr (payback proxy, NOT EBITDA)`,
      `Upfront capex = ₹${proposal.upfrontCapexPerStoreLakh}L/store | Hurdle: ${proposal.ownershipModel === 'FOFO' ? '≤4.5 yrs' : proposal.ownershipModel === 'KIOSK' ? '≤3.5 yrs' : '≤4.0 yrs Metro / ≤5.5 yrs Small-City'}`,
    ],
    correctiveAction: g1Action,
    metrics: [
      { label: 'Simple Payback', value: `${simplePaybackYears.toFixed(2)} yrs` },
      { label: 'Annualised Sales', value: `₹${annualSalesPerStoreLakh}L/store` },
      { label: 'Cash Recovery Proxy', value: `₹${proposal.annualOperatingCashRecoveryLakh}L/yr` },
    ],
  };

  // G2: People Readiness
  const managersRequired = proposal.stores;
  const managerDelta = proposal.managersAvailable - managersRequired;
  const networkManagerGap =
    proposal.ownershipModel === 'FOFO'
      ? periodRow.fofoManagerGap
      : periodRow.cocoManagerGap;

  let g2Status: GateResult['status'] = 'PASS';
  let g2Summary = '';
  let g2Action = 'Qualified store managers assigned; release onboarding roster.';

  if (managerDelta < 0) {
    g2Status = 'FAIL';
    g2Summary = `Cluster requires ${managersRequired} certified managers, but only ${proposal.managersAvailable} are available (deficit: ${Math.abs(managerDelta)}).`;
    g2Action = `Train and certify ${Math.abs(managerDelta)} additional managers via regional academy / partner certification before launch.`;
  } else if (networkManagerGap > 0) {
    g2Status = 'FAIL';
    g2Summary = `Regional manager pipeline in ${proposal.openingPeriod} has a net system deficit of ${networkManagerGap} managers.`;
    g2Action = `Stagger cluster opening across quarters until regional training capacity clears replacement + growth demand.`;
  } else {
    g2Status = 'PASS';
    g2Summary = `${proposal.managersAvailable} certified managers available vs ${managersRequired} required (+${managerDelta} buffer).`;
  }

  const g2: GateResult = {
    gateId: 'G2',
    title: 'G2: People Readiness',
    status: g2Status,
    mandatory: true,
    summary: g2Summary,
    assumptions: [
      `1 certified store manager required per store (${managersRequired} total)`,
      `${proposal.openingPeriod} network attrition assumption: ${Math.round(periodRow.attritionRate * 100)}%`,
      `${proposal.ownershipModel === 'FOFO' ? 'Partner grad pool' : 'In-house academy'} ${proposal.openingPeriod} headroom: ${networkManagerGap <= 0 ? `+${Math.abs(networkManagerGap)}` : `-${networkManagerGap}`}`,
    ],
    correctiveAction: g2Action,
    metrics: [
      { label: 'Managers Needed', value: `${managersRequired}` },
      { label: 'Managers Ready', value: `${proposal.managersAvailable}` },
      { label: 'Cluster Buffer', value: `${managerDelta >= 0 ? '+' : ''}${managerDelta}` },
    ],
  };

  // G3: Supply Readiness
  const bakeryCapacityAvailable = periodRow.totalBakeryCapacity;
  const remainingBakeryHeadroom = periodRow.totalBakeryCapacity - periodRow.throughputDemand;
  const postProposalUtilisation = round2(
    ((periodRow.throughputDemand + proposal.bakeryThroughputRequired) /
      periodRow.totalBakeryCapacity) *
      100
  );

  let g3Status: GateResult['status'] = 'PASS';
  let g3Summary = '';
  let g3Action = 'Certified bakery throughput confirmed for this cluster.';

  if (proposal.bakeryThroughputRequired > remainingBakeryHeadroom) {
    g3Status = 'FAIL';
    g3Summary = `Requires ${proposal.bakeryThroughputRequired} throughput-equivalents, exceeding ${proposal.openingPeriod} remaining certified bakery headroom (${remainingBakeryHeadroom} equiv).`;
    g3Action = `Secure ${proposal.bakeryThroughputRequired - Math.max(0, remainingBakeryHeadroom)} additional contract-manufacturing equivalents or defer cluster until Bakery-2 commissioning.`;
  } else if (postProposalUtilisation >= 98) {
    g3Status = 'CONDITIONAL';
    g3Summary = `Cluster fits within capacity (${remainingBakeryHeadroom} equiv headroom), but pushes ${proposal.openingPeriod} bakery utilisation to ${postProposalUtilisation}% (<2% buffer).`;
    g3Action = `Pre-book certified third-party contract bakery contingency before releasing second tranche.`;
  } else {
    g3Status = 'PASS';
    g3Summary = `${proposal.bakeryThroughputRequired} throughput-equivalents fit inside ${remainingBakeryHeadroom} equiv headroom (${postProposalUtilisation}% utilisation).`;
  }

  const g3: GateResult = {
    gateId: 'G3',
    title: 'G3: Supply Readiness',
    status: g3Status,
    mandatory: true,
    summary: g3Summary,
    assumptions: [
      `${proposal.openingPeriod} total certified capacity: ${periodRow.totalBakeryCapacity} equiv (${periodRow.existingBakery} existing + ${periodRow.contractProduction} contract + ${periodRow.newBakery} Bakery-2)`,
      `Current ${proposal.openingPeriod} baseline demand: ${periodRow.throughputDemand} equiv`,
      `Throughput-equivalents distinguish bakery SKU load from contractual store counts`,
    ],
    correctiveAction: g3Action,
    metrics: [
      { label: 'Required Throughput', value: `${proposal.bakeryThroughputRequired} equiv` },
      { label: 'Available Headroom', value: `${remainingBakeryHeadroom} equiv` },
      { label: 'Post-Launch Util.', value: `${postProposalUtilisation}%` },
    ],
  };

  // G4: Capital Discipline
  let g4Status: GateResult['status'] = 'PASS';
  let g4Summary = '';
  let g4Action = 'Liquidity floor (₹50 Cr) preserved.';

  if (proposal.ownershipModel === 'FOFO') {
    g4Status = 'PASS';
    g4Summary = `Partner-funded FOFO cluster requires ₹0.00 Cr company capex (₹${partnerCapexCr} Cr funded by partner); ₹50 Cr liquidity floor preserved.`;
  } else {
    if (projectedLiquidityAfterCr < liquidityFloorCr) {
      g4Status = 'FAIL';
      g4Summary = `Company-funded capex of ₹${companyCapexCr} Cr pushes ${proposal.openingPeriod} available liquidity to ₹${projectedLiquidityAfterCr} Cr, breaching the ₹${liquidityFloorCr} Cr floor.`;
      g4Action = `Freeze company-funded capex or convert cluster to Franchise 2.0 partner-funded FOFO (saves ₹${companyCapexCr} Cr Saffron Table liquidity).`;
    } else if (
      (proposal.openingPeriod === 'FY27' || proposal.openingPeriod === 'FY28') &&
      projectedLiquidityAfterCr < liquidityFloorCr + 15
    ) {
      g4Status = 'CONDITIONAL';
      g4Summary = `Pre-IPO liquidity drops to ₹${projectedLiquidityAfterCr} Cr, leaving thin ₹${round2(projectedLiquidityAfterCr - liquidityFloorCr)} Cr buffer above the ₹50 Cr floor.`;
      g4Action = `Gate capital release on monthly cash tracking and confirmed IPO timeline; prefer partner funding.`;
    } else {
      g4Status = 'PASS';
      g4Summary = `Company-funded capex ₹${companyCapexCr} Cr leaves ₹${projectedLiquidityAfterCr} Cr liquidity (> ₹50 Cr floor).`;
    }
  }

  const g4: GateResult = {
    gateId: 'G4',
    title: 'G4: Capital Discipline',
    status: g4Status,
    mandatory: true,
    summary: g4Summary,
    assumptions: [
      `Funding split: ₹${companyCapexCr} Cr company-funded vs ₹${partnerCapexCr} Cr partner-funded`,
      `Minimum liquidity floor: ₹${liquidityFloorCr} Cr (available liquidity = cash + undrawn debt)`,
      `${proposal.openingPeriod} baseline liquidity prior to incremental cluster: ₹${relevantLiquidityCr} Cr`,
    ],
    correctiveAction: g4Action,
    metrics: [
      { label: 'Company Capex', value: `₹${companyCapexCr} Cr` },
      { label: 'Partner Capex', value: `₹${partnerCapexCr} Cr` },
      { label: 'Post-Cluster Liquidity', value: `₹${projectedLiquidityAfterCr} Cr` },
    ],
  };

  // G5: Partner & Quality Readiness
  let g5Status: GateResult['status'] = 'PASS';
  let g5Summary = '';
  let g5Action = 'Partner certification and brand/quality audits verified.';

  const needsPartnerCert = proposal.ownershipModel === 'FOFO';
  if (
    proposal.qualityAuditStatus === 'Failed / Pending' ||
    (needsPartnerCert && proposal.partnerCertification === 'Not Certified')
  ) {
    g5Status = 'FAIL';
    g5Summary = `Mandatory partner certification (${proposal.partnerCertification}) or quality audit (${proposal.qualityAuditStatus}) not passed.`;
    g5Action = `Complete regional partner certification pilot and pass Hollins brand/food-safety audit prior to opening.`;
  } else if (
    proposal.qualityAuditStatus === 'Conditional — Minor Findings' ||
    (needsPartnerCert &&
      (proposal.partnerCertification === 'Pilot Active' ||
        proposal.partnerCertification === 'Pending Audit'))
  ) {
    g5Status = 'CONDITIONAL';
    g5Summary = `Partner status "${proposal.partnerCertification}" and quality audit "${proposal.qualityAuditStatus}" require sign-off before tranche release.`;
    g5Action = `Close minor audit findings within 30 days and graduate partner from Pilot to Certified status.`;
  } else {
    g5Status = 'PASS';
    g5Summary = `Partner certification (${proposal.partnerCertification}) and quality audit (${proposal.qualityAuditStatus}) cleared.`;
  }

  const g5: GateResult = {
    gateId: 'G5',
    title: 'G5: Partner & Quality Readiness',
    status: g5Status,
    mandatory: true,
    summary: g5Summary,
    assumptions: [
      `Onboarding rule: Select → Pilot → Certify → Expand in tranches → Monitor`,
      `Brand consistency & food-safety audit is non-negotiable under Hollins master franchise`,
    ],
    correctiveAction: g5Action,
    metrics: [
      { label: 'Partner Status', value: proposal.partnerCertification },
      { label: 'Quality Audit', value: proposal.qualityAuditStatus },
    ],
  };

  const gates = [g1, g2, g3, g4, g5];
  const passedCount = gates.filter((g) => g.status === 'PASS').length;
  const failedMandatoryCount = gates.filter((g) => g.mandatory && g.status === 'FAIL').length;
  const conditionalCount = gates.filter((g) => g.status === 'CONDITIONAL').length;

  // Non-overridable deterministic decision rules
  let decision: ApprovalDecision;
  let executiveSummary: string;
  let nextStepAction: string;

  if (failedMandatoryCount >= 2 || (g1.status === 'FAIL' && simplePaybackYears > 5.2) || g4.status === 'FAIL') {
    if (failedMandatoryCount >= 2 || g1.status === 'FAIL') {
      decision = 'REJECT';
      executiveSummary = `REJECTED: ${failedMandatoryCount} mandatory gate(s) failed. No store opens until unit economics, people, supply, liquidity, and quality are ready.`;
      nextStepAction = gates.find((g) => g.status === 'FAIL')?.correctiveAction ?? 'Restructure proposal.';
    } else {
      decision = 'DEFER';
      executiveSummary = `DEFERRED: Capital or operational readiness gate failed (${gates
        .filter((g) => g.status === 'FAIL')
        .map((g) => g.gateId)
        .join(', ')}). Favourable store payback cannot override mandatory readiness.`;
      nextStepAction = gates.find((g) => g.status === 'FAIL')?.correctiveAction ?? 'Defer until gate cleared.';
    }
  } else if (failedMandatoryCount === 1) {
    decision = 'DEFER';
    const failedGate = gates.find((g) => g.status === 'FAIL')!;
    executiveSummary = `DEFERRED: Mandatory gate ${failedGate.gateId} (${failedGate.title.replace(/^G\d:\s*/, '')}) failed. Passing ${passedCount}/5 other gates cannot override a mandatory readiness block.`;
    nextStepAction = failedGate.correctiveAction;
  } else if (conditionalCount > 0) {
    decision = 'CONDITIONAL APPROVAL';
    executiveSummary = `CONDITIONAL APPROVAL: Zero hard blocks, but ${conditionalCount} gate(s) require pre-opening remediation (${gates
      .filter((g) => g.status === 'CONDITIONAL')
      .map((g) => g.gateId)
      .join(', ')}).`;
    nextStepAction = gates.find((g) => g.status === 'CONDITIONAL')?.correctiveAction ?? 'Resolve conditions.';
  } else {
    decision = 'APPROVE FOR PLANNING';
    executiveSummary = `APPROVED FOR PLANNING: All 5 mandatory gates passed (${proposal.stores} ${proposal.ownershipModel} store(s), ${simplePaybackYears.toFixed(2)} yr payback, ₹${companyCapexCr} Cr company capex).`;
    nextStepAction = 'Release site lease execution and schedule pre-opening readiness verification.';
  }

  return {
    decision,
    simplePaybackYears,
    annualSalesPerStoreLakh,
    companyCapexCr,
    partnerCapexCr,
    totalCapexCr,
    projectedLiquidityAfterCr,
    liquidityFloorCr,
    managersRequired,
    bakeryCapacityAvailable,
    passedCount,
    failedMandatoryCount,
    conditionalCount,
    gates,
    executiveSummary,
    nextStepAction,
  };
}
