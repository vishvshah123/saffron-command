import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  ShieldAlert,
  Volume2,
  Wallet,
  X,
} from 'lucide-react';
import { saffronAudio } from '../../engines/saffronAudio';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BASELINE_CONSTANTS,
  BASELINE_EXCEPTIONS,
  HISTORICAL_INDIA_DATA,
} from '../../data/baselineData';
import type {
  ExecutiveException,
  NavSectionId,
  ScenarioOutput,
} from '../../types/saffron';
import {
  MetricCell,
  Panel,
  SectionHeader,
  StatusBadge,
} from '../shared/EnterpriseUI';

interface ExecutiveControlTowerProps {
  scenarioOutput: ScenarioOutput;
  onNavigate: (section: NavSectionId) => void;
}

export const ExecutiveControlTower: React.FC<ExecutiveControlTowerProps> = ({
  scenarioOutput,
  onNavigate,
}) => {
  const [selectedException, setSelectedException] =
    useState<ExecutiveException | null>(null);

  const { rows, summary } = scenarioOutput;

  // Build exact chart data starting at Mar 2026 (1,080) through Jun 2031 (2,500)
  const chartData = [
    {
      date: 'Mar 2026',
      proposedFull: BASELINE_CONSTANTS.initialFullStores,
      contractualTarget: null as number | null,
      threshold85: null as number | null,
      renegotiationZone: false,
    },
    ...rows.map((r) => ({
      date: r.label,
      proposedFull: r.closingFull,
      contractualTarget: r.contractualTarget,
      threshold85: r.interventionThreshold85,
      renegotiationZone: ['FY28', 'FY29', 'FY30'].includes(r.period),
    })),
  ];

  const lastRow = rows[rows.length - 1];
  const fy26CocoPct = Math.round(
    (BASELINE_CONSTANTS.initialIndiaCoco /
      (BASELINE_CONSTANTS.initialIndiaCoco + BASELINE_CONSTANTS.initialIndiaFofo)) *
      100
  );
  const fy26FofoPct = 100 - fy26CocoPct;
  const finalCocoIndiaPct = Math.round(100 - summary.finalFofoShareIndiaPct);
  const finalFofoIndiaPct = Math.round(summary.finalFofoShareIndiaPct);

  const fy28Row = rows.find((r) => r.period === 'FY28')!;
  const fy31Row = rows.find((r) => r.period === 'FY31')!;
  const jun31Row = rows.find((r) => r.period === 'Jun31')!;

  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Saffron Table Brands India Ltd. · Hollins Bakehouse Master Franchise"
        title="Executive Control Tower"
        subtitle="Where our store rollout, ownership mix, cash runway, and bakery & manager capacity stand today."
        rightSlot={
          <>
            <StatusBadge label="Mar 2026 Base: 1,080 Full Stores" tone="olive" />
            <button
              type="button"
              onClick={() => {
                saffronAudio.unlock();
                saffronAudio.playCue('CLICK');
                saffronAudio.speak(
                  `Control Tower summary. We stand at 1,080 full stores in March 2026 against a 2,500 store June 2031 renewal commitment. Pre-IPO liquidity hits ${summary.preIpoAvailableLiquidityCr.toFixed(1)} crore in FY28, only 4.8 crore above our 50 crore floor, and FY28 to FY30 targets need a written milestone reset with Hollins.`
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D9E0D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#123D28] hover:bg-[#F7F8F5]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Audio Brief
            </button>
            <button
              type="button"
              onClick={() => onNavigate('launch-engine')}
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#123D28] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#174B32]"
            >
              Open Approval Engine
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </>
        }
      />

      {/* Core March 2026 Network & Constraint Baseline Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        <MetricCell
          label="Full Network (Mar 26)"
          value="1,080"
          meta="1,040 India + ~40 Overseas"
          tone="forest"
        />
        <MetricCell
          label="Jun 31 Commitment"
          value="2,500"
          meta="+1,420 net (10-yr renewal)"
          tone="forest"
        />
        <MetricCell
          label="FY26 India Mix"
          value="705 / 335"
          meta="68% COCO / 32% FOFO"
        />
        <MetricCell
          label="Overseas Network"
          value="~40"
          meta="SL & Nepal (unclassified)"
        />
        <MetricCell
          label="Pilot Kiosks"
          value="20"
          meta="Tracked separately (unrecognised)"
        />
        <MetricCell
          label="Pre-IPO Funding Cap."
          value="₹250 Cr"
          meta="Cash + undrawn debt"
          tone="warn"
        />
        <MetricCell
          label="FY26 Mgr Attrition"
          value="46%"
          meta="260 academy trained"
          tone="risk"
        />
        <MetricCell
          label="Existing Bakery Cap."
          value="1,200"
          meta="Store-equivalents (near cap)"
          tone="warn"
        />
      </div>

      {/* Main Rollout Chart + Actionable Exception Feed */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Panel
          className="xl:col-span-8"
          title="Negotiated Path to 2,500 Stores (Mar 2026 – Jun 2031)"
          subtitle="Three series: Proposed full stores vs. Contractual target vs. 85% rights-protection threshold. FY28–FY30 shaded zone requires written renegotiation."
          headerRight={
            summary.needsWrittenRenegotiationFY28to30 ? (
              <StatusBadge label="FY28–30 Written Renegotiation Required" tone="warn" />
            ) : (
              <StatusBadge label="On Contractual Schedule" tone="ok" />
            )
          }
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 14, right: 20, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7ECE4" />
                <ReferenceArea
                  x1="Mar 2028"
                  x2="Mar 2030"
                  fill="#EAF2D9"
                  fillOpacity={0.75}
                  stroke="#C5D89B"
                  strokeDasharray="3 3"
                  label={{
                    value: 'FY28–FY30: Written Renegotiation Window',
                    position: 'insideTop',
                    fill: '#174B32',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#526058' }}
                  axisLine={{ stroke: '#D9E0D5' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[800, 2650]}
                  tick={{ fontSize: 11, fill: '#526058' }}
                  axisLine={{ stroke: '#D9E0D5' }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #D9E0D5',
                    borderRadius: '4px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Line
                  type="monotone"
                  dataKey="proposedFull"
                  name="Proposed full stores"
                  stroke="#123D28"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#123D28', strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="contractualTarget"
                  name="Contractual target"
                  stroke="#64746C"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={{ r: 3.5, fill: '#64746C', strokeWidth: 0 }}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="threshold85"
                  name="85% intervention threshold"
                  stroke="#87A844"
                  strokeWidth={2}
                  dot={{ r: 3.5, fill: '#87A844', strokeWidth: 0 }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 rounded-[4px] border border-[#FEDF89] bg-[#FFFAEB] px-3 py-2 text-xs text-[#7A2E0E]">
            <span className="font-semibold">Contractual Governance Note:</span>{' '}
            Exceeding the 85% intervention threshold only protects development rights from the 180-day withdrawal trigger; it{' '}
            <span className="font-semibold underline">does not</span> guarantee contractual compliance or June 2031 renewal (which requires 2,500 full stores outright unless amended in writing).
          </div>

          {/* Period Schedule Table */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#D9E0D5] bg-[#F7F8F5] text-[11px] font-semibold uppercase tracking-wide text-[#526058]">
                  <th className="px-2.5 py-2">Period</th>
                  <th className="px-2.5 py-2 text-right">Proposed Full Stores</th>
                  <th className="px-2.5 py-2 text-right">Contractual Target</th>
                  <th className="px-2.5 py-2 text-right">85% Threshold</th>
                  <th className="px-2.5 py-2 text-right">Target Gap</th>
                  <th className="px-2.5 py-2">Governance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7ECE4] tabular-nums">
                <tr>
                  <td className="px-2.5 py-1.5 font-semibold text-[#123D28]">Mar 2026</td>
                  <td className="px-2.5 py-1.5 text-right font-semibold">1,080</td>
                  <td className="px-2.5 py-1.5 text-right text-[#526058]">N/A</td>
                  <td className="px-2.5 py-1.5 text-right text-[#526058]">N/A</td>
                  <td className="px-2.5 py-1.5 text-right text-[#526058]">—</td>
                  <td className="px-2.5 py-1.5 text-[#526058]">Baseline (1,040 IN + 40 OS)</td>
                </tr>
                {rows.map((r) => {
                  const isRenegotiation =
                    ['FY28', 'FY29', 'FY30'].includes(r.period) &&
                    r.headroomVsFullTarget < 0;
                  const isBreach85 = r.headroomVs85 !== null && r.headroomVs85 < 0;
                  return (
                    <tr
                      key={r.period}
                      className={isRenegotiation ? 'bg-[#EAF2D9]/45' : ''}
                    >
                      <td className="px-2.5 py-1.5 font-semibold text-[#123D28]">
                        {r.label}
                      </td>
                      <td className="px-2.5 py-1.5 text-right font-semibold">
                        {r.closingFull.toLocaleString('en-IN')}
                      </td>
                      <td className="px-2.5 py-1.5 text-right">
                        {r.contractualTarget.toLocaleString('en-IN')}
                      </td>
                      <td className="px-2.5 py-1.5 text-right">
                        {r.interventionThreshold85 !== null
                          ? r.interventionThreshold85.toLocaleString('en-IN')
                          : 'N/A'}
                      </td>
                      <td
                        className={`px-2.5 py-1.5 text-right font-semibold ${
                          r.headroomVsFullTarget < 0
                            ? 'text-[#B54708]'
                            : 'text-[#123D28]'
                        }`}
                      >
                        {r.headroomVsFullTarget >= 0 ? '+' : ''}
                        {r.headroomVsFullTarget}
                      </td>
                      <td className="px-2.5 py-1.5">
                        {isBreach85 ? (
                          <StatusBadge label="Breaches 85% Floor" tone="risk" />
                        ) : isRenegotiation ? (
                          <StatusBadge label="Requires Written Reset" tone="warn" />
                        ) : r.period === 'Jun31' && r.closingFull >= 2500 ? (
                          <StatusBadge label="Renewal Ready (2,500)" tone="ok" />
                        ) : (
                          <StatusBadge label="Compliant" tone="olive" />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        {/* Actionable Exception Feed */}
        <Panel
          className="xl:col-span-4"
          title="Exception Feed"
          subtitle="Click any item to inspect the numbers and what we do next."
          headerRight={
            <StatusBadge
              label={`${BASELINE_EXCEPTIONS.length} Active`}
              tone="warn"
            />
          }
        >
          <div className="space-y-2.5">
            {BASELINE_EXCEPTIONS.map((exc) => {
              const isCritical = exc.severity === 'CRITICAL';
              return (
                <button
                  key={exc.id}
                  type="button"
                  onClick={() => {
                    saffronAudio.unlock();
                    saffronAudio.playCue(isCritical ? 'ALERT' : 'CLICK');
                    setSelectedException(exc);
                  }}
                  className={`w-full rounded-[4px] border p-3 text-left transition-colors ${
                    isCritical
                      ? 'border-[#FECDCA] bg-[#FEF3F2]/70 hover:bg-[#FEF3F2]'
                      : 'border-[#FEDF89] bg-[#FFFAEB]/70 hover:bg-[#FFFAEB]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {isCritical ? (
                        <ShieldAlert className="h-4 w-4 shrink-0 text-[#B42318]" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 shrink-0 text-[#B54708]" />
                      )}
                      <span className="text-[11px] font-bold uppercase tracking-wide text-[#18221D]">
                        {exc.category}
                      </span>
                    </div>
                    <StatusBadge
                      label={exc.metricBadge}
                      tone={isCritical ? 'risk' : 'warn'}
                    />
                  </div>
                  <div className="mt-1.5 text-xs font-semibold text-[#18221D]">
                    {exc.title}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-[#526058]">
                    <span className="line-clamp-1">{exc.summary}</span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#123D28]" />
                  </div>
                </button>
              );
            })}
          </div>
        </Panel>
      </div>

      {/* Ownership Transformation, Funding & Liquidity, Operational Capacity */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Ownership Transformation */}
        <Panel
          title="Ownership Transformation (India Network)"
          subtitle="Shift from capital-intensive COCO back to Franchise 2.0 partner scale."
        >
          <div className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium">
                <span>FY26 Actual (1,040 India)</span>
                <span className="tabular-nums font-semibold">
                  {BASELINE_CONSTANTS.initialIndiaCoco} COCO ({fy26CocoPct}%) /{' '}
                  {BASELINE_CONSTANTS.initialIndiaFofo} FOFO ({fy26FofoPct}%)
                </span>
              </div>
              <div className="flex h-6 w-full overflow-hidden rounded-[4px] border border-[#D9E0D5]">
                <div
                  className="flex items-center justify-center bg-[#123D28] text-[11px] font-semibold text-white tabular-nums"
                  style={{ width: `${fy26CocoPct}%` }}
                >
                  {fy26CocoPct}% COCO
                </div>
                <div
                  className="flex items-center justify-center bg-[#87A844] text-[11px] font-semibold text-[#123D28] tabular-nums"
                  style={{ width: `${fy26FofoPct}%` }}
                >
                  {fy26FofoPct}% FOFO
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs font-medium">
                <span>Jun 2031 Projected ({lastRow.indiaCoco + lastRow.indiaFofo} India)</span>
                <span className="tabular-nums font-semibold">
                  {lastRow.indiaCoco} COCO ({finalCocoIndiaPct}%) /{' '}
                  {lastRow.indiaFofo} FOFO ({finalFofoIndiaPct}%)
                </span>
              </div>
              <div className="flex h-6 w-full overflow-hidden rounded-[4px] border border-[#D9E0D5]">
                <div
                  className="flex items-center justify-center bg-[#123D28] text-[11px] font-semibold text-white tabular-nums"
                  style={{ width: `${finalCocoIndiaPct}%` }}
                >
                  {finalCocoIndiaPct}%
                </div>
                <div
                  className="flex items-center justify-center bg-[#87A844] text-[11px] font-semibold text-[#123D28] tabular-nums"
                  style={{ width: `${finalFofoIndiaPct}%` }}
                >
                  {finalFofoIndiaPct}% FOFO
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-[#E7ECE4] pt-3 text-xs">
              {HISTORICAL_INDIA_DATA.map((h) => (
                <div key={h.period} className="rounded-[4px] bg-[#F7F8F5] p-2">
                  <div className="font-semibold text-[#123D28]">{h.period}</div>
                  <div className="mt-0.5 tabular-nums text-[#526058]">
                    Rev ₹{h.revenueCr} Cr
                  </div>
                  <div className="tabular-nums font-medium text-[#B42318]">
                    Loss ₹{h.netLossCr} Cr
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Panel>

        {/* Capital Allocation & Available Liquidity */}
        <Panel
          title="Who Funds Growth & Available Liquidity"
          subtitle="Liquidity = cash + undrawn debt (distinct from pure cash balance)."
        >
          <div className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium">
                <span>Store Capex Split ({summary.totalGrossOpens.toLocaleString('en-IN')} gross opens)</span>
                <span className="tabular-nums font-semibold">
                  {summary.companyFundingSharePct}% Co. / {summary.partnerFundingSharePct}% Partner
                </span>
              </div>
              <div className="flex h-6 w-full overflow-hidden rounded-[4px] border border-[#D9E0D5]">
                <div
                  className="flex items-center justify-center bg-[#123D28] text-[11px] font-semibold text-white tabular-nums"
                  style={{ width: `${Math.max(8, summary.companyFundingSharePct)}%` }}
                >
                  ₹{summary.totalCompanyCapexCr.toFixed(1)} Cr
                </div>
                <div
                  className="flex items-center justify-center bg-[#87A844] text-[11px] font-semibold text-[#123D28] tabular-nums"
                  style={{ width: `${Math.max(8, summary.partnerFundingSharePct)}%` }}
                >
                  ₹{summary.totalPartnerCapexCr.toFixed(1)} Cr
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-[4px] border border-[#D9E0D5] bg-[#F7F8F5] p-2.5">
                <div className="flex items-center gap-1 text-[11px] font-semibold uppercase text-[#526058]">
                  <Wallet className="h-3.5 w-3.5 text-[#123D28]" />
                  Pre-IPO Liquidity (FY28)
                </div>
                <div className="mt-1 text-lg font-bold tabular-nums text-[#123D28]">
                  ₹{summary.preIpoAvailableLiquidityCr.toFixed(1)} Cr
                </div>
                <div className="text-[11px] text-[#526058]">
                  ₹{(summary.preIpoAvailableLiquidityCr - 50).toFixed(1)} Cr above ₹50 Cr floor
                </div>
              </div>

              <div className="rounded-[4px] border border-[#FECDCA] bg-[#FEF3F2] p-2.5">
                <div className="text-[11px] font-semibold uppercase text-[#B42318]">
                  12-Month IPO Delay Gap
                </div>
                <div className="mt-1 text-lg font-bold tabular-nums text-[#B42318]">
                  ₹{summary.fy29DelayedShortfallCr.toFixed(1)} Cr
                </div>
                <div className="text-[11px] text-[#7A2E0E]">
                  Shortfall vs ₹50 Cr floor (FY29)
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#E7ECE4] pt-2.5 text-xs">
              <span className="text-[#526058]">
                FY28 Liquidity post-IPO: <strong className="text-[#123D28] tabular-nums">₹{fy28Row.closingLiquidityCr.toFixed(1)} Cr</strong>
              </span>
              <button
                type="button"
                onClick={() => onNavigate('scenario-sim')}
                className="font-semibold text-[#123D28] underline hover:text-[#174B32]"
              >
                Simulate IPO Stress →
              </button>
            </div>
          </div>
        </Panel>

        {/* Operational Capacity Readiness */}
        <Panel
          title="Operational Capacity Readiness"
          subtitle="Managers and central bakery throughput-equivalents lockstep."
        >
          <div className="space-y-3 text-xs">
            <div className="rounded-[4px] border border-[#D9E0D5] bg-[#F7F8F5] p-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#123D28]">Manager Pipeline (FY31)</span>
                <StatusBadge
                  label={
                    summary.maxManagerDeficit > 0
                      ? `Deficit: ${summary.maxManagerDeficit}`
                      : '46% → 20% Attrition Target'
                  }
                  tone={summary.maxManagerDeficit > 0 ? 'risk' : 'olive'}
                />
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 tabular-nums">
                <div>
                  <div className="text-[11px] text-[#526058]">COCO Demand vs Academy</div>
                  <div className="font-bold text-[#18221D]">
                    {fy31Row.cocoManagerDemand} vs {fy31Row.academyGraduates}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#526058]">FOFO Demand vs Partner</div>
                  <div className="font-bold text-[#18221D]">
                    {fy31Row.fofoManagerDemand} vs {fy31Row.partnerGraduates}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[4px] border border-[#D9E0D5] bg-[#F7F8F5] p-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#123D28]">
                  Bakery Supply (Jun 2031)
                </span>
                <StatusBadge
                  label={`${jun31Row.bakeryUtilisationPct.toFixed(1)}% Utilisation`}
                  tone={jun31Row.bakeryCapacityGap > 0 ? 'risk' : 'olive'}
                />
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 tabular-nums">
                <div>
                  <div className="text-[11px] text-[#526058]">Throughput Demand</div>
                  <div className="font-bold text-[#18221D]">
                    {jun31Row.throughputDemand.toLocaleString('en-IN')} equiv
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#526058]">Certified Capacity</div>
                  <div className="font-bold text-[#18221D]">
                    {jun31Row.totalBakeryCapacity.toLocaleString('en-IN')} equiv
                  </div>
                </div>
              </div>
              <div className="mt-1.5 text-[11px] text-[#526058]">
                1,200 existing + 1,000 Bakery-2 (₹60 Cr, 18m) + up to 400 contract mfg
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#E7ECE4] pt-2">
              <span className="text-[#526058]">FY28 Tightest Supply Window: 95.7%</span>
              <button
                type="button"
                onClick={() => onNavigate('capacity')}
                className="font-semibold text-[#123D28] underline hover:text-[#174B32]"
              >
                Capacity View →
              </button>
            </div>
          </div>
        </Panel>
      </div>

      {/* Exception Detail Drawer / Modal */}
      {selectedException && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/35">
          <div className="flex h-full w-full max-w-lg flex-col border-l border-[#D9E0D5] bg-white">
            <div className="flex items-center justify-between border-b border-[#D9E0D5] bg-[#123D28] px-5 py-4 text-white">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#EAF2D9]">
                  {selectedException.category} Exception Detail
                </div>
                <h3 className="mt-0.5 text-base font-bold">
                  {selectedException.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedException(null)}
                className="rounded-[4px] p-1 text-white/80 hover:bg-white/10 hover:text-white"
                aria-label="Close exception detail"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
              <div className="flex items-center gap-2">
                <StatusBadge
                  label={selectedException.severity}
                  tone={selectedException.severity === 'CRITICAL' ? 'risk' : 'warn'}
                />
                <StatusBadge label={selectedException.metricBadge} tone="neutral" />
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide text-[#526058]">
                  What Happened
                </h4>
                <p className="mt-1 text-sm text-[#18221D]">
                  {selectedException.summary}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide text-[#526058]">
                  Why It Happened
                </h4>
                <p className="mt-1 text-sm text-[#526058]">
                  {selectedException.rootCause}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide text-[#526058]">
                  Key Figures
                </h4>
                <div className="mt-2 divide-y divide-[#E7ECE4] rounded-[4px] border border-[#D9E0D5]">
                  {selectedException.underlyingData.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between px-3 py-2 text-xs"
                    >
                      <span className="text-[#526058]">{item.label}</span>
                      <span className="font-semibold tabular-nums text-[#123D28]">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[4px] border border-[#C5D89B] bg-[#EAF2D9] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#123D28]">
                    <CheckCircle2 className="h-4 w-4" />
                    What We Do Next
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      saffronAudio.speak(
                        `${selectedException.title}. ${selectedException.recommendedAction}`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-[4px] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#123D28] hover:bg-[#F7F8F5]"
                  >
                    <Volume2 className="h-3 w-3" />
                    Listen
                  </button>
                </div>
                <p className="mt-1 text-xs font-medium text-[#123D28]">
                  {selectedException.recommendedAction}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#D9E0D5] bg-[#F7F8F5] px-5 py-3">
              <button
                type="button"
                onClick={() => setSelectedException(null)}
                className="rounded-[4px] border border-[#D9E0D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#526058] hover:bg-[#F7F8F5]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedException.targetSection;
                  setSelectedException(null);
                  onNavigate(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#123D28] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#174B32]"
              >
                <Building2 className="h-3.5 w-3.5" />
                Open Governing Module
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
