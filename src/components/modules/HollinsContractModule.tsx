import React from 'react';
import { FileCheck2, FileWarning, Scale } from 'lucide-react';
import { CONTRACT_PACKAGES } from '../../data/baselineData';
import type { ContractComparisonResult } from '../../engines/contractEngine';
import { saffronAudio } from '../../engines/saffronAudio';
import type { ContractOptionId } from '../../types/saffron';
import {
  MetricCell,
  Panel,
  SectionHeader,
  StatusBadge,
} from '../shared/EnterpriseUI';

interface HollinsContractModuleProps {
  selectedOption: ContractOptionId;
  isSimulatedSigned: boolean;
  simulatedKiosks: number;
  contractOutput: ContractComparisonResult;
  onChangeConfig: (patch: {
    selectedContractOption?: ContractOptionId;
    isContractAmendmentSigned?: boolean;
    contractSimulatedKiosks?: number;
  }) => void;
}

export const HollinsContractModule: React.FC<HollinsContractModuleProps> = ({
  selectedOption,
  isSimulatedSigned,
  simulatedKiosks,
  contractOutput,
  onChangeConfig,
}) => {
  const activePkg = CONTRACT_PACKAGES[selectedOption];
  const requiresSignature = selectedOption !== 'A';
  const effectiveSigned = selectedOption === 'A' || isSimulatedSigned;

  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Master Franchise Governance — India, Sri Lanka & Nepal (Expiry: June 2031)"
        title="Hollins Contract Management & Negotiation Simulator"
        subtitle="Comparing existing terms, revised interim milestones, blanket kiosk uplift, and format-specific royalty treatment."
        rightSlot={
          effectiveSigned ? (
            <StatusBadge
              label={
                selectedOption === 'A'
                  ? 'Active Signed Contract (Pkg A)'
                  : `Simulated Signed (${activePkg.code})`
              }
              tone="ok"
            />
          ) : (
            <StatusBadge
              label={`Unsigned Proposal (${activePkg.code}) — Existing Terms Enforceable`}
              tone="warn"
            />
          )
        }
      />

      {/* Top Contract Rules & Status KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCell
          label="Selected Negotiation Package"
          value={activePkg.code}
          meta={effectiveSigned ? 'Treated as Signed' : 'UNSIGNED — Package A governs'}
          tone={effectiveSigned ? 'forest' : 'warn'}
        />
        <MetricCell
          label="5-Yr PV Royalty Uplift"
          value={`₹${contractOutput.pvTotalRoyaltyUpliftCr.toFixed(1)} Cr`}
          meta={`COCO ${activePkg.cocoRoyaltyRatePct}% | Kiosk ${activePkg.kioskRoyaltyRatePct}%`}
          tone={contractOutput.pvTotalRoyaltyUpliftCr > 10 ? 'risk' : 'forest'}
        />
        <MetricCell
          label="Avoided Capex vs. COCO"
          value={`₹${contractOutput.avoidedCocoCapexCr.toFixed(1)} Cr`}
          meta={`${simulatedKiosks} kiosks @ ₹18L vs 0.5x COCO`}
          tone="forest"
        />
        <MetricCell
          label="June 2031 Renewal Test"
          value={contractOutput.renewalCompliant2031 ? '2,500 Met' : 'Shortfall Risk'}
          meta="85% threshold ≠ renewal guarantee"
          tone={contractOutput.renewalCompliant2031 ? 'forest' : 'risk'}
        />
      </div>

      {/* 4 Package Comparison Cards */}
      <Panel
        title="Negotiation Package Selector (A–D)"
        subtitle="All proposed amendments remain unsigned until you explicitly toggle a simulated signed scenario."
        headerRight={
          requiresSignature ? (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-[4px] border border-[#D9E0D5] bg-[#F7F8F5] px-3 py-1.5 text-xs font-semibold text-[#123D28]">
              <input
                type="checkbox"
                checked={isSimulatedSigned}
                onChange={(e) => {
                  saffronAudio.unlock();
                  saffronAudio.playCue(e.target.checked ? 'APPROVE' : 'CLICK');
                  onChangeConfig({ isContractAmendmentSigned: e.target.checked });
                }}
                className="accent-[#123D28]"
              />
              Simulate Written Signature for {activePkg.code}
            </label>
          ) : (
            <StatusBadge label="Baseline Signed Agreement" tone="ok" />
          )
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {(['A', 'B', 'C', 'D'] as ContractOptionId[]).map((id) => {
            const pkg = CONTRACT_PACKAGES[id];
            const isSelected = selectedOption === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  saffronAudio.unlock();
                  saffronAudio.playCue(id === 'C' ? 'ALERT' : 'SWITCH');
                  onChangeConfig({
                    selectedContractOption: id,
                    isContractAmendmentSigned: id === 'A' ? true : false,
                  });
                }}
                className={`flex flex-col justify-between rounded-[4px] border p-3.5 text-left transition-colors ${
                  isSelected
                    ? 'border-[#123D28] bg-[#EAF2D9]/55 ring-1 ring-[#123D28]'
                    : 'border-[#D9E0D5] bg-white hover:bg-[#F7F8F5]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#123D28]">{pkg.code}</span>
                    <StatusBadge
                      label={
                        id === 'B'
                          ? 'Preferred'
                          : id === 'C'
                          ? 'Risky Base'
                          : id === 'D'
                          ? 'Compromise'
                          : 'Existing'
                      }
                      tone={
                        id === 'B'
                          ? 'ok'
                          : id === 'C'
                          ? 'risk'
                          : id === 'D'
                          ? 'olive'
                          : 'neutral'
                      }
                    />
                  </div>
                  <div className="mt-1.5 text-xs font-bold text-[#18221D]">
                    {pkg.title}
                  </div>
                  <p className="mt-1 text-[11px] text-[#526058]">{pkg.summary}</p>
                </div>
                <div className="mt-3 border-t border-[#E7ECE4] pt-2 text-[11px] font-semibold text-[#123D28] tabular-nums">
                  COCO: {pkg.cocoRoyaltyRatePct}% · Kiosk Recog: {pkg.kioskCountRecognisedPerUnit}x
                </div>
              </button>
            );
          })}
        </div>

        {/* Kiosk Scale Sensitivity Slider */}
        <div className="mt-4 flex flex-col gap-3 rounded-[4px] border border-[#D9E0D5] bg-[#F7F8F5] p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs">
            <span className="font-bold text-[#123D28]">
              Kiosk Fleet Sensitivity (up to 600 units = 300 store-equiv cap):{' '}
            </span>
            <span className="tabular-nums font-semibold">
              {simulatedKiosks} kiosks
            </span>
            <div className="mt-0.5 text-[11px] text-[#526058]">
              {contractOutput.netKioskEconomicVerdict}
            </div>
          </div>
          <input
            type="range"
            min={20}
            max={600}
            step={20}
            value={simulatedKiosks}
            onChange={(e) =>
              onChangeConfig({ contractSimulatedKiosks: Number(e.target.value) })
            }
            className="w-full accent-[#123D28] sm:w-64"
          />
        </div>
      </Panel>

      {/* Unsigned Status Alert + Schedule Table */}
      {!effectiveSigned && (
        <div className="flex items-start gap-2.5 rounded-[4px] border border-[#FEDF89] bg-[#FFFAEB] p-3.5 text-xs text-[#7A2E0E]">
          <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-[#B54708]" />
          <div>
            <strong>Unsigned Amendment Enforcement Rule:</strong> Because{' '}
            <strong>{activePkg.code}</strong> is currently{' '}
            <span className="underline">unsigned</span>, the compliance table below evaluates your projected network against{' '}
            <strong>Existing Terms (Package A)</strong>. Toggle &ldquo;Simulate Written Signature&rdquo; above to model the post-signing outcome.
          </div>
        </div>
      )}

      <Panel
        title="Annual Contractual Compliance, 85% Floor & 180-Day Cure Schedule"
        subtitle="Three distinct legal tests: (1) Full contractual target, (2) 85% development-rights floor with 180-day cure, and (3) 2,500 outright June 2031 renewal."
        headerRight={
          effectiveSigned ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#123D28]">
              <FileCheck2 className="h-4 w-4" />
              Evaluating {activePkg.code}
            </span>
          ) : undefined
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#D9E0D5] bg-[#123D28] text-[11px] font-semibold uppercase tracking-wide text-white">
                <th className="px-2.5 py-2">Milestone</th>
                <th className="px-2.5 py-2 text-right">Full Stores</th>
                <th className="px-2.5 py-2 text-right">Kiosk Equiv.</th>
                <th className="px-2.5 py-2 text-right">Recognised</th>
                <th className="px-2.5 py-2 text-right">Contract Target</th>
                <th className="px-2.5 py-2 text-right">85% Floor</th>
                <th className="px-2.5 py-2 text-right">Target Variance</th>
                <th className="px-2.5 py-2 text-right">85% Headroom</th>
                <th className="px-2.5 py-2">180-Day Cure</th>
                <th className="px-2.5 py-2">Compliance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7ECE4] tabular-nums">
              {contractOutput.periodStatuses.map((p) => (
                <tr key={p.period}>
                  <td className="px-2.5 py-2 font-bold text-[#123D28]">{p.label}</td>
                  <td className="px-2.5 py-2 text-right">
                    {p.projectedFullStores.toLocaleString('en-IN')}
                  </td>
                  <td className="px-2.5 py-2 text-right">{p.recognisedKioskEquiv}</td>
                  <td className="px-2.5 py-2 text-right font-semibold">
                    {p.recognisedTotal.toLocaleString('en-IN')}
                  </td>
                  <td className="px-2.5 py-2 text-right">
                    {p.contractualTarget.toLocaleString('en-IN')}
                  </td>
                  <td className="px-2.5 py-2 text-right">
                    {p.threshold85 !== null
                      ? p.threshold85.toLocaleString('en-IN')
                      : 'N/A'}
                  </td>
                  <td
                    className={`px-2.5 py-2 text-right font-semibold ${
                      p.varianceToTarget < 0 ? 'text-[#B54708]' : 'text-[#123D28]'
                    }`}
                  >
                    {p.varianceToTarget >= 0 ? '+' : ''}
                    {p.varianceToTarget}
                  </td>
                  <td
                    className={`px-2.5 py-2 text-right font-semibold ${
                      p.headroomTo85 !== null && p.headroomTo85 < 0
                        ? 'text-[#B42318]'
                        : 'text-[#123D28]'
                    }`}
                  >
                    {p.headroomTo85 !== null
                      ? `${p.headroomTo85 >= 0 ? '+' : ''}${p.headroomTo85}`
                      : 'N/A'}
                  </td>
                  <td className="px-2.5 py-2 text-[11px] text-[#526058]">
                    {p.cureWindowApplies
                      ? 'Available (180d)'
                      : 'Runs past Jun 2031 expiry'}
                  </td>
                  <td className="px-2.5 py-2">
                    <StatusBadge
                      label={p.statusLabel}
                      tone={
                        p.statusLabel === 'ON TARGET'
                          ? 'ok'
                          : p.statusLabel === 'BREACH RISK (<85%)'
                          ? 'risk'
                          : 'warn'
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* Negotiation Playbook & Legal Mechanics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel
          title={`${activePkg.code}: Negotiation Playbook`}
          subtitle={activePkg.keyRiskNote}
        >
          <div className="space-y-2.5 text-xs">
            <div className="rounded-[4px] bg-[#F7F8F5] p-2.5">
              <span className="font-bold text-[#123D28]">Request from Hollins: </span>
              {activePkg.requestFromHollins}
            </div>
            <div className="rounded-[4px] bg-[#F7F8F5] p-2.5">
              <span className="font-bold text-[#123D28]">Give to Hollins: </span>
              {activePkg.giveToHollins}
            </div>
            <div className="rounded-[4px] bg-[#F7F8F5] p-2.5">
              <span className="font-bold text-[#123D28]">Fallback Position: </span>
              {activePkg.fallback}
            </div>
          </div>
        </Panel>

        <Panel
          title="180-Day Cure Period & June 2031 Renewal Mechanics"
          subtitle="Critical contractual distinctions highlighted in case & external QSR precedents."
          headerRight={<Scale className="h-4 w-4 text-[#123D28]" />}
        >
          <ul className="space-y-2 text-xs text-[#18221D]">
            <li>
              <strong className="text-[#123D28]">85% Intervention Test:</strong>{' '}
              Falling below 85% of an annual target triggers a 180-day cure period; uncured default allows Hollins to withdraw <em>new store development rights</em> (existing stores remain with Saffron Table).
            </li>
            <li>
              <strong className="text-[#123D28]">Cure Window Limitation:</strong>{' '}
              The 180-day cure protects FY27–FY30 interim shortfalls, but for March 2031 and June 2031 the cure window extends past the June 2031 contract expiry and offers no renewal shield.
            </li>
            <li>
              <strong className="text-[#123D28]">June 2031 Renewal Test:</strong>{' '}
              Requires 2,500 stores outright for automatic 10-year renewal; otherwise renewal is at Hollins&apos; discretion.
            </li>
            <li>
              <strong className="text-[#123D28]">Commercial Leverage:</strong>{' '}
              Saffron Table pays Hollins ~₹61 Cr/yr in royalties today; replacing the master franchisee takes Hollins 2–3 years, creating strong mutual incentive for Package B milestone alignment (supported by Burger King India / Sapphire RHP precedents).
            </li>
          </ul>
        </Panel>
      </div>
    </div>
  );
};
