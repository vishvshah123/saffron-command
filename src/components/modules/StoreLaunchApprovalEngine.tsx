import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Plus,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { evaluateClusterProposal } from '../../engines/approvalEngine';
import { saffronAudio } from '../../engines/saffronAudio';
import type {
  ApprovalDecision,
  ClusterProposal,
  GateStatus,
  MarketCategory,
  OwnershipModel,
  PartnerCertificationStatus,
  PeriodCode,
  QualityAuditStatus,
  ScenarioOutput,
  StoreFormat,
} from '../../types/saffron';
import {
  IllustrativeTag,
  MetricCell,
  Panel,
  SectionHeader,
  StatusBadge,
} from '../shared/EnterpriseUI';

interface StoreLaunchApprovalEngineProps {
  proposals: ClusterProposal[];
  selectedProposalId: string;
  scenarioOutput: ScenarioOutput;
  onSelectProposal: (id: string) => void;
  onSaveProposal: (proposal: ClusterProposal) => void;
}

const DECISION_STYLES: Record<
  ApprovalDecision,
  { bg: string; border: string; text: string; badge: 'ok' | 'warn' | 'risk' }
> = {
  'APPROVE FOR PLANNING': {
    bg: 'bg-[#EAF2D9]',
    border: 'border-[#87A844]',
    text: 'text-[#123D28]',
    badge: 'ok',
  },
  'CONDITIONAL APPROVAL': {
    bg: 'bg-[#FFFAEB]',
    border: 'border-[#FEDF89]',
    text: 'text-[#B54708]',
    badge: 'warn',
  },
  DEFER: {
    bg: 'bg-[#FEF3F2]',
    border: 'border-[#FECDCA]',
    text: 'text-[#B42318]',
    badge: 'risk',
  },
  REJECT: {
    bg: 'bg-[#FEF3F2]',
    border: 'border-[#B42318]',
    text: 'text-[#B42318]',
    badge: 'risk',
  },
};

function gateBadgeTone(status: GateStatus): 'ok' | 'warn' | 'risk' {
  if (status === 'PASS') return 'ok';
  if (status === 'CONDITIONAL') return 'warn';
  return 'risk';
}

export const StoreLaunchApprovalEngine: React.FC<
  StoreLaunchApprovalEngineProps
> = ({
  proposals,
  selectedProposalId,
  scenarioOutput,
  onSelectProposal,
  onSaveProposal,
}) => {
  const activeProposal =
    proposals.find((p) => p.id === selectedProposalId) ?? proposals[0];

  const [draft, setDraft] = useState<ClusterProposal>(activeProposal);
  const [trackedProposalId, setTrackedProposalId] = useState<string>(
    activeProposal.id
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  if (trackedProposalId !== activeProposal.id) {
    setTrackedProposalId(activeProposal.id);
    setDraft(activeProposal);
    setValidationError(null);
  }

  const evaluation = useMemo(
    () => evaluateClusterProposal(draft, scenarioOutput),
    [draft, scenarioOutput]
  );

  const handleField = <K extends keyof ClusterProposal>(
    key: K,
    value: ClusterProposal[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleCreateBlank = () => {
    const fresh: ClusterProposal = {
      id: `prop-custom-${Date.now()}`,
      clusterName: 'New Regional Cluster Proposal',
      location: 'Ahmedabad, Gujarat',
      marketCategory: 'Tier-2 Cluster',
      stores: 10,
      ownershipModel: 'FOFO',
      storeFormat: 'Compact Cluster FOFO',
      dailySalesRs: 26000,
      upfrontCapexPerStoreLakh: 60,
      annualOperatingCashRecoveryLakh: 13.63,
      managersAvailable: 10,
      bakeryThroughputRequired: 10,
      partnerCertification: 'Certified (Tranche Active)',
      openingPeriod: 'FY28',
      qualityAuditStatus: 'Passed',
      isIllustrative: false,
      notes: 'Custom management evaluation submission.',
    };
    setDraft(fresh);
    onSaveProposal(fresh);
  };

  const handleSaveToQueue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.clusterName.trim() || !draft.location.trim()) {
      setValidationError('Cluster name and location are required.');
      return;
    }
    if (
      draft.stores <= 0 ||
      draft.dailySalesRs <= 0 ||
      draft.upfrontCapexPerStoreLakh <= 0 ||
      draft.annualOperatingCashRecoveryLakh <= 0
    ) {
      setValidationError(
        'Store count, daily sales, capex, and cash recovery must be positive numbers.'
      );
      return;
    }
    setValidationError(null);
    saffronAudio.unlock();
    if (evaluation.decision === 'APPROVE FOR PLANNING') {
      saffronAudio.playCue('APPROVE');
    } else if (evaluation.decision === 'CONDITIONAL APPROVAL') {
      saffronAudio.playCue('CONDITIONAL');
    } else {
      saffronAudio.playCue('BLOCK');
    }
    onSaveProposal(draft);
  };

  const dStyle = DECISION_STYLES[evaluation.decision];

  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Store Launch Governance · Five Mandatory Gates"
        title="Store Launch Approval Engine"
        subtitle="No site gets capital or a lease until payback, trained managers, bakery capacity, liquidity headroom, and partner quality all check out."
        rightSlot={
          <>
            <StatusBadge
              label="No Overrides on Failed Gates"
              tone="olive"
            />
            <button
              type="button"
              onClick={() => {
                saffronAudio.unlock();
                saffronAudio.playCue('CLICK');
                handleCreateBlank();
              }}
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#123D28] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#174B32]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Cluster Pitch
            </button>
          </>
        }
      />

      {/* Preloaded Proposal Selector */}
      <Panel
        title="Cluster Proposals on Review"
        subtitle="Pick a sample pitch to compare a viable Franchise 2.0 rollout against capital-blocked or supply-blocked batches, or tweak the numbers below."
      >
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-4">
          {proposals.map((p) => {
            const ev = evaluateClusterProposal(p, scenarioOutput);
            const isSelected = p.id === draft.id;
            const style = DECISION_STYLES[ev.decision];
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  saffronAudio.unlock();
                  if (ev.decision === 'APPROVE FOR PLANNING') {
                    saffronAudio.playCue('APPROVE');
                  } else if (ev.decision === 'CONDITIONAL APPROVAL') {
                    saffronAudio.playCue('CONDITIONAL');
                  } else {
                    saffronAudio.playCue('BLOCK');
                  }
                  onSelectProposal(p.id);
                }}
                className={`flex flex-col justify-between rounded-[4px] border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[#123D28] bg-[#EAF2D9]/45 ring-1 ring-[#123D28]'
                    : 'border-[#D9E0D5] bg-white hover:bg-[#F7F8F5]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    {p.isIllustrative ? (
                      <IllustrativeTag text="Illustrative" />
                    ) : (
                      <StatusBadge label="Custom" tone="neutral" />
                    )}
                    <StatusBadge label={ev.decision} tone={style.badge} />
                  </div>
                  <div className="mt-2 text-xs font-bold text-[#123D28]">
                    {p.clusterName}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#526058]">
                    {p.stores} {p.ownershipModel} · {p.location} · {p.openingPeriod}
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-[#E7ECE4] pt-2 text-[11px] tabular-nums text-[#526058]">
                  <span>Payback: {ev.simplePaybackYears.toFixed(2)} yrs</span>
                  <span>
                    Gates: {ev.passedCount}/5 pass
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </Panel>

      {/* Main Split: Submission Form (Left) + Deterministic Gate Verdict (Right) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Form */}
        <Panel
          className="xl:col-span-5"
          title="Proposed Expansion Cluster Parameters"
          subtitle="All changes recalculate the 5 gates instantaneously."
          headerRight={draft.isIllustrative ? <IllustrativeTag /> : undefined}
        >
          <form onSubmit={handleSaveToQueue} className="space-y-3 text-xs">
            {validationError && (
              <div className="rounded-[4px] border border-[#FECDCA] bg-[#FEF3F2] px-3 py-2 text-xs font-medium text-[#B42318]">
                {validationError}
              </div>
            )}

            <div>
              <label className="block font-semibold text-[#18221D]">
                Cluster Name
              </label>
              <input
                type="text"
                value={draft.clusterName}
                onChange={(e) => handleField('clusterName', e.target.value)}
                className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs focus:border-[#123D28] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-semibold text-[#18221D]">
                  Location
                </label>
                <input
                  type="text"
                  value={draft.location}
                  onChange={(e) => handleField('location', e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs focus:border-[#123D28] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#18221D]">
                  Market Category
                </label>
                <select
                  value={draft.marketCategory}
                  onChange={(e) =>
                    handleField('marketCategory', e.target.value as MarketCategory)
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs focus:border-[#123D28] focus:outline-none"
                >
                  <option value="Top-8 Metro">Top-8 Metro</option>
                  <option value="Tier-2 Cluster">Tier-2 Cluster</option>
                  <option value="Captive Transit/Office">
                    Captive Transit/Office
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <label className="block font-semibold text-[#18221D]">
                  Number of Stores
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={draft.stores}
                  onChange={(e) =>
                    handleField('stores', Math.max(1, Number(e.target.value) || 1))
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#18221D]">
                  Ownership Model
                </label>
                <select
                  value={draft.ownershipModel}
                  onChange={(e) =>
                    handleField('ownershipModel', e.target.value as OwnershipModel)
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs focus:border-[#123D28] focus:outline-none"
                >
                  <option value="FOFO">FOFO (Partner-funded)</option>
                  <option value="COCO">COCO (Company-funded)</option>
                  <option value="KIOSK">KIOSK (Captive Pilot)</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#18221D]">
                  Opening Period
                </label>
                <select
                  value={draft.openingPeriod}
                  onChange={(e) =>
                    handleField('openingPeriod', e.target.value as PeriodCode)
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs focus:border-[#123D28] focus:outline-none"
                >
                  <option value="FY27">FY27 (Mar 2027)</option>
                  <option value="FY28">FY28 (Mar 2028)</option>
                  <option value="FY29">FY29 (Mar 2029)</option>
                  <option value="FY30">FY30 (Mar 2030)</option>
                  <option value="FY31">FY31 (Mar 2031)</option>
                  <option value="Jun31">Jun 2031</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#18221D]">
                Store Format
              </label>
              <select
                value={draft.storeFormat}
                onChange={(e) =>
                  handleField('storeFormat', e.target.value as StoreFormat)
                }
                className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs focus:border-[#123D28] focus:outline-none"
              >
                <option value="Compact Cluster FOFO">Compact Cluster FOFO</option>
                <option value="Metro Anchor">Metro Anchor</option>
                <option value="Small-City Compact">Small-City Compact</option>
                <option value="Captive Kiosk">Captive Kiosk</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block font-semibold text-[#18221D]">
                  Est. Daily Sales (₹)
                </label>
                <input
                  type="number"
                  min={5000}
                  step={500}
                  value={draft.dailySalesRs}
                  onChange={(e) =>
                    handleField('dailySalesRs', Number(e.target.value) || 0)
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#18221D]">
                  Upfront Capex (₹L/store)
                </label>
                <input
                  type="number"
                  min={5}
                  step={1}
                  value={draft.upfrontCapexPerStoreLakh}
                  onChange={(e) =>
                    handleField(
                      'upfrontCapexPerStoreLakh',
                      Number(e.target.value) || 0
                    )
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#18221D]">
                  Cash Recovery (₹L/yr)
                </label>
                <input
                  type="number"
                  min={1}
                  step={0.1}
                  value={draft.annualOperatingCashRecoveryLakh}
                  onChange={(e) =>
                    handleField(
                      'annualOperatingCashRecoveryLakh',
                      Number(e.target.value) || 0
                    )
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-semibold text-[#18221D]">
                  Certified Managers Available
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft.managersAvailable}
                  onChange={(e) =>
                    handleField(
                      'managersAvailable',
                      Math.max(0, Number(e.target.value) || 0)
                    )
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#18221D]">
                  Bakery Throughput Req. (Equiv.)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft.bakeryThroughputRequired}
                  onChange={(e) =>
                    handleField(
                      'bakeryThroughputRequired',
                      Math.max(0, Number(e.target.value) || 0)
                    )
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-[#123D28] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-semibold text-[#18221D]">
                  Franchise Partner Certification
                </label>
                <select
                  value={draft.partnerCertification}
                  onChange={(e) =>
                    handleField(
                      'partnerCertification',
                      e.target.value as PartnerCertificationStatus
                    )
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs focus:border-[#123D28] focus:outline-none"
                >
                  <option value="Certified (Tranche Active)">
                    Certified (Tranche Active)
                  </option>
                  <option value="Pilot Active">Pilot Active</option>
                  <option value="Pending Audit">Pending Audit</option>
                  <option value="Not Certified">Not Certified</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#18221D]">
                  Quality &amp; Brand Audit Status
                </label>
                <select
                  value={draft.qualityAuditStatus}
                  onChange={(e) =>
                    handleField(
                      'qualityAuditStatus',
                      e.target.value as QualityAuditStatus
                    )
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs focus:border-[#123D28] focus:outline-none"
                >
                  <option value="Passed">Passed</option>
                  <option value="Conditional — Minor Findings">
                    Conditional — Minor Findings
                  </option>
                  <option value="Failed / Pending">Failed / Pending</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#E7ECE4] pt-3">
              <span className="text-[11px] text-[#526058]">
                Evaluated against active scenario ({scenarioOutput.inputs.presetId.replace(/_/g, ' ')})
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#123D28] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#174B32]"
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                Save Proposal
              </button>
            </div>
          </form>
        </Panel>

        {/* Right: Transparent Verdict & 5 Gates */}
        <div className="space-y-4 xl:col-span-7">
          {/* Decision Banner */}
          <div
            className={`rounded-[4px] border p-4 ${dStyle.bg} ${dStyle.border}`}
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                {evaluation.decision === 'APPROVE FOR PLANNING' ? (
                  <ShieldCheck className="h-5 w-5 text-[#123D28]" />
                ) : evaluation.decision === 'CONDITIONAL APPROVAL' ? (
                  <AlertTriangle className="h-5 w-5 text-[#B54708]" />
                ) : (
                  <AlertOctagon className="h-5 w-5 text-[#B42318]" />
                )}
                <span className={`text-base font-extrabold tracking-tight ${dStyle.text}`}>
                  DECISION: {evaluation.decision}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    saffronAudio.unlock();
                    saffronAudio.speak(
                      `${draft.clusterName}. Verdict: ${evaluation.decision}. ${evaluation.executiveSummary}`
                    );
                  }}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#123D28] hover:bg-[#F7F8F5]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Read Verdict
                </button>
                <StatusBadge
                  label={`${evaluation.passedCount}/5 Gates Passed · ${evaluation.failedMandatoryCount} Failed`}
                  tone={dStyle.badge}
                />
              </div>
            </div>

            <p className="mt-2 text-xs font-medium text-[#18221D]">
              {evaluation.executiveSummary}
            </p>
            <div className="mt-2.5 rounded-[4px] border border-[#D9E0D5] bg-white px-3 py-2 text-xs">
              <span className="font-bold text-[#123D28]">Required Next Action: </span>
              <span className="text-[#18221D]">{evaluation.nextStepAction}</span>
            </div>
          </div>

          {/* Calculated Summary Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MetricCell
              label="Est. Payback"
              value={`${evaluation.simplePaybackYears.toFixed(2)} yrs`}
              meta={draft.ownershipModel === 'FOFO' ? 'Target ≤4.50 yrs' : 'Format hurdle'}
              tone={
                evaluation.gates[0].status === 'FAIL'
                  ? 'risk'
                  : evaluation.gates[0].status === 'CONDITIONAL'
                  ? 'warn'
                  : 'forest'
              }
            />
            <MetricCell
              label="Company Capex"
              value={`₹${evaluation.companyCapexCr.toFixed(2)} Cr`}
              meta={`Partner: ₹${evaluation.partnerCapexCr.toFixed(2)} Cr`}
              tone={evaluation.companyCapexCr > 0 ? 'warn' : 'forest'}
            />
            <MetricCell
              label="Post-Launch Liquidity"
              value={`₹${evaluation.projectedLiquidityAfterCr.toFixed(1)} Cr`}
              meta="Min floor: ₹50.0 Cr"
              tone={
                evaluation.projectedLiquidityAfterCr < 50 ? 'risk' : 'forest'
              }
            />
            <MetricCell
              label="Managers Needed"
              value={`${evaluation.managersRequired}`}
              meta={`${draft.managersAvailable} ready`}
              tone={
                draft.managersAvailable < evaluation.managersRequired
                  ? 'risk'
                  : 'forest'
              }
            />
          </div>

          {/* Individual Gate Cards G1–G5 */}
          <div className="space-y-3">
            {evaluation.gates.map((gate) => {
              const isFail = gate.status === 'FAIL';
              const isCond = gate.status === 'CONDITIONAL';
              return (
                <div
                  key={gate.gateId}
                  className={`rounded-[4px] border bg-white p-3.5 ${
                    isFail
                      ? 'border-[#FECDCA]'
                      : isCond
                      ? 'border-[#FEDF89]'
                      : 'border-[#D9E0D5]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {gate.status === 'PASS' ? (
                        <CheckCircle2 className="h-4 w-4 text-[#123D28]" />
                      ) : gate.status === 'CONDITIONAL' ? (
                        <AlertTriangle className="h-4 w-4 text-[#B54708]" />
                      ) : (
                        <AlertOctagon className="h-4 w-4 text-[#B42318]" />
                      )}
                      <span className="text-xs font-bold text-[#123D28]">
                        {gate.title}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-[#526058]">
                        [Mandatory]
                      </span>
                    </div>
                    <StatusBadge
                      label={gate.status}
                      tone={gateBadgeTone(gate.status)}
                    />
                  </div>

                  <p className="mt-1.5 text-xs font-medium text-[#18221D]">
                    {gate.summary}
                  </p>

                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {gate.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-[4px] bg-[#F7F8F5] px-2.5 py-1.5 text-[11px]"
                      >
                        <div className="text-[#526058]">{m.label}</div>
                        <div className="font-bold tabular-nums text-[#123D28]">
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2.5 border-t border-[#E7ECE4] pt-2 text-[11px] text-[#526058]">
                    <div>
                      <span className="font-semibold text-[#18221D]">Assumptions: </span>
                      {gate.assumptions.join(' · ')}
                    </div>
                    {gate.status !== 'PASS' && (
                      <div className="mt-1 font-medium text-[#B42318]">
                        <span className="font-bold">Corrective Action: </span>
                        {gate.correctiveAction}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
