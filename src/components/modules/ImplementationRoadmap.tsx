import React from 'react';
import { Building2, CheckCircle2, Layers } from 'lucide-react';
import type { RoadmapInitiative } from '../../types/saffron';
import { Panel, SectionHeader, StatusBadge } from '../shared/EnterpriseUI';

interface ImplementationRoadmapProps {
  initiatives: RoadmapInitiative[];
  onUpdateStatus: (id: string, status: RoadmapInitiative['status']) => void;
}

const PHASES: RoadmapInitiative['phase'][] = [
  'FY27–28: Stabilise',
  'FY29–30: Scale',
  'FY31: Secure Renewal',
];

const HUBS = [
  {
    hub: 'Hub A — West',
    scope: 'Mumbai, Pune, Nashik, Gujarat',
    focus: 'Flagship COCO anchors + Tranche 1–2 multi-unit FOFO',
  },
  {
    hub: 'Hub B — South',
    scope: 'Bengaluru, Hyderabad, Chennai',
    focus: 'Regional academy + compact cluster FOFO scale-up',
  },
  {
    hub: 'Hub C — North',
    scope: 'NCR, Jaipur, Chandigarh',
    focus: 'COCO capital freeze + selective Tier-2 pilot gating',
  },
  {
    hub: 'Hub D — East & OS',
    scope: 'Kolkata, Bhubaneswar, SL/Nepal',
    focus: 'Distressed unit transfer + overseas market diligence',
  },
];

export const ImplementationRoadmap: React.FC<ImplementationRoadmapProps> = ({
  initiatives,
  onUpdateStatus,
}) => {
  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Operating Model Decentralisation & Execution Governance"
        title="Implementation Roadmap (FY27 – June 2031)"
        subtitle="Phased execution shifting from stabilisation to regional hub scale and June 2031 contractual renewal verification."
        rightSlot={
          <StatusBadge
            label={`${initiatives.filter((i) => i.status === 'Active').length} Active Initiatives`}
            tone="ok"
          />
        }
      />

      {/* Regional Operating Model Architecture (from Slide 2 Mockup) */}
      <Panel
        title="Target Regional Operating Model (HQ Governance → 4 Regional Hubs)"
        subtitle="Decentralising P&L, site approvals, training, and procurement while centralising brand standards, capital gates, and food safety."
        headerRight={<Building2 className="h-4 w-4 text-[#123D28]" />}
      >
        <div className="space-y-3">
          <div className="rounded-[4px] border border-[#C5D89B] bg-[#EAF2D9] px-4 py-2.5 text-center">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#123D28]">
              HQ / Brand Control Tower
            </div>
            <div className="mt-0.5 text-[11px] text-[#174B32]">
              Brand Standards · Capital Allocation Gates (G1–G5) · Telemetry Data · Food Safety Audits · Hollins Contract
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {HUBS.map((h) => (
              <div
                key={h.hub}
                className="rounded-[4px] border border-[#123D28] bg-[#123D28] p-3 text-white"
              >
                <div className="text-xs font-bold">{h.hub}</div>
                <div className="mt-0.5 text-[11px] text-[#EAF2D9]">{h.scope}</div>
                <div className="mt-2 border-t border-white/15 pt-1.5 text-[11px] text-white/85">
                  P&amp;L · Site Approvals · Regional Academy · Procurement
                </div>
                <div className="mt-1 text-[10px] text-[#C5D89B]">{h.focus}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            <div className="rounded-[4px] border border-[#D9E0D5] bg-[#F7F8F5] p-3 text-xs">
              <div className="font-bold text-[#123D28]">
                Selective COCO Anchors (~30% India Mix by FY31)
              </div>
              <div className="mt-0.5 text-[11px] text-[#526058]">
                Metro flagships, manager training grounds, and audit benchmarks (capped pre-IPO to preserve ₹50 Cr liquidity floor).
              </div>
            </div>
            <div className="rounded-[4px] border border-[#D9E0D5] bg-[#F7F8F5] p-3 text-xs">
              <div className="font-bold text-[#123D28]">
                Multi-Unit FOFO Partners (~70% India Mix by FY31)
              </div>
              <div className="mt-0.5 text-[11px] text-[#526058]">
                Fund ₹60L compact fit-outs, run local cluster teams, and scale via gated tranches: Select → Pilot → Certify → Expand → Monitor.
              </div>
            </div>
          </div>
        </div>
      </Panel>

      {/* 3-Phase Execution Roadmap */}
      <div className="space-y-4">
        {PHASES.map((phase, phaseIdx) => {
          const phaseItems = initiatives.filter((i) => i.phase === phase);
          return (
            <Panel
              key={phase}
              title={phase}
              subtitle={
                phaseIdx === 0
                  ? 'Fix unit economics, cap COCO burn, contract bakery bridge, and secure written milestone amendment.'
                  : phaseIdx === 1
                  ? 'Bring Bakery-2 online, release certified partner tranches, and decentralise operations to Hubs A–D.'
                  : 'Verify 2,500 contractual stores, pass brand audits, and lock 10-year renewal to 2041.'
              }
              headerRight={
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#123D28]">
                  <Layers className="h-3.5 w-3.5" />
                  {phaseItems.length} Workstreams
                </span>
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#D9E0D5] bg-[#F7F8F5] text-[11px] font-semibold uppercase tracking-wide text-[#526058]">
                      <th className="px-2.5 py-2">Initiative</th>
                      <th className="px-2.5 py-2">Owner</th>
                      <th className="px-2.5 py-2">Milestone &amp; Gate Trigger</th>
                      <th className="px-2.5 py-2">Dependency</th>
                      <th className="px-2.5 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7ECE4]">
                    {phaseItems.map((item) => (
                      <tr key={item.id}>
                        <td className="px-2.5 py-2.5 font-bold text-[#123D28]">
                          {item.title}
                        </td>
                        <td className="px-2.5 py-2.5 whitespace-nowrap font-medium text-[#18221D]">
                          {item.owner}
                        </td>
                        <td className="px-2.5 py-2.5">
                          <div className="text-[#18221D]">{item.milestone}</div>
                          <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#174B32]">
                            <CheckCircle2 className="h-3 w-3" />
                            Gate: {item.gateTrigger}
                          </div>
                        </td>
                        <td className="px-2.5 py-2.5 text-[11px] text-[#526058]">
                          {item.dependency}
                        </td>
                        <td className="px-2.5 py-2.5">
                          <select
                            value={item.status}
                            onChange={(e) =>
                              onUpdateStatus(
                                item.id,
                                e.target.value as RoadmapInitiative['status']
                              )
                            }
                            className={`rounded-[4px] border px-2 py-1 text-[11px] font-semibold focus:outline-none ${
                              item.status === 'Completed' || item.status === 'Active'
                                ? 'border-[#C5D89B] bg-[#EAF2D9] text-[#123D28]'
                                : item.status === 'Gated'
                                ? 'border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]'
                                : 'border-[#D9E0D5] bg-white text-[#526058]'
                            }`}
                          >
                            <option value="Active">Active</option>
                            <option value="In Planning">In Planning</option>
                            <option value="Gated">Gated</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
};
