import React from 'react';
import { Download, RotateCcw, Volume2 } from 'lucide-react';
import { saffronAudio } from '../../engines/saffronAudio';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SCENARIO_PRESETS } from '../../data/baselineData';
import type {
  ScenarioInputs,
  ScenarioOutput,
  ScenarioPresetId,
} from '../../types/saffron';
import {
  MetricCell,
  Panel,
  SectionHeader,
  StatusBadge,
} from '../shared/EnterpriseUI';

interface ExpansionScenarioSimulatorProps {
  inputs: ScenarioInputs;
  output: ScenarioOutput;
  onApplyPreset: (presetId: ScenarioPresetId) => void;
  onUpdateInputs: (patch: Partial<ScenarioInputs>) => void;
  onReset: () => void;
  onExportCsv: () => void;
}

export const ExpansionScenarioSimulator: React.FC<
  ExpansionScenarioSimulatorProps
> = ({
  inputs,
  output,
  onApplyPreset,
  onUpdateInputs,
  onReset,
  onExportCsv,
}) => {
  const { rows, summary } = output;

  const liquidityChartData = rows.map((r) => ({
    period: r.period,
    preIpo: r.preIpoLiquidityCr,
    closing: r.closingLiquidityCr,
    floor: 50,
  }));

  const storeMixChartData = rows.map((r) => ({
    period: r.period,
    coco: r.indiaCoco,
    fofo: r.indiaFofo,
    overseas: r.overseas,
    recognised: r.recognisedContractual,
    target: r.contractualTarget,
  }));

  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Stress Testing · FY27 to June 2031"
        title="Expansion Scenario Simulator"
        subtitle="See what breaks when IPO timing slips, partner sign-ups slow down, attrition stays sticky, or Bakery-2 runs late."
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => {
                saffronAudio.unlock();
                saffronAudio.playCue('CLICK');
                saffronAudio.speak(
                  `Scenario ${SCENARIO_PRESETS[inputs.presetId].name.replace(/^\d+\.\s*/, '')}. ${summary.totalGrossOpens} gross openings, ${summary.totalCompanyCapexCr.toFixed(1)} crore company capex, and ${summary.liquidityFloorShortfallCr > 0 ? `a ${summary.liquidityFloorShortfallCr.toFixed(1)} crore shortfall against the 50 crore floor` : `minimum liquidity stays above our 50 crore floor`}.`
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D9E0D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#123D28] hover:bg-[#F7F8F5]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Read Scenario
            </button>
            <button
              type="button"
              onClick={() => {
                saffronAudio.unlock();
                saffronAudio.playCue('CLICK');
                onReset();
              }}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D9E0D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#123D28] hover:bg-[#F7F8F5]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset to Baseline
            </button>
            <button
              type="button"
              onClick={() => {
                saffronAudio.unlock();
                saffronAudio.playCue('APPROVE');
                onExportCsv();
              }}
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#123D28] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#174B32]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </>
        }
      />

      {/* 6 Scenario Presets */}
      <Panel
        title="Management Cases & Downside Stress Tests"
        subtitle="Baseline reconciles to the financial workbook (1,713 gross openings, ₹145.5 Cr company capex, ₹899.4 Cr partner capex, ₹54.8 Cr pre-IPO liquidity, ₹76.2 Cr 12m IPO delay gap)."
      >
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          {(Object.keys(SCENARIO_PRESETS) as ScenarioPresetId[]).map((id) => {
            const p = SCENARIO_PRESETS[id];
            const isSelected = inputs.presetId === id;
            const isCrisis =
              id === 'ipo_delayed_12m' ||
              id === 'no_ipo' ||
              id === 'coco_acceleration';
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  saffronAudio.unlock();
                  saffronAudio.playCue(isCrisis ? 'ALERT' : 'SWITCH');
                  onApplyPreset(id);
                }}
                className={`rounded-[4px] border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[#123D28] bg-[#EAF2D9]/60 ring-1 ring-[#123D28]'
                    : 'border-[#D9E0D5] bg-white hover:bg-[#F7F8F5]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#123D28]">{p.name}</span>
                  <StatusBadge
                    label={p.tag}
                    tone={
                      id === 'hybrid_recommended'
                        ? 'ok'
                        : isCrisis
                        ? 'risk'
                        : 'warn'
                    }
                  />
                </div>
                <p className="mt-1 text-[11px] text-[#526058]">{p.description}</p>
              </button>
            );
          })}
        </div>
      </Panel>

      {/* Live Output KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <MetricCell
          label="Gross Store Openings"
          value={summary.totalGrossOpens.toLocaleString('en-IN')}
          meta={`${summary.totalCocoOpens} COCO / ${summary.totalFofoOpens} FOFO`}
          tone="forest"
        />
        <MetricCell
          label="Company Store Capex"
          value={`₹${summary.totalCompanyCapexCr.toFixed(1)} Cr`}
          meta={`${summary.companyFundingSharePct}% of store capex`}
          tone={summary.totalCompanyCapexCr > 250 ? 'risk' : 'forest'}
        />
        <MetricCell
          label="Partner Store Capex"
          value={`₹${summary.totalPartnerCapexCr.toFixed(1)} Cr`}
          meta={`${summary.partnerFundingSharePct}% partner-funded`}
          tone="forest"
        />
        <MetricCell
          label="Min Liquidity / Floor Gap"
          value={`₹${summary.minLiquidityCr.toFixed(1)} Cr`}
          meta={
            summary.liquidityFloorShortfallCr > 0
              ? `Shortfall ₹${summary.liquidityFloorShortfallCr.toFixed(1)} Cr (${summary.worstLiquidityPeriod})`
              : `Above ₹50 Cr floor (${summary.worstLiquidityPeriod})`
          }
          tone={summary.liquidityFloorShortfallCr > 0 ? 'risk' : 'forest'}
        />
        <MetricCell
          label="Jun 2031 Network"
          value={`${summary.finalFullStores.toLocaleString('en-IN')} / ${summary.finalPhysicalOutlets.toLocaleString('en-IN')}`}
          meta={`Full stores / Physical (${summary.finalFofoShareIndiaPct.toFixed(0)}% FOFO)`}
          tone={summary.june2031RenewalReady ? 'forest' : 'risk'}
        />
        <MetricCell
          label="People & Supply Gaps"
          value={
            summary.maxManagerDeficit > 0 || summary.maxBakeryDeficit > 0
              ? `Mgr ${summary.maxManagerDeficit} | Sup ${summary.maxBakeryDeficit}`
              : '0 Deficits'
          }
          meta={
            summary.june2031RenewalReady
              ? 'Renewal ready (2,500)'
              : 'Renewal NOT met'
          }
          tone={
            summary.maxManagerDeficit > 0 ||
            summary.maxBakeryDeficit > 0 ||
            !summary.june2031RenewalReady
              ? 'risk'
              : 'forest'
          }
        />
      </div>

      {/* Interactive Levers + Charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Controls Panel */}
        <Panel
          className="xl:col-span-4"
          title="Independent Model Parameters"
          subtitle="Modify any operational, capital, or contractual lever."
        >
          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between font-semibold">
                <span>COCO Opening Share (post-cap)</span>
                <span className="tabular-nums text-[#123D28]">
                  {Math.round(inputs.cocoOpeningShare * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(inputs.cocoOpeningShare * 100)}
                onChange={(e) =>
                  onUpdateInputs({ cocoOpeningShare: Number(e.target.value) / 100 })
                }
                className="mt-1 w-full accent-[#123D28]"
              />
              <label className="mt-1 flex items-center gap-2 text-[11px] text-[#526058]">
                <input
                  type="checkbox"
                  checked={inputs.enforcePreIpoCocoCap}
                  onChange={(e) =>
                    onUpdateInputs({ enforcePreIpoCocoCap: e.target.checked })
                  }
                  className="accent-[#123D28]"
                />
                Enforce pre-IPO COCO cap (max 15 FY27, 0 FY28)
              </label>
            </div>

            <div>
              <div className="flex justify-between font-semibold">
                <span>Partner Recruitment / Funding Achievement</span>
                <span className="tabular-nums text-[#123D28]">
                  {Math.round(inputs.partnerFundingFactor * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={40}
                max={120}
                step={5}
                value={Math.round(inputs.partnerFundingFactor * 100)}
                onChange={(e) =>
                  onUpdateInputs({
                    partnerFundingFactor: Number(e.target.value) / 100,
                  })
                }
                className="mt-1 w-full accent-[#123D28]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between font-semibold">
                  <span>Closure Rate</span>
                  <span className="tabular-nums">
                    {(inputs.annualClosureRate * 100).toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={2.0}
                  max={6.5}
                  step={0.1}
                  value={Number((inputs.annualClosureRate * 100).toFixed(1))}
                  onChange={(e) =>
                    onUpdateInputs({
                      annualClosureRate: Number(e.target.value) / 100,
                    })
                  }
                  className="mt-1 w-full accent-[#123D28]"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold">
                  <span>Opening Pace</span>
                  <span className="tabular-nums">
                    {inputs.openingPaceMultiplier.toFixed(2)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.25}
                  step={0.05}
                  value={inputs.openingPaceMultiplier}
                  onChange={(e) =>
                    onUpdateInputs({
                      openingPaceMultiplier: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full accent-[#123D28]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[#E7ECE4] pt-2.5">
              <div>
                <label className="block font-semibold">IPO Timing</label>
                <select
                  value={inputs.ipoTiming}
                  onChange={(e) =>
                    onUpdateInputs({
                      ipoTiming: e.target.value as ScenarioInputs['ipoTiming'],
                    })
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1.5"
                >
                  <option value="FY28">Mar 2028 (Base)</option>
                  <option value="FY29_DELAYED">12m Delay (FY29)</option>
                  <option value="NONE">IPO Unavailable</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold">IPO Proceeds (₹ Cr)</label>
                <input
                  type="number"
                  min={0}
                  max={1000}
                  step={50}
                  value={inputs.ipoProceedsCr}
                  onChange={(e) =>
                    onUpdateInputs({ ipoProceedsCr: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1.5 tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold">FOFO Capex (₹L)</label>
                <input
                  type="number"
                  min={40}
                  max={90}
                  value={inputs.fofoCapexLakh}
                  onChange={(e) =>
                    onUpdateInputs({ fofoCapexLakh: Number(e.target.value) || 60 })
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1.5 tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold">COCO Capex (₹L)</label>
                <input
                  type="number"
                  min={50}
                  max={85}
                  value={inputs.cocoCapexLakh}
                  onChange={(e) =>
                    onUpdateInputs({ cocoCapexLakh: Number(e.target.value) || 68 })
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1.5 tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-[#E7ECE4] pt-2.5">
              <div>
                <label className="block text-[11px] font-semibold">FY31 Attrition %</label>
                <input
                  type="number"
                  min={10}
                  max={50}
                  value={Math.round(inputs.attritionTargetFY31 * 100)}
                  onChange={(e) =>
                    onUpdateInputs({
                      attritionTargetFY31: (Number(e.target.value) || 20) / 100,
                    })
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1 tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold">Acad. Grads</label>
                <input
                  type="number"
                  min={200}
                  max={800}
                  step={20}
                  value={inputs.academyGradTargetFY31}
                  onChange={(e) =>
                    onUpdateInputs({
                      academyGradTargetFY31: Number(e.target.value) || 600,
                    })
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1 tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold">Partner Grads</label>
                <input
                  type="number"
                  min={200}
                  max={900}
                  step={20}
                  value={inputs.partnerGradTargetFY31}
                  onChange={(e) =>
                    onUpdateInputs({
                      partnerGradTargetFY31: Number(e.target.value) || 700,
                    })
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1 tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[#E7ECE4] pt-2.5">
              <div>
                <label className="block font-semibold">Bakery-2 Online</label>
                <select
                  value={inputs.bakeryCommissioning}
                  onChange={(e) =>
                    onUpdateInputs({
                      bakeryCommissioning:
                        e.target.value as ScenarioInputs['bakeryCommissioning'],
                    })
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1.5"
                >
                  <option value="FY29">FY29 (18m build)</option>
                  <option value="FY30_DELAYED">Delayed to FY30</option>
                  <option value="NONE">Not Built</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold">Contract Mfg Cap</label>
                <input
                  type="number"
                  min={0}
                  max={600}
                  step={50}
                  value={inputs.contractMfgMax}
                  onChange={(e) =>
                    onUpdateInputs({ contractMfgMax: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-[4px] border border-[#D9E0D5] px-2 py-1.5 tabular-nums"
                />
              </div>
            </div>

            <div className="border-t border-[#E7ECE4] pt-2.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={inputs.kioskRecognitionActive}
                    onChange={(e) =>
                      onUpdateInputs({ kioskRecognitionActive: e.target.checked })
                    }
                    className="accent-[#123D28]"
                  />
                  Count Kiosks @ 0.5x (if signed)
                </label>
                <span className="tabular-nums text-[#526058]">
                  +{inputs.plannedKiosksAdded} kiosks
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={600}
                step={50}
                value={inputs.plannedKiosksAdded}
                onChange={(e) =>
                  onUpdateInputs({ plannedKiosksAdded: Number(e.target.value) })
                }
                className="mt-1 w-full accent-[#123D28]"
              />
            </div>
          </div>
        </Panel>

        {/* Charts */}
        <div className="space-y-4 xl:col-span-8">
          <Panel
            title="Liquidity Bridge vs. ₹50 Cr Floor (Cash + Undrawn Debt)"
            subtitle="Available liquidity includes undrawn debt facilities (not pure cash balance). IPO proceeds are contingent, never silently guaranteed."
            headerRight={
              summary.liquidityFloorShortfallCr > 0 ? (
                <StatusBadge
                  label={`Breach: -₹${summary.liquidityFloorShortfallCr.toFixed(1)} Cr Shortfall`}
                  tone="risk"
                />
              ) : (
                <StatusBadge label="₹50 Cr Floor Protected" tone="ok" />
              )
            }
          >
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={liquidityChartData}
                  margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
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
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <ReferenceLine
                    y={50}
                    stroke="#B42318"
                    strokeDasharray="4 4"
                    label={{
                      value: '₹50 Cr Liquidity Floor',
                      position: 'insideTopRight',
                      fill: '#B42318',
                      fontSize: 11,
                    }}
                  />
                  <Bar
                    dataKey="preIpo"
                    name="Pre-IPO Liquidity (₹ Cr)"
                    fill="#87A844"
                    radius={[2, 2, 0, 0]}
                  />
                  <Line
                    type="monotone"
                    dataKey="closing"
                    name="Closing Liquidity (₹ Cr)"
                    stroke="#123D28"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: '#123D28' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel
            title="Network Composition & Contractual Recognition"
            subtitle="Stacked India COCO + FOFO + Overseas vs. Contractual Target."
          >
            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={storeMixChartData}
                  margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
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
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="coco"
                    stackId="a"
                    name="India COCO"
                    fill="#123D28"
                  />
                  <Bar
                    dataKey="fofo"
                    stackId="a"
                    name="India FOFO"
                    fill="#87A844"
                  />
                  <Bar
                    dataKey="overseas"
                    stackId="a"
                    name="Overseas (~40)"
                    fill="#C5D89B"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>
      </div>

      {/* Reconciled Simulation Table */}
      <Panel
        title="Period-by-Period Reconciled Output Table"
        subtitle="Full audit trail of store rollout, funding split, liquidity bridge, manager gaps, and bakery headroom."
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#D9E0D5] bg-[#123D28] text-[11px] font-semibold uppercase tracking-wide text-white">
                <th className="px-2.5 py-2">Period</th>
                <th className="px-2.5 py-2 text-right">Gross Opens</th>
                <th className="px-2.5 py-2 text-right">Full Stores</th>
                <th className="px-2.5 py-2 text-right">Physical</th>
                <th className="px-2.5 py-2 text-right">Recognised</th>
                <th className="px-2.5 py-2 text-right">85% Headroom</th>
                <th className="px-2.5 py-2 text-right">Co. Capex</th>
                <th className="px-2.5 py-2 text-right">Partner Capex</th>
                <th className="px-2.5 py-2 text-right">Pre-IPO Liq.</th>
                <th className="px-2.5 py-2 text-right">Closing Liq.</th>
                <th className="px-2.5 py-2 text-right">Mgr Gap (Max)</th>
                <th className="px-2.5 py-2 text-right">Bakery Gap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7ECE4] tabular-nums">
              {rows.map((r) => {
                const mgrMax = Math.max(r.cocoManagerGap, r.fofoManagerGap);
                return (
                  <tr key={r.period}>
                    <td className="px-2.5 py-1.5 font-bold text-[#123D28]">
                      {r.period}
                    </td>
                    <td className="px-2.5 py-1.5 text-right">{r.grossOpens}</td>
                    <td className="px-2.5 py-1.5 text-right font-semibold">
                      {r.closingFull.toLocaleString('en-IN')}
                    </td>
                    <td className="px-2.5 py-1.5 text-right">
                      {r.physicalOutlets.toLocaleString('en-IN')}
                    </td>
                    <td className="px-2.5 py-1.5 text-right">
                      {r.recognisedContractual.toLocaleString('en-IN')}
                    </td>
                    <td
                      className={`px-2.5 py-1.5 text-right font-semibold ${
                        r.headroomVs85 !== null && r.headroomVs85 < 0
                          ? 'text-[#B42318]'
                          : 'text-[#123D28]'
                      }`}
                    >
                      {r.headroomVs85 !== null
                        ? `${r.headroomVs85 >= 0 ? '+' : ''}${r.headroomVs85}`
                        : 'N/A'}
                    </td>
                    <td className="px-2.5 py-1.5 text-right">
                      ₹{r.cocoCapexCr.toFixed(1)} Cr
                    </td>
                    <td className="px-2.5 py-1.5 text-right">
                      ₹{r.partnerCapexCr.toFixed(1)} Cr
                    </td>
                    <td
                      className={`px-2.5 py-1.5 text-right font-semibold ${
                        r.preIpoLiquidityCr < 50 ? 'text-[#B42318]' : ''
                      }`}
                    >
                      ₹{r.preIpoLiquidityCr.toFixed(1)} Cr
                    </td>
                    <td
                      className={`px-2.5 py-1.5 text-right font-semibold ${
                        r.closingLiquidityCr < 50 ? 'text-[#B42318]' : 'text-[#123D28]'
                      }`}
                    >
                      ₹{r.closingLiquidityCr.toFixed(1)} Cr
                    </td>
                    <td
                      className={`px-2.5 py-1.5 text-right font-semibold ${
                        mgrMax > 0 ? 'text-[#B42318]' : 'text-[#123D28]'
                      }`}
                    >
                      {mgrMax > 0 ? `-${mgrMax} deficit` : 'Covered'}
                    </td>
                    <td
                      className={`px-2.5 py-1.5 text-right font-semibold ${
                        r.bakeryCapacityGap > 0 ? 'text-[#B42318]' : 'text-[#123D28]'
                      }`}
                    >
                      {r.bakeryCapacityGap > 0
                        ? `-${r.bakeryCapacityGap} short`
                        : `+${Math.abs(r.bakeryCapacityGap)}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
};
