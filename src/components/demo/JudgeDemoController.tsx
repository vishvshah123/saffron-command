import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Play,
  ShieldAlert,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { saffronAudio } from '../../engines/saffronAudio';
import type { NavSectionId, ScenarioOutput } from '../../types/saffron';

interface DemoStep {
  stepNumber: number;
  sceneTag: string;
  title: string;
  headline: string;
  narration: string;
  actionLabel?: string;
  keyTakeaway: string;
  targetSection: NavSectionId;
}

const JUDGE_DEMO_STEPS: DemoStep[] = [
  {
    stepNumber: 1,
    sceneTag: 'Scene 1 · The Path to 2,500',
    title: 'Fix the franchise engine before scaling store count',
    headline: '1,080 stores today → 2,500 full stores by June 2031',
    narration:
      'Saffron Table cannot buy its way to 2,500 stores with company balance sheet alone. Shifting from 68% company stores to 70% multi-unit Franchise 2.0 drives 1,713 gross openings with ₹899.4 Cr funded by partners and only ₹145.5 Cr by the company.',
    keyTakeaway:
      'Notice the FY28–30 shaded window: staying above 85% keeps our rights alive, but we still need Hollins to sign an interim milestone reset.',
    targetSection: 'control-tower',
  },
  {
    stepNumber: 2,
    sceneTag: 'Scene 2 · Stress Testing Funding',
    title: 'What happens if the March 2028 IPO slips by a year?',
    headline: 'Pre-IPO buffer is only ₹4.8 Cr above our ₹50 Cr floor',
    narration:
      'We only have ₹250 Cr in cash and undrawn credit lines before listing. Click below to push the ₹650 Cr IPO out by 12 months to FY29 while keeping the rollout unchanged.',
    actionLabel: 'Trigger 12-Month IPO Delay',
    keyTakeaway:
      'Waiting for public markets to save an overbuilt store plan is how master franchisees lose control.',
    targetSection: 'scenario-sim',
  },
  {
    stepNumber: 3,
    sceneTag: 'Scene 3 · The Liquidity Cliff',
    title: 'A 12-month IPO slip opens a ₹76.2 Cr shortfall',
    headline: 'FY29 pre-IPO liquidity hits -₹26.2 Cr against a ₹50 Cr floor',
    narration:
      'With an unchanged buildout, pre-IPO liquidity drops to minus ₹26.2 Cr—a ₹76.2 Cr hole below our ₹50 Cr safety floor. That is why every discretionary company store must stop the moment listing slips.',
    keyTakeaway:
      'Available liquidity includes undrawn debt—not pure cash—so breaching ₹50 Cr is an immediate hard stop.',
    targetSection: 'scenario-sim',
  },
  {
    stepNumber: 4,
    sceneTag: 'Scene 4 · Testing an Unviable Pitch',
    title: 'Can strong metro sales justify an 85-store COCO batch?',
    headline: 'NCR Metro Anchor Batch: ₹36,000/day sales, ₹60.35 Cr company capex',
    narration:
      'Suppose operations brings an 85-store NCR company-owned batch. Daily sales look strong at ₹36,000, but it asks Saffron Table for ₹60.35 Cr upfront and 85 store managers right now.',
    actionLabel: 'Run 5-Gate Check on NCR Batch',
    keyTakeaway:
      'Let the Store Launch Approval Engine decide—not optimism.',
    targetSection: 'launch-engine',
  },
  {
    stepNumber: 5,
    sceneTag: 'Scene 5 · Gate G4 Blocks the Deal',
    title: 'REJECTED: Good unit sales cannot override an empty bank account',
    headline: 'Gate G4 (Capital), Gate G2 (People), and Gate G3 (Bakery) all fail',
    narration:
      'Our engine blocks the proposal immediately. Gate G4 fails because ₹60.35 Cr breaks our ₹50 Cr liquidity floor, and both manager supply and pre-Bakery-2 capacity are short. No favourable score can override a failed mandatory gate.',
    keyTakeaway:
      'This is enforceable governance in software, not a static slide promise.',
    targetSection: 'launch-engine',
  },
  {
    stepNumber: 6,
    sceneTag: 'Scene 6 · Testing a Franchise 2.0 Cluster',
    title: 'Now evaluate a partner-funded 12-store Pune cluster',
    headline: 'Pune West Compact Cluster: ₹60L capex, ₹26,500/day sales, ₹0 company capex',
    narration:
      'Now we evaluate a certified multi-unit partner in Pune opening 12 compact Franchise 2.0 stores at ₹60 lakh each, ₹13.8 lakh annual cash recovery, 14 trained managers ready, and passed quality audits.',
    actionLabel: 'Run 5-Gate Check on Pune Cluster',
    keyTakeaway:
      'Payback drops to 4.35 years (under our 4.5-year target) while Saffron Table spends zero capex.',
    targetSection: 'launch-engine',
  },
  {
    stepNumber: 7,
    sceneTag: 'Scene 7 · Ready to Open',
    title: 'APPROVED FOR PLANNING — All 5 readiness gates cleared',
    headline: 'No store opens until its economics, people, supply and liquidity are ready.',
    narration:
      'Commercial payback, certified managers, bakery throughput, liquidity floor, and partner quality audits all clear. Saffron Table protects its capital, fixes franchise returns, and reaches 2,500 stores by June 2031.',
    keyTakeaway:
      'Demo complete. You can stay on the live Control Tower to test any slider, gate, or contract package.',
    targetSection: 'launch-engine',
  },
];

interface JudgeDemoBannerProps {
  activeStepIndex: number | null;
  scenarioOutput: ScenarioOutput;
  isMuted: boolean;
  voiceEnabled: boolean;
  onToggleMute: () => void;
  onToggleVoice: () => void;
  onStart: () => void;
  onGoToStep: (idx: number) => void;
  onExit: () => void;
}

export const JudgeDemoBanner: React.FC<JudgeDemoBannerProps> = ({
  activeStepIndex,
  scenarioOutput,
  isMuted,
  voiceEnabled,
  onToggleMute,
  onToggleVoice,
  onStart,
  onGoToStep,
  onExit,
}) => {
  const [spotlightOpen, setSpotlightOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (activeStepIndex === null) return;
    const step = JUDGE_DEMO_STEPS[activeStepIndex];
    if (activeStepIndex === 2 || activeStepIndex === 4) {
      saffronAudio.playCue('BLOCK');
    } else if (activeStepIndex === 6) {
      saffronAudio.playCue('APPROVE');
    } else {
      saffronAudio.playCue('TRANSITION');
    }
    saffronAudio.speak(`${step.title}. ${step.narration}`);
  }, [activeStepIndex]);

  useEffect(() => {
    return () => {
      saffronAudio.stopVoice();
    };
  }, []);

  if (activeStepIndex === null) {
    return (
      <button
        type="button"
        onClick={() => {
          saffronAudio.unlock();
          saffronAudio.playCue('CLICK');
          setSpotlightOpen(true);
          onStart();
        }}
        className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#87A844] px-3 py-1.5 text-xs font-bold text-[#123D28] hover:bg-[#96B94F]"
      >
        <Play className="h-3.5 w-3.5 fill-current" />
        Run Demo
      </button>
    );
  }

  const step = JUDGE_DEMO_STEPS[activeStepIndex];
  const isFirst = activeStepIndex === 0;
  const isLast = activeStepIndex === JUDGE_DEMO_STEPS.length - 1;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      void document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <>
      {/* Compact Docked Bar Always Accessible */}
      <div className="sticky top-[53px] z-20 border-b border-[#87A844] bg-[#123D28] px-4 py-2.5 text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[4px] bg-[#87A844] px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#123D28]">
                Guided Walkthrough · {step.stepNumber}/{JUDGE_DEMO_STEPS.length}
              </span>
              <span className="text-xs font-bold text-[#EAF2D9]">{step.title}</span>
            </div>
            <p className="max-w-3xl text-xs text-white/90">{step.narration}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleVoice}
              className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-1 text-[11px] font-semibold ${
                voiceEnabled && !isMuted
                  ? 'border-[#87A844] bg-[#174B32] text-[#EAF2D9]'
                  : 'border-white/25 text-white/75'
              }`}
              title="Toggle voice briefing"
            >
              {voiceEnabled && !isMuted ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              {voiceEnabled && !isMuted ? 'Voice On' : 'Voice Off'}
            </button>

            <button
              type="button"
              onClick={() => setSpotlightOpen((v) => !v)}
              className="rounded-[4px] border border-white/25 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/10"
            >
              {spotlightOpen ? 'View Live App' : 'Stage View'}
            </button>

            <button
              type="button"
              disabled={isFirst}
              onClick={() => onGoToStep(activeStepIndex - 1)}
              className="inline-flex items-center gap-1 rounded-[4px] border border-white/25 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Back
            </button>

            {!isLast ? (
              <button
                type="button"
                onClick={() => onGoToStep(activeStepIndex + 1)}
                className="inline-flex items-center gap-1 rounded-[4px] bg-[#87A844] px-3 py-1 text-xs font-bold text-[#123D28] hover:bg-[#96B94F]"
              >
                {step.actionLabel ? step.actionLabel : 'Next'}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  saffronAudio.stopVoice();
                  onExit();
                }}
                className="rounded-[4px] bg-[#EAF2D9] px-3 py-1 text-xs font-bold text-[#123D28] hover:bg-white"
              >
                Finish Demo
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                saffronAudio.stopVoice();
                onExit();
              }}
              className="rounded-[4px] border border-white/25 px-2 py-1 text-xs text-white/80 hover:bg-white/10"
              aria-label="Exit demo"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Airtally-Inspired Interactive Boardroom Spotlight Stage */}
      {spotlightOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-between bg-[#123D28] text-white">
          {/* Stage Top Bar */}
          <div className="flex items-center justify-between border-b border-white/15 px-5 py-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="font-display font-extrabold tracking-tight text-[#EAF2D9]">
                SAFFRON COMMAND
              </span>
              <span className="text-white/40">/</span>
              <span className="font-medium text-white/85">{step.sceneTag}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-1 sm:flex">
                {JUDGE_DEMO_STEPS.map((s, idx) => (
                  <button
                    key={s.stepNumber}
                    type="button"
                    onClick={() => onGoToStep(idx)}
                    className={`h-6 w-6 rounded-[4px] text-[11px] font-bold transition-colors ${
                      idx === activeStepIndex
                        ? 'bg-[#87A844] text-[#123D28]'
                        : idx < activeStepIndex
                        ? 'bg-[#174B32] text-[#EAF2D9]'
                        : 'border border-white/20 text-white/60 hover:text-white'
                    }`}
                  >
                    {s.stepNumber}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleMute}
                className="inline-flex items-center gap-1 rounded-[4px] border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white/90 hover:bg-white/10"
              >
                {isMuted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
                {isMuted ? 'Audio Off' : 'Audio On'}
              </button>

              <button
                type="button"
                onClick={() => setSpotlightOpen(false)}
                className="inline-flex items-center gap-1 rounded-[4px] border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white/90 hover:bg-white/10"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                Inspect Live Screen
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                className="rounded-[4px] border border-white/20 p-1 text-white/80 hover:bg-white/10"
                title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  saffronAudio.stopVoice();
                  onExit();
                }}
                className="rounded-[4px] border border-white/20 p-1 text-white/80 hover:bg-white/10"
                title="Exit walkthrough"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Stage Center Card */}
          <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-6 py-8">
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C5D89B]">
              {step.sceneTag}
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              {step.title}
            </h2>
            <div className="mt-3 inline-flex w-fit items-center gap-2 rounded-[4px] border border-[#87A844]/60 bg-[#174B32] px-3 py-1.5 text-xs font-bold text-[#EAF2D9] sm:text-sm">
              {activeStepIndex === 2 || activeStepIndex === 4 ? (
                <ShieldAlert className="h-4 w-4 text-[#FEDF89]" />
              ) : activeStepIndex === 6 ? (
                <CheckCircle2 className="h-4 w-4 text-[#87A844]" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-[#C5D89B]" />
              )}
              {step.headline}
            </div>

            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/90 sm:text-base">
              {step.narration}
            </p>

            {/* Live Reconciled Metric Snapshot Inside Stage */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-[4px] border border-white/15 bg-[#174B32] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#C5D89B]">
                  Jun 2031 Network Target
                </div>
                <div className="mt-1 text-2xl font-extrabold tabular-nums text-white">
                  {scenarioOutput.summary.finalFullStores.toLocaleString('en-IN')} Stores
                </div>
                <div className="mt-0.5 text-xs text-white/75">
                  {scenarioOutput.summary.finalFofoShareIndiaPct.toFixed(0)}% India FOFO mix
                </div>
              </div>

              <div className="rounded-[4px] border border-white/15 bg-[#174B32] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#C5D89B]">
                  Funding Split (Store Capex)
                </div>
                <div className="mt-1 text-2xl font-extrabold tabular-nums text-white">
                  ₹{scenarioOutput.summary.totalCompanyCapexCr.toFixed(1)} Cr Co.
                </div>
                <div className="mt-0.5 text-xs text-white/75">
                  vs ₹{scenarioOutput.summary.totalPartnerCapexCr.toFixed(1)} Cr partner-funded
                </div>
              </div>

              <div
                className={`rounded-[4px] border p-4 ${
                  scenarioOutput.summary.liquidityFloorShortfallCr > 0
                    ? 'border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]'
                    : 'border-white/15 bg-[#174B32] text-white'
                }`}
              >
                <div className="text-[11px] font-semibold uppercase tracking-wide opacity-80">
                  Liquidity vs ₹50 Cr Floor
                </div>
                <div className="mt-1 text-2xl font-extrabold tabular-nums">
                  {scenarioOutput.summary.liquidityFloorShortfallCr > 0
                    ? `-₹${scenarioOutput.summary.liquidityFloorShortfallCr.toFixed(1)} Cr Gap`
                    : `₹${scenarioOutput.summary.preIpoAvailableLiquidityCr.toFixed(1)} Cr`}
                </div>
                <div className="mt-0.5 text-xs opacity-80">
                  {scenarioOutput.summary.liquidityFloorShortfallCr > 0
                    ? `Breached in ${scenarioOutput.summary.worstLiquidityPeriod}`
                    : 'Pre-IPO FY28 buffer intact'}
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-[4px] border border-white/15 bg-black/15 px-4 py-3 text-xs text-[#EAF2D9]">
              <strong className="text-white">Takeaway: </strong>
              {step.keyTakeaway}
            </div>
          </div>

          {/* Stage Footer Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 px-6 py-4">
            <button
              type="button"
              onClick={() => setSpotlightOpen(false)}
              className="rounded-[4px] border border-white/25 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              Show Underlying Control Tower Screen
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={isFirst}
                onClick={() => onGoToStep(activeStepIndex - 1)}
                className="inline-flex items-center gap-1 rounded-[4px] border border-white/25 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              {!isLast ? (
                <button
                  type="button"
                  onClick={() => onGoToStep(activeStepIndex + 1)}
                  className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#87A844] px-4 py-2 text-xs font-bold text-[#123D28] hover:bg-[#96B94F]"
                >
                  {step.actionLabel ?? 'Next Scene'}
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    saffronAudio.stopVoice();
                    setSpotlightOpen(false);
                    onExit();
                  }}
                  className="rounded-[4px] bg-[#EAF2D9] px-4 py-2 text-xs font-bold text-[#123D28] hover:bg-white"
                >
                  Enter Live Workspace
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
