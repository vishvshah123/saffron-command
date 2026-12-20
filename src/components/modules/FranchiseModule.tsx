import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { BASELINE_FRANCHISE_CALC_INPUTS } from '../../data/baselineData';
import { saffronAudio } from '../../engines/saffronAudio';
import type {
  FranchiseCalcInputs,
  FranchiseCalcOutput,
  FranchisePartnerProfile,
  OnboardingStage,
} from '../../types/saffron';
import {
  IllustrativeTag,
  MetricCell,
  Panel,
  SectionHeader,
  StatusBadge,
} from '../shared/EnterpriseUI';

interface FranchiseModuleProps {
  inputs: FranchiseCalcInputs;
  output: FranchiseCalcOutput;
  partners: FranchisePartnerProfile[];
  onUpdateInputs: (patch: Partial<FranchiseCalcInputs>) => void;
  onUpdatePartnerStage: (partnerId: string, stage: OnboardingStage) => void;
}

const ONBOARDING_STAGES: OnboardingStage[] = [
  'Select',
  'Pilot',
  'Certify',
  'Expand in tranches',
  'Monitor',
  'Remediate or Transfer',
];

export const FranchiseModule: React.FC<FranchiseModuleProps> = ({
  inputs,
  output,
  partners,
  onUpdateInputs,
  onUpdatePartnerStage,
}) => {
  const { legacy, proposed } = output;

  const setNum = (key: keyof FranchiseCalcInputs, val: number) =>
    onUpdateInputs({ [key]: val });

  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Franchise 2.0 Unit Economics & Regional Partner Governance"
        title="Franchise 2.0 Module"
        subtitle="Fixing the 7.0-year single-unit franchise failure trap through ₹60L compact fit-outs, ₹2.2L shared operating savings, and tranche-gated multi-unit regional partners."
        rightSlot={
          <button
            type="button"
            onClick={() => onUpdateInputs(BASELINE_FRANCHISE_CALC_INPUTS)}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D9E0D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#123D28] hover:bg-[#F7F8F5]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Calculator
          </button>
        }
      />

      {/* Top Headline Transformation Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCell
          label="Legacy FOFO Payback"
          value={`${legacy.paybackYears.toFixed(2)} yrs`}
          meta={`₹${legacy.capexLakh.toFixed(0)}L capex · ₹${legacy.annualCashRecoveryLakh.toFixed(2)}L/yr recovery`}
          tone="risk"
        />
        <MetricCell
          label="Franchise 2.0 Payback"
          value={`${proposed.paybackYears.toFixed(2)} yrs`}
          meta={`₹${proposed.capexLakh.toFixed(0)}L capex · ₹${proposed.annualCashRecoveryLakh.toFixed(2)}L/yr recovery`}
          tone={output.viableAtTarget ? 'forest' : 'warn'}
        />
        <MetricCell
          label="Saffron Net Royalty Spread"
          value={`${proposed.netRoyaltySpreadPct.toFixed(2)}%`}
          meta={`${inputs.franchiseRoyaltyPct.toFixed(1)}% charged − ${inputs.hollinsFofoRoyaltyPct.toFixed(1)}% Hollins`}
          tone="forest"
        />
        <MetricCell
          label="Est. Parent Contribution / Store"
          value={`₹${proposed.parentContributionLakh.toFixed(2)}L/yr`}
          meta="Net royalty + supply GM − support"
          tone="forest"
        />
      </div>

      {/* Interactive Calculator + Side-by-Side Comparison */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Controls */}
        <Panel
          className="xl:col-span-5"
          title="Interactive Viability Parameters"
          subtitle="Adjust daily sales, capex, operating savings, and royalty terms."
        >
          <div className="space-y-3.5 text-xs">
            <div>
              <div className="flex justify-between font-semibold">
                <span>Daily Store Sales (₹)</span>
                <span className="tabular-nums text-[#123D28]">
                  ₹{inputs.dailySalesRs.toLocaleString('en-IN')}/day
                </span>
              </div>
              <input
                type="range"
                min={18000}
                max={40000}
                step={500}
                value={inputs.dailySalesRs}
                onChange={(e) => setNum('dailySalesRs', Number(e.target.value))}
                className="mt-1 w-full accent-[#123D28]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold">Legacy Capex (₹L)</label>
                <input
                  type="number"
                  min={40}
                  max={120}
                  step={1}
                  value={inputs.legacyCapexLakh}
                  onChange={(e) =>
                    setNum('legacyCapexLakh', Math.max(10, Number(e.target.value) || 80))
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2.5 py-1.5 tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold">Proposed 2.0 Capex (₹L)</label>
                <input
                  type="number"
                  min={35}
                  max={100}
                  step={1}
                  value={inputs.proposedCapexLakh}
                  onChange={(e) =>
                    setNum('proposedCapexLakh', Math.max(10, Number(e.target.value) || 60))
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2.5 py-1.5 tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold">
                <span>Annual Operating Savings (₹ Lakh/store)</span>
                <span className="tabular-nums text-[#123D28]">
                  ₹{inputs.annualOperatingSavingsLakh.toFixed(2)}L
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={0.1}
                value={inputs.annualOperatingSavingsLakh}
                onChange={(e) =>
                  setNum('annualOperatingSavingsLakh', Number(e.target.value))
                }
                className="mt-1 w-full accent-[#123D28]"
              />
              <div className="mt-0.5 text-[11px] text-[#526058]">
                Target ₹2.2L = ₹1.2L shared cluster overhead + ₹1.0L delivery/waste discipline
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 border-t border-[#E7ECE4] pt-3">
              <div>
                <label className="block font-semibold">Franchise Royalty %</label>
                <input
                  type="number"
                  min={2}
                  max={12}
                  step={0.5}
                  value={inputs.franchiseRoyaltyPct}
                  onChange={(e) =>
                    setNum('franchiseRoyaltyPct', Number(e.target.value) || 0)
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1.5 tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold">Hollins FOFO %</label>
                <input
                  type="number"
                  min={2}
                  max={10}
                  step={0.5}
                  value={inputs.hollinsFofoRoyaltyPct}
                  onChange={(e) =>
                    setNum('hollinsFofoRoyaltyPct', Number(e.target.value) || 0)
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1.5 tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold">Marketing Fee %</label>
                <input
                  type="number"
                  min={0}
                  max={8}
                  step={0.5}
                  value={inputs.marketingFeePct}
                  onChange={(e) =>
                    setNum('marketingFeePct', Number(e.target.value) || 0)
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1.5 tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold">Supply Gross Margin %</label>
                <input
                  type="number"
                  min={5}
                  max={40}
                  step={1}
                  value={inputs.supplyGrossMarginPct}
                  onChange={(e) =>
                    setNum('supplyGrossMarginPct', Number(e.target.value) || 0)
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1.5 tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold">Partner Support Cost %</label>
                <input
                  type="number"
                  min={0}
                  max={6}
                  step={0.5}
                  value={inputs.partnerSupportCostPct}
                  onChange={(e) =>
                    setNum('partnerSupportCostPct', Number(e.target.value) || 0)
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1.5 tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </Panel>

        {/* Side-by-Side Comparison Table */}
        <Panel
          className="xl:col-span-7"
          title="Legacy vs. Proposed Franchise 2.0 Unit & Parent Economics"
          subtitle="Side-by-side comparison preserving strict accounting boundaries."
          headerRight={
            <StatusBadge
              label={
                output.viableAtTarget
                  ? 'Target ≤4.5 Yrs Met'
                  : 'Exceeds 4.5 Yr Target'
              }
              tone={output.viableAtTarget ? 'ok' : 'warn'}
            />
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#D9E0D5] bg-[#123D28] text-[11px] font-semibold uppercase tracking-wide text-white">
                  <th className="px-3 py-2">Economic Metric</th>
                  <th className="px-3 py-2 text-right">Legacy Single-Unit</th>
                  <th className="px-3 py-2 text-right">Proposed Franchise 2.0</th>
                  <th className="px-3 py-2 text-right">Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7ECE4] tabular-nums">
                <tr>
                  <td className="px-3 py-2 font-medium">Annualised Store Sales</td>
                  <td className="px-3 py-2 text-right">₹{legacy.annualSalesLakh.toFixed(2)}L</td>
                  <td className="px-3 py-2 text-right">₹{proposed.annualSalesLakh.toFixed(2)}L</td>
                  <td className="px-3 py-2 text-right text-[#526058]">—</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium">Upfront Franchisee Capex</td>
                  <td className="px-3 py-2 text-right">₹{legacy.capexLakh.toFixed(2)}L</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#123D28]">
                    ₹{proposed.capexLakh.toFixed(2)}L
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-[#123D28]">
                    -₹{output.capexReductionLakh.toFixed(2)}L
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium">
                    Annual Cash Recovery (Payback Proxy, Not EBITDA)
                  </td>
                  <td className="px-3 py-2 text-right">₹{legacy.annualCashRecoveryLakh.toFixed(2)}L</td>
                  <td className="px-3 py-2 text-right font-semibold text-[#123D28]">
                    ₹{proposed.annualCashRecoveryLakh.toFixed(2)}L
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-[#123D28]">
                    +₹{(proposed.annualCashRecoveryLakh - legacy.annualCashRecoveryLakh).toFixed(2)}L
                  </td>
                </tr>
                <tr className="bg-[#EAF2D9]/55">
                  <td className="px-3 py-2 font-bold text-[#123D28]">
                    Simple Payback Period
                  </td>
                  <td className="px-3 py-2 text-right font-bold text-[#B42318]">
                    {legacy.paybackYears.toFixed(2)} yrs
                  </td>
                  <td className="px-3 py-2 text-right font-bold text-[#123D28]">
                    {proposed.paybackYears.toFixed(2)} yrs
                  </td>
                  <td className="px-3 py-2 text-right font-bold text-[#123D28]">
                    -{output.paybackImprovementYears.toFixed(2)} yrs
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium">
                    Net Royalty to Saffron Table ({proposed.netRoyaltySpreadPct.toFixed(2)}%)
                  </td>
                  <td className="px-3 py-2 text-right">₹{legacy.netRoyaltyLakh.toFixed(2)}L</td>
                  <td className="px-3 py-2 text-right">₹{proposed.netRoyaltyLakh.toFixed(2)}L</td>
                  <td className="px-3 py-2 text-right text-[#526058]">Retained 8%</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-[#526058]">
                    Supply Purchases ({inputs.supplyPurchasesSharePct}% of sales — Revenue, Not Profit)
                  </td>
                  <td className="px-3 py-2 text-right text-[#526058]">
                    ₹{legacy.supplyPurchasesRevenueLakh.toFixed(2)}L
                  </td>
                  <td className="px-3 py-2 text-right text-[#526058]">
                    ₹{proposed.supplyPurchasesRevenueLakh.toFixed(2)}L
                  </td>
                  <td className="px-3 py-2 text-right text-[#526058]">Pass-through base</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium">
                    Supply Gross Margin ({inputs.supplyGrossMarginPct}% Assumed Margin)
                  </td>
                  <td className="px-3 py-2 text-right">₹{legacy.supplyGrossProfitLakh.toFixed(2)}L</td>
                  <td className="px-3 py-2 text-right">₹{proposed.supplyGrossProfitLakh.toFixed(2)}L</td>
                  <td className="px-3 py-2 text-right text-[#526058]">Supply margin</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium">
                    Partner Support &amp; Supervision Cost ({inputs.partnerSupportCostPct}%)
                  </td>
                  <td className="px-3 py-2 text-right text-[#B54708]">
                    -₹{legacy.partnerSupportCostLakh.toFixed(2)}L
                  </td>
                  <td className="px-3 py-2 text-right text-[#B54708]">
                    -₹{proposed.partnerSupportCostLakh.toFixed(2)}L
                  </td>
                  <td className="px-3 py-2 text-right text-[#526058]">Assumed cost</td>
                </tr>
                <tr className="bg-[#F7F8F5] font-bold">
                  <td className="px-3 py-2 text-[#123D28]">
                    Estimated Parent Contribution (per FOFO Store/yr)
                  </td>
                  <td className="px-3 py-2 text-right text-[#123D28]">
                    ₹{legacy.parentContributionLakh.toFixed(2)}L
                  </td>
                  <td className="px-3 py-2 text-right text-[#123D28]">
                    ₹{proposed.parentContributionLakh.toFixed(2)}L
                  </td>
                  <td className="px-3 py-2 text-right text-[#526058]">Pre-overhead</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-[#526058]">
                    Marketing Fee ({inputs.marketingFeePct}% — Restricted Brand Fund Proxy)
                  </td>
                  <td className="px-3 py-2 text-right text-[#526058]">
                    ₹{legacy.marketingFeeRestrictedLakh.toFixed(2)}L
                  </td>
                  <td className="px-3 py-2 text-right text-[#526058]">
                    ₹{proposed.marketingFeeRestrictedLakh.toFixed(2)}L
                  </td>
                  <td className="px-3 py-2 text-right text-[#526058]">Non-profit pool</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-3 rounded-[4px] border border-[#D9E0D5] bg-[#F7F8F5] px-3 py-2 text-[11px] text-[#526058]">
            <strong className="text-[#123D28]">Accounting Guardrails:</strong>{' '}
            (1) The 30% supply purchases (₹{proposed.supplyPurchasesRevenueLakh.toFixed(2)}L/store) are gross supply revenue, NOT Saffron Table profit; only the separately labelled {inputs.supplyGrossMarginPct}% supply gross margin contributes to parent earnings. (2) Store cash recovery is a payback-derived proxy and must NOT be equated to store EBITDA.
          </div>
        </Panel>
      </div>

      {/* Onboarding Pipeline */}
      <Panel
        title="Multi-Unit Franchise Partner Onboarding Pipeline"
        subtitle="Replacing single-store fragility with staged capital and quality governance."
      >
        <div className="flex flex-wrap items-center gap-2">
          {ONBOARDING_STAGES.map((stage, i) => (
            <React.Fragment key={stage}>
              <div className="rounded-[4px] border border-[#C5D89B] bg-[#EAF2D9] px-3 py-1.5 text-xs font-bold text-[#123D28]">
                {i + 1}. {stage}
              </div>
              {i < ONBOARDING_STAGES.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 text-[#526058]" />
              )}
            </React.Fragment>
          ))}
        </div>
      </Panel>

      {/* Regional Partner Profiles */}
      <Panel
        title="Regional Franchise Partner Portfolio"
        subtitle="Simulated partner scorecards governing tranche expansion vs. remediation/transfer (eliminating ₹50L automatic buybacks)."
        headerRight={<IllustrativeTag text="Simulated Partner Data" />}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#D9E0D5] bg-[#F7F8F5] text-[11px] font-semibold uppercase tracking-wide text-[#526058]">
                <th className="px-2.5 py-2">Partner &amp; Hub</th>
                <th className="px-2.5 py-2 text-right">Stores</th>
                <th className="px-2.5 py-2">Approved Tranche</th>
                <th className="px-2.5 py-2">Financial</th>
                <th className="px-2.5 py-2 text-right">Audit %</th>
                <th className="px-2.5 py-2 text-right">Mgr Cert %</th>
                <th className="px-2.5 py-2 text-right">Contrib. %</th>
                <th className="px-2.5 py-2">Onboarding Stage</th>
                <th className="px-2.5 py-2">Next Development Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7ECE4] tabular-nums">
              {partners.map((p) => (
                <tr key={p.id}>
                  <td className="px-2.5 py-2">
                    <div className="font-bold text-[#123D28]">{p.name}</div>
                    <div className="text-[11px] text-[#526058]">
                      {p.regionHub} · {p.cities}
                    </div>
                  </td>
                  <td className="px-2.5 py-2 text-right font-semibold">
                    {p.storesOperated}
                  </td>
                  <td className="px-2.5 py-2">{p.approvedTranche}</td>
                  <td className="px-2.5 py-2">
                    <StatusBadge
                      label={p.financialReadiness}
                      tone={
                        p.financialReadiness === 'Strong'
                          ? 'ok'
                          : p.financialReadiness === 'Adequate'
                          ? 'olive'
                          : 'risk'
                      }
                    />
                  </td>
                  <td className="px-2.5 py-2 text-right font-semibold">
                    {p.auditCompliancePct}%
                  </td>
                  <td className="px-2.5 py-2 text-right font-semibold">
                    {p.managerCertificationPct}%
                  </td>
                  <td className="px-2.5 py-2 text-right font-semibold">
                    {p.storeContributionPct.toFixed(1)}%
                  </td>
                  <td className="px-2.5 py-2">
                    <select
                      value={p.stage}
                      onChange={(e) => {
                        saffronAudio.unlock();
                        const nextStage = e.target.value as OnboardingStage;
                        saffronAudio.playCue(
                          nextStage === 'Remediate or Transfer'
                            ? 'ALERT'
                            : 'APPROVE'
                        );
                        onUpdatePartnerStage(p.id, nextStage);
                      }}
                      className="rounded-[4px] border border-[#D9E0D5] bg-white px-2 py-1 text-[11px] font-medium focus:border-[#123D28] focus:outline-none"
                    >
                      {ONBOARDING_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2.5 py-2 text-[11px] text-[#18221D]">
                    {p.nextDecision}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
};
