import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ScenarioOutput } from '../../types/saffron';
import {
  MetricCell,
  Panel,
  SectionHeader,
  StatusBadge,
} from '../shared/EnterpriseUI';

interface PeopleSupplyCapacityProps {
  scenarioOutput: ScenarioOutput;
}

export const PeopleSupplyCapacity: React.FC<PeopleSupplyCapacityProps> = ({
  scenarioOutput,
}) => {
  const { rows, summary } = scenarioOutput;

  const peopleChartData = rows.map((r) => ({
    period: r.period,
    cocoDemand: r.cocoManagerDemand,
    academySupply: r.academyGraduates,
    fofoDemand: r.fofoManagerDemand,
    partnerSupply: r.partnerGraduates,
  }));

  const supplyChartData = rows.map((r) => ({
    period: r.period,
    demand: r.throughputDemand,
    existing: r.existingBakery,
    newBakery: r.newBakery,
    contract: r.contractProduction,
    totalCapacity: r.totalBakeryCapacity,
  }));

  const supplyWarnings = rows.filter(
    (r) => r.bakeryUtilisationPct >= 90 || r.bakeryCapacityGap > 0
  );
  const peopleWarnings = rows.filter(
    (r) => r.cocoManagerGap > 0 || r.fofoManagerGap > 0
  );

  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Operational Readiness — People & Central Supply Architecture"
        title="People & Supply Capacity Planning"
        subtitle="Tracking COCO academy vs. FOFO partner training pipelines separately, alongside certified bakery throughput-equivalents."
        rightSlot={
          <StatusBadge
            label={
              summary.maxManagerDeficit > 0 || summary.maxBakeryDeficit > 0
                ? 'Active Capacity Deficit'
                : 'Capacity Aligned to Rollout'
            }
            tone={
              summary.maxManagerDeficit > 0 || summary.maxBakeryDeficit > 0
                ? 'risk'
                : 'ok'
            }
          />
        }
      />

      {/* Baseline Targets Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-6">
        <MetricCell
          label="FY26 Mgr Attrition"
          value="46%"
          meta="Baseline (260 trained)"
          tone="risk"
        />
        <MetricCell
          label="FY31 Attrition Target"
          value={`${Math.round(scenarioOutput.inputs.attritionTargetFY31 * 100)}%`}
          meta="Via regional hubs & ops"
          tone="forest"
        />
        <MetricCell
          label="FY31 Academy Target"
          value={`${scenarioOutput.inputs.academyGradTargetFY31}/yr`}
          meta="COCO manager supply"
          tone="forest"
        />
        <MetricCell
          label="FY31 Partner Target"
          value={`${scenarioOutput.inputs.partnerGradTargetFY31}/yr`}
          meta="FOFO certified managers"
          tone="forest"
        />
        <MetricCell
          label="Bakery-1 + Bakery-2"
          value="1,200 + 1,000"
          meta="₹60 Cr / 18-mo build"
          tone="forest"
        />
        <MetricCell
          label="Contract Mfg Bridge"
          value={`Up to ${scenarioOutput.inputs.contractMfgMax}`}
          meta="Certified equiv by Jun 31"
          tone="forest"
        />
      </div>

      {/* Actionable Warnings Banner */}
      {(supplyWarnings.length > 0 || peopleWarnings.length > 0) && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {supplyWarnings.length > 0 && (
            <div className="rounded-[4px] border border-[#FEDF89] bg-[#FFFAEB] p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-[#B54708]">
                <AlertTriangle className="h-4 w-4" />
                Supply Capacity Warnings (Throughput Utilisation ≥90%)
              </div>
              <ul className="mt-1.5 space-y-1 text-[#7A2E0E]">
                {supplyWarnings.map((w) => (
                  <li key={w.period}>
                    <strong>{w.period}:</strong> {w.throughputDemand} demand vs{' '}
                    {w.totalBakeryCapacity} certified capacity ({w.bakeryUtilisationPct}%
                    util.){' '}
                    {w.bakeryCapacityGap > 0
                      ? `— HARD BLOCK: ${w.bakeryCapacityGap} equiv deficit!`
                      : '— Pre-book contract bridge before cluster release.'}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {peopleWarnings.length > 0 ? (
            <div className="rounded-[4px] border border-[#FECDCA] bg-[#FEF3F2] p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-[#B42318]">
                <AlertTriangle className="h-4 w-4" />
                Manager Pipeline Deficit Detected
              </div>
              <ul className="mt-1.5 space-y-1 text-[#7A2E0E]">
                {peopleWarnings.map((w) => (
                  <li key={w.period}>
                    <strong>{w.period}:</strong>{' '}
                    {w.cocoManagerGap > 0
                      ? `COCO deficit ${w.cocoManagerGap} (${w.cocoManagerDemand} vs ${w.academyGraduates}); `
                      : ''}
                    {w.fofoManagerGap > 0
                      ? `FOFO deficit ${w.fofoManagerGap} (${w.fofoManagerDemand} vs ${w.partnerGraduates})`
                      : ''}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="rounded-[4px] border border-[#C5D89B] bg-[#EAF2D9] p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-[#123D28]">
                <CheckCircle2 className="h-4 w-4" />
                People Readiness Cleared Across Active Scenario
              </div>
              <p className="mt-1 text-[#123D28]">
                In-house academy covers COCO demand and partner certification covers FOFO demand across all periods (tightest buffer: +21 partner grads in FY27).
              </p>
            </div>
          )}
        </div>
      )}

      {/* People Section: COCO vs FOFO Separated */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Panel
          className="xl:col-span-6"
          title="COCO vs. FOFO Manager Demand & Training Supply"
          subtitle="Includes replacement for attrition plus incremental openings (avoids double-counting)."
        >
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={peopleChartData}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7ECE4" />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#526058' }} />
                <YAxis tick={{ fontSize: 11, fill: '#526058' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #D9E0D5',
                    borderRadius: '4px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="cocoDemand" name="COCO Need" fill="#123D28" />
                <Bar dataKey="academySupply" name="Academy Grads" fill="#64746C" />
                <Bar dataKey="fofoDemand" name="FOFO Need" fill="#87A844" />
                <Bar dataKey="partnerSupply" name="Partner Grads" fill="#C5D89B" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          className="xl:col-span-6"
          title="Bakery Throughput Demand vs. Certified Supply Capacity"
          subtitle="Throughput-equivalents (includes 0.35 weight per kiosk) — distinct from contractual store-equivalents."
        >
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={supplyChartData}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7ECE4" />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#526058' }} />
                <YAxis tick={{ fontSize: 11, fill: '#526058' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #D9E0D5',
                    borderRadius: '4px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="demand" name="Throughput Demand" fill="#123D28" />
                <Bar
                  dataKey="totalCapacity"
                  name="Total Certified Capacity"
                  fill="#87A844"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Detailed Capacity Tables */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Panel
          title="People Pipeline Schedule (COCO & FOFO Separate)"
          subtitle="Headroom = Training Graduates − Manager Demand."
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#D9E0D5] bg-[#F7F8F5] text-[11px] font-semibold uppercase text-[#526058]">
                  <th className="px-2 py-2">Period</th>
                  <th className="px-2 py-2 text-right">Attrition</th>
                  <th className="px-2 py-2 text-right">COCO Need</th>
                  <th className="px-2 py-2 text-right">Acad.</th>
                  <th className="px-2 py-2 text-right">COCO Buf.</th>
                  <th className="px-2 py-2 text-right">FOFO Need</th>
                  <th className="px-2 py-2 text-right">Partner</th>
                  <th className="px-2 py-2 text-right">FOFO Buf.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7ECE4] tabular-nums">
                {rows.map((r) => (
                  <tr key={r.period}>
                    <td className="px-2 py-1.5 font-bold text-[#123D28]">{r.period}</td>
                    <td className="px-2 py-1.5 text-right">
                      {Math.round(r.attritionRate * 100)}%
                    </td>
                    <td className="px-2 py-1.5 text-right">{r.cocoManagerDemand}</td>
                    <td className="px-2 py-1.5 text-right">{r.academyGraduates}</td>
                    <td
                      className={`px-2 py-1.5 text-right font-semibold ${
                        r.cocoManagerGap > 0 ? 'text-[#B42318]' : 'text-[#123D28]'
                      }`}
                    >
                      {r.cocoManagerGap <= 0
                        ? `+${Math.abs(r.cocoManagerGap)}`
                        : `-${r.cocoManagerGap}`}
                    </td>
                    <td className="px-2 py-1.5 text-right">{r.fofoManagerDemand}</td>
                    <td className="px-2 py-1.5 text-right">{r.partnerGraduates}</td>
                    <td
                      className={`px-2 py-1.5 text-right font-semibold ${
                        r.fofoManagerGap > 0 ? 'text-[#B42318]' : 'text-[#123D28]'
                      }`}
                    >
                      {r.fofoManagerGap <= 0
                        ? `+${Math.abs(r.fofoManagerGap)}`
                        : `-${r.fofoManagerGap}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          title="Supply Capacity Schedule (Throughput-Equivalents)"
          subtitle="Distinguishes bakery throughput-equivalents from contractual store-equivalents."
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#D9E0D5] bg-[#F7F8F5] text-[11px] font-semibold uppercase text-[#526058]">
                  <th className="px-2 py-2">Period</th>
                  <th className="px-2 py-2 text-right">Demand</th>
                  <th className="px-2 py-2 text-right">Exist.</th>
                  <th className="px-2 py-2 text-right">Contract</th>
                  <th className="px-2 py-2 text-right">Bakery-2</th>
                  <th className="px-2 py-2 text-right">Total Cap.</th>
                  <th className="px-2 py-2 text-right">Headroom</th>
                  <th className="px-2 py-2 text-right">Util.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7ECE4] tabular-nums">
                {rows.map((r) => (
                  <tr key={r.period}>
                    <td className="px-2 py-1.5 font-bold text-[#123D28]">{r.period}</td>
                    <td className="px-2 py-1.5 text-right font-semibold">
                      {r.throughputDemand}
                    </td>
                    <td className="px-2 py-1.5 text-right">{r.existingBakery}</td>
                    <td className="px-2 py-1.5 text-right">{r.contractProduction}</td>
                    <td className="px-2 py-1.5 text-right">{r.newBakery}</td>
                    <td className="px-2 py-1.5 text-right font-semibold">
                      {r.totalBakeryCapacity}
                    </td>
                    <td
                      className={`px-2 py-1.5 text-right font-semibold ${
                        r.bakeryCapacityGap > 0
                          ? 'text-[#B42318]'
                          : r.bakeryUtilisationPct >= 90
                          ? 'text-[#B54708]'
                          : 'text-[#123D28]'
                      }`}
                    >
                      {r.bakeryCapacityGap <= 0
                        ? `+${Math.abs(r.bakeryCapacityGap)}`
                        : `-${r.bakeryCapacityGap}`}
                    </td>
                    <td className="px-2 py-1.5 text-right">
                      {r.bakeryUtilisationPct.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
};
