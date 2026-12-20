import { describe, expect, it } from 'vitest';
import {
  BASELINE_FRANCHISE_CALC_INPUTS,
  BASELINE_SCENARIO_INPUTS,
  ILLUSTRATIVE_PROPOSALS,
  SCENARIO_PRESETS,
} from '../../data/baselineData';
import { evaluateClusterProposal } from '../approvalEngine';
import { evaluateContractPackage } from '../contractEngine';
import { evaluateFranchiseEconomics } from '../franchiseEngine';
import { runScenarioSimulation } from '../scenarioEngine';

describe('SAFFRON COMMAND Deterministic Engines', () => {
  it('reconciles baseline Hybrid scenario 100% to Excel workbook', () => {
    const out = runScenarioSimulation(BASELINE_SCENARIO_INPUTS);

    expect(out.summary.totalGrossOpens).toBe(1713);
    expect(out.summary.totalCompanyCapexCr).toBeCloseTo(145.52, 2);
    expect(out.summary.totalPartnerCapexCr).toBeCloseTo(899.4, 2);
    expect(out.summary.preIpoAvailableLiquidityCr).toBeCloseTo(54.8, 2);
    expect(out.summary.fy29DelayedShortfallCr).toBeCloseTo(76.2, 2);
    expect(out.summary.finalFullStores).toBe(2500);
    expect(out.summary.finalPhysicalOutlets).toBe(2520);
    expect(out.summary.finalRecognisedStores).toBe(2500);

    // Check period-by-period store counts & capacity
    expect(out.rows.map((r) => r.closingFull)).toEqual([
      1200, 1380, 1660, 2020, 2400, 2500,
    ]);
    expect(out.rows.map((r) => r.throughputDemand)).toEqual([
      1207, 1387, 1667, 2027, 2407, 2507,
    ]);
    expect(out.rows.map((r) => r.totalBakeryCapacity)).toEqual([
      1300, 1450, 2350, 2350, 2500, 2600,
    ]);
    expect(out.rows.map((r) => r.cocoManagerDemand)).toEqual([
      297, 222, 230, 220, 209, 54,
    ]);
    expect(out.rows.map((r) => r.fofoManagerDemand)).toEqual([
      279, 373, 463, 574, 642, 186,
    ]);
  });

  it('calculates exact ₹76.2 Cr shortfall under 12-month IPO delay and -₹188.52 Cr under No-IPO', () => {
    const delayed = runScenarioSimulation(SCENARIO_PRESETS.ipo_delayed_12m.inputs);
    const fy29Delayed = delayed.rows.find((r) => r.period === 'FY29')!;
    expect(fy29Delayed.preIpoLiquidityCr).toBeCloseTo(-26.2, 2);
    expect(delayed.summary.liquidityFloorShortfallCr).toBeCloseTo(76.2, 2);

    const noIpo = runScenarioSimulation(SCENARIO_PRESETS.no_ipo.inputs);
    const jun31NoIpo = noIpo.rows.find((r) => r.period === 'Jun31')!;
    expect(jun31NoIpo.closingLiquidityCr).toBeCloseTo(-188.52, 2);
  });

  it('detects manager & bakery capacity deficits under attrition & bakery delay stress', () => {
    const stressed = runScenarioSimulation(SCENARIO_PRESETS.attrition_bakery_delay.inputs);
    expect(stressed.summary.maxManagerDeficit).toBeGreaterThan(0);
    expect(stressed.summary.maxBakeryDeficit).toBeGreaterThan(0);
  });

  it('evaluates Store Launch Approval Gates and forbids overriding failed mandatory gates', () => {
    const baseScenario = runScenarioSimulation(BASELINE_SCENARIO_INPUTS);

    // Viable Pune FOFO cluster -> APPROVE FOR PLANNING
    const viable = evaluateClusterProposal(ILLUSTRATIVE_PROPOSALS[0], baseScenario);
    expect(viable.decision).toBe('APPROVE FOR PLANNING');
    expect(viable.failedMandatoryCount).toBe(0);

    // Unviable NCR COCO expansion -> REJECT (fails G2, G3, G4)
    const unviableCoco = evaluateClusterProposal(ILLUSTRATIVE_PROPOSALS[1], baseScenario);
    expect(unviableCoco.decision).toBe('REJECT');
    expect(unviableCoco.failedMandatoryCount).toBeGreaterThanOrEqual(2);
    expect(unviableCoco.gates.find((g) => g.gateId === 'G4')?.status).toBe('FAIL');

    // Supply-gated Bengaluru wave -> DEFER despite passing commercial payback
    const supplyBlocked = evaluateClusterProposal(ILLUSTRATIVE_PROPOSALS[3], baseScenario);
    expect(supplyBlocked.gates.find((g) => g.gateId === 'G1')?.status).toBe('PASS');
    expect(supplyBlocked.gates.find((g) => g.gateId === 'G3')?.status).toBe('FAIL');
    expect(supplyBlocked.decision).toBe('DEFER');
  });

  it('reconciles Franchise 2.0 calculator to Legacy (7.0 yr) and Proposed (4.40 yr)', () => {
    const res = evaluateFranchiseEconomics(BASELINE_FRANCHISE_CALC_INPUTS);
    expect(res.legacy.annualSalesLakh).toBeCloseTo(94.9, 2);
    expect(res.legacy.annualCashRecoveryLakh).toBeCloseTo(11.43, 2);
    expect(res.legacy.paybackYears).toBeCloseTo(7.0, 2);
    expect(res.proposed.annualCashRecoveryLakh).toBeCloseTo(13.63, 2);
    expect(res.proposed.paybackYears).toBeCloseTo(4.4, 2);
    expect(res.proposed.netRoyaltyLakh).toBeCloseTo(2.37, 2);
    expect(res.proposed.supplyGrossProfitLakh).toBeCloseTo(5.69, 2);
    expect(res.proposed.partnerSupportCostLakh).toBeCloseTo(1.9, 2);
    expect(res.proposed.parentContributionLakh).toBeCloseTo(6.17, 2);
  });

  it('treats unsigned Hollins amendments as inactive until simulated signed', () => {
    const baseScenario = runScenarioSimulation(BASELINE_SCENARIO_INPUTS);
    const unsignedB = evaluateContractPackage('B', false, baseScenario, 300);
    const signedB = evaluateContractPackage('B', true, baseScenario, 300);

    // Unsigned Package B still measures against original 1,500 / 1,800 / 2,100 targets
    expect(unsignedB.periodStatuses[1].contractualTarget).toBe(1500);
    expect(unsignedB.periodStatuses[1].varianceToTarget).toBe(-120);

    // Signed Package B aligns FY28 target to 1,380
    expect(signedB.periodStatuses[1].contractualTarget).toBe(1380);
    expect(signedB.periodStatuses[1].varianceToTarget).toBe(0);
  });
});
