export type NavSectionId =
  | 'control-tower'
  | 'launch-engine'
  | 'franchise-2'
  | 'scenario-sim'
  | 'capacity'
  | 'hollins-contract'
  | 'roadmap';

export type PeriodCode = 'FY27' | 'FY28' | 'FY29' | 'FY30' | 'FY31' | 'Jun31';

export type ScenarioPresetId =
  | 'hybrid_recommended'
  | 'coco_acceleration'
  | 'ipo_delayed_12m'
  | 'no_ipo'
  | 'partner_shortfall'
  | 'attrition_bakery_delay';

export type OwnershipModel = 'FOFO' | 'COCO' | 'KIOSK';
export type StoreFormat = 'Metro Anchor' | 'Compact Cluster FOFO' | 'Small-City Compact' | 'Captive Kiosk';
export type MarketCategory = 'Top-8 Metro' | 'Tier-2 Cluster' | 'Captive Transit/Office';
export type PartnerCertificationStatus = 'Certified (Tranche Active)' | 'Pilot Active' | 'Pending Audit' | 'Not Certified';
export type QualityAuditStatus = 'Passed' | 'Conditional — Minor Findings' | 'Failed / Pending';

export interface ClusterProposal {
  id: string;
  clusterName: string;
  location: string;
  marketCategory: MarketCategory;
  stores: number;
  ownershipModel: OwnershipModel;
  storeFormat: StoreFormat;
  dailySalesRs: number;
  upfrontCapexPerStoreLakh: number;
  annualOperatingCashRecoveryLakh: number;
  managersAvailable: number;
  bakeryThroughputRequired: number;
  partnerCertification: PartnerCertificationStatus;
  openingPeriod: PeriodCode;
  qualityAuditStatus: QualityAuditStatus;
  isIllustrative: boolean;
  notes?: string;
}

export type GateId = 'G1' | 'G2' | 'G3' | 'G4' | 'G5';
export type GateStatus = 'PASS' | 'CONDITIONAL' | 'FAIL';
export type ApprovalDecision =
  | 'APPROVE FOR PLANNING'
  | 'CONDITIONAL APPROVAL'
  | 'DEFER'
  | 'REJECT';

export interface GateResult {
  gateId: GateId;
  title: string;
  status: GateStatus;
  mandatory: boolean;
  summary: string;
  assumptions: string[];
  correctiveAction: string;
  metrics: { label: string; value: string }[];
}

export interface GateEvaluation {
  decision: ApprovalDecision;
  simplePaybackYears: number;
  annualSalesPerStoreLakh: number;
  companyCapexCr: number;
  partnerCapexCr: number;
  totalCapexCr: number;
  projectedLiquidityAfterCr: number;
  liquidityFloorCr: number;
  managersRequired: number;
  bakeryCapacityAvailable: number;
  passedCount: number;
  failedMandatoryCount: number;
  conditionalCount: number;
  gates: GateResult[];
  executiveSummary: string;
  nextStepAction: string;
}

export interface ScenarioInputs {
  presetId: ScenarioPresetId;
  cocoOpeningShare: number; // 0 to 1 (in hybrid baseline: 0.15 post-FY28, capped 15 FY27 / 0 FY28)
  enforcePreIpoCocoCap: boolean; // true in baseline: FY27 max 15, FY28 max 0
  partnerFundingFactor: number; // 1.0 = 100% target recruitment; 0.65 = shortfall
  annualClosureRate: number; // 0.037 baseline
  openingPaceMultiplier: number; // 1.0 = proposed rollout schedule
  ipoTiming: 'FY28' | 'FY29_DELAYED' | 'NONE';
  ipoProceedsCr: number; // 650 baseline
  fofoCapexLakh: number; // 60 baseline (80 legacy)
  cocoCapexLakh: number; // 68 baseline
  attritionTargetFY31: number; // 0.20 baseline (0.46 if unfixed)
  academyGradTargetFY31: number; // 600 baseline
  partnerGradTargetFY31: number; // 700 baseline
  bakeryCommissioning: 'FY29' | 'FY30_DELAYED' | 'NONE';
  contractMfgMax: number; // 400 baseline
  kioskRecognitionActive: boolean; // false unless signed
  kioskRecognitionRatio: number; // 0.5
  plannedKiosksAdded: number; // 0 in base; up to 600
}

export interface PeriodSimulationRow {
  period: PeriodCode;
  label: string;
  years: number;
  contractualTarget: number;
  interventionThreshold85: number | null;
  openingFull: number;
  netAdditions: number;
  closures: number;
  grossOpens: number;
  cocoOpens: number;
  fofoOpens: number;
  indiaCoco: number;
  indiaFofo: number;
  overseas: number;
  closingFull: number;
  kiosksTotal: number;
  physicalOutlets: number;
  recognisedContractual: number;
  headroomVs85: number | null;
  headroomVsFullTarget: number;
  cocoCapexCr: number;
  partnerCapexCr: number;
  // Liquidity
  openingLiquidityCr: number;
  operatingBurnCr: number;
  bakeryCapexCr: number;
  transformationCr: number;
  wcMaintenanceCr: number;
  preIpoLiquidityCr: number;
  ipoProceedsCr: number;
  closingLiquidityCr: number;
  floorGapCr: number; // closingLiquidityCr - 50
  // People
  attritionRate: number;
  cocoManagerDemand: number;
  academyGraduates: number;
  cocoManagerGap: number; // demand - supply (>0 means deficit)
  fofoManagerDemand: number;
  partnerGraduates: number;
  fofoManagerGap: number;
  // Supply
  throughputDemand: number;
  existingBakery: number;
  contractProduction: number;
  newBakery: number;
  totalBakeryCapacity: number;
  bakeryCapacityGap: number; // demand - totalCapacity (>0 means deficit)
  bakeryUtilisationPct: number;
}

export interface ScenarioOutput {
  inputs: ScenarioInputs;
  rows: PeriodSimulationRow[];
  summary: {
    totalGrossOpens: number;
    totalCocoOpens: number;
    totalFofoOpens: number;
    totalCompanyCapexCr: number;
    totalPartnerCapexCr: number;
    companyFundingSharePct: number;
    partnerFundingSharePct: number;
    finalFullStores: number;
    finalPhysicalOutlets: number;
    finalRecognisedStores: number;
    finalFofoShareIndiaPct: number;
    preIpoAvailableLiquidityCr: number; // FY28 pre-IPO
    minLiquidityCr: number;
    worstLiquidityPeriod: PeriodCode;
    liquidityFloorShortfallCr: number; // max(0, 50 - minLiquidityCr)
    fy29DelayedShortfallCr: number;
    maxManagerDeficit: number;
    maxBakeryDeficit: number;
    breaches85Count: number;
    june2031RenewalReady: boolean;
    needsWrittenRenegotiationFY28to30: boolean;
  };
}

export interface FranchiseCalcInputs {
  dailySalesRs: number;
  legacyCapexLakh: number;
  proposedCapexLakh: number;
  annualOperatingSavingsLakh: number;
  franchiseRoyaltyPct: number;
  hollinsFofoRoyaltyPct: number;
  marketingFeePct: number;
  supplyPurchasesSharePct: number;
  supplyGrossMarginPct: number;
  partnerSupportCostPct: number;
}

export interface FranchiseUnitEconomics {
  annualSalesLakh: number;
  capexLakh: number;
  annualCashRecoveryLakh: number;
  paybackYears: number;
  netRoyaltySpreadPct: number;
  netRoyaltyLakh: number;
  supplyPurchasesRevenueLakh: number;
  supplyGrossProfitLakh: number;
  partnerSupportCostLakh: number;
  parentContributionLakh: number;
  marketingFeeRestrictedLakh: number;
}

export interface FranchiseCalcOutput {
  legacy: FranchiseUnitEconomics;
  proposed: FranchiseUnitEconomics;
  paybackImprovementYears: number;
  capexReductionLakh: number;
  viableAtTarget: boolean;
}

export type OnboardingStage =
  | 'Select'
  | 'Pilot'
  | 'Certify'
  | 'Expand in tranches'
  | 'Monitor'
  | 'Remediate or Transfer';

export interface FranchisePartnerProfile {
  id: string;
  name: string;
  regionHub: string;
  cities: string;
  storesOperated: number;
  approvedTranche: string;
  stage: OnboardingStage;
  financialReadiness: 'Strong' | 'Adequate' | 'Watchlist';
  auditCompliancePct: number;
  managerCertificationPct: number;
  avgDailySalesRs: number;
  storeContributionPct: number;
  nextDecision: string;
  isIllustrative: boolean;
}

export type ContractOptionId = 'A' | 'B' | 'C' | 'D';

export interface ContractPackage {
  id: ContractOptionId;
  code: string;
  title: string;
  statusLabel: string;
  isSignedByDefault: boolean;
  summary: string;
  targetsByPeriod: Record<PeriodCode, number>;
  kioskCountRecognisedPerUnit: number;
  kioskCapEquivalents: number;
  cocoRoyaltyRatePct: number;
  kioskRoyaltyRatePct: number;
  keyRiskNote: string;
  requestFromHollins: string;
  giveToHollins: string;
  fallback: string;
}

export interface RoadmapInitiative {
  id: string;
  phase: 'FY27–28: Stabilise' | 'FY29–30: Scale' | 'FY31: Secure Renewal';
  title: string;
  owner: string;
  milestone: string;
  dependency: string;
  status: 'Active' | 'In Planning' | 'Gated' | 'Completed';
  gateTrigger: string;
}

export interface ExecutiveException {
  id: string;
  severity: 'CRITICAL' | 'WARNING';
  category: 'Liquidity' | 'Contract' | 'People' | 'Supply' | 'Franchise';
  title: string;
  metricBadge: string;
  summary: string;
  rootCause: string;
  underlyingData: { label: string; value: string }[];
  recommendedAction: string;
  targetSection: NavSectionId;
}
