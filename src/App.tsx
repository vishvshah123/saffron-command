import React, { useState } from 'react';
import {
  Activity,
  ClipboardCheck,
  Download,
  FileText,
  GitBranch,
  LayoutDashboard,
  Menu,
  RotateCcw,
  SlidersHorizontal,
  Store,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { JudgeDemoBanner } from './components/demo/JudgeDemoController';
import { saffronAudio } from './engines/saffronAudio';
import { ExecutiveControlTower } from './components/modules/ExecutiveControlTower';
import { ExpansionScenarioSimulator } from './components/modules/ExpansionScenarioSimulator';
import { FranchiseModule } from './components/modules/FranchiseModule';
import { HollinsContractModule } from './components/modules/HollinsContractModule';
import { ImplementationRoadmap } from './components/modules/ImplementationRoadmap';
import { PeopleSupplyCapacity } from './components/modules/PeopleSupplyCapacity';
import { StoreLaunchApprovalEngine } from './components/modules/StoreLaunchApprovalEngine';
import { StatusBadge } from './components/shared/EnterpriseUI';
import { SCENARIO_PRESETS } from './data/baselineData';
import { useControlTowerState } from './store/useControlTowerState';
import type { NavSectionId } from './types/saffron';

interface NavItem {
  id: NavSectionId;
  label: string;
  shortTag?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'control-tower', label: 'Executive Control Tower', icon: LayoutDashboard },
  {
    id: 'launch-engine',
    label: 'Store Launch Approval',
    shortTag: '5 Gates',
    icon: ClipboardCheck,
  },
  { id: 'franchise-2', label: 'Franchise 2.0', icon: Store },
  { id: 'scenario-sim', label: 'Scenario Simulator', icon: SlidersHorizontal },
  { id: 'capacity', label: 'People & Supply Capacity', icon: Users },
  { id: 'hollins-contract', label: 'Hollins Contract', icon: FileText },
  { id: 'roadmap', label: 'Implementation Roadmap', icon: GitBranch },
];

export function App() {
  const store = useControlTowerState();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoStepIndex, setDemoStepIndex] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    saffronAudio.setMuted(next);
    if (!next) {
      saffronAudio.unlock();
      saffronAudio.playCue('CLICK');
    }
  };

  const toggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    saffronAudio.setVoiceEnabled(next);
    saffronAudio.unlock();
    saffronAudio.playCue('CLICK');
  };

  const navigate = (section: NavSectionId) => {
    saffronAudio.unlock();
    saffronAudio.playCue('CLICK');
    store.setActiveSection(section);
    setMobileMenuOpen(false);
  };

  const applyDemoStep = (idx: number) => {
    setDemoStepIndex(idx);
    if (idx === 0) {
      store.applyScenarioPreset('hybrid_recommended');
      store.setActiveSection('control-tower');
    } else if (idx === 1 || idx === 2) {
      store.applyScenarioPreset('ipo_delayed_12m');
      store.setActiveSection('scenario-sim');
    } else if (idx === 3 || idx === 4) {
      store.applyScenarioPreset('hybrid_recommended');
      store.selectProposal('prop-ncr-coco-unviable');
      store.setActiveSection('launch-engine');
    } else if (idx === 5 || idx === 6) {
      store.applyScenarioPreset('hybrid_recommended');
      store.selectProposal('prop-pune-fofo');
      store.setActiveSection('launch-engine');
    }
  };

  const activePreset = SCENARIO_PRESETS[store.scenarioInputs.presetId];
  const hasLiquidityBreach =
    store.scenarioOutput.summary.liquidityFloorShortfallCr > 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8F5] text-[#18221D]">
      {/* Top Enterprise Header */}
      <header className="sticky top-0 z-30 border-b border-[#D9E0D5] bg-white">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-[4px] border border-[#D9E0D5] p-1.5 text-[#123D28] lg:hidden"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#123D28] text-xs font-extrabold tracking-wider text-white">
                SC
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-extrabold tracking-tight text-[#123D28]">
                    SAFFRON COMMAND
                  </span>
                  <span className="hidden text-xs text-[#D9E0D5] sm:inline">|</span>
                  <span className="hidden text-xs font-medium text-[#526058] sm:inline">
                    Growth &amp; Franchise Control Tower
                  </span>
                </div>
                <div className="hidden text-[11px] font-medium text-[#174B32] md:block">
                  &ldquo;No store opens until its economics, people, supply and liquidity are ready.&rdquo;
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden items-center gap-1.5 xl:flex">
              <Activity className="h-3.5 w-3.5 text-[#174B32]" />
              <StatusBadge
                label={
                  hasLiquidityBreach
                    ? `${activePreset.name.replace(/^\d+\.\s*/, '')} · Liquidity Breach`
                    : activePreset.name.replace(/^\d+\.\s*/, '')
                }
                tone={hasLiquidityBreach ? 'risk' : 'olive'}
              />
            </div>

            <button
              type="button"
              onClick={toggleMute}
              className={`hidden items-center gap-1 rounded-[4px] border px-2.5 py-1.5 text-xs font-semibold sm:inline-flex ${
                isMuted
                  ? 'border-[#D9E0D5] bg-[#F7F8F5] text-[#526058]'
                  : 'border-[#C5D89B] bg-[#EAF2D9] text-[#123D28]'
              }`}
              title={isMuted ? 'Unmute audio feedback' : 'Mute audio feedback'}
            >
              {isMuted ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              {isMuted ? 'Muted' : 'Audio'}
            </button>

            <button
              type="button"
              onClick={() => {
                saffronAudio.unlock();
                saffronAudio.playCue('CLICK');
                store.resetToBaseline();
              }}
              className="hidden items-center gap-1 rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#123D28] hover:bg-[#F7F8F5] sm:inline-flex"
              title="Reset all inputs to baseline workbook values"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={() => {
                saffronAudio.unlock();
                saffronAudio.playCue('APPROVE');
                store.exportScenarioCsv();
              }}
              className="hidden items-center gap-1 rounded-[4px] border border-[#D9E0D5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#123D28] hover:bg-[#F7F8F5] md:inline-flex"
              title="Export current scenario schedule as CSV"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>

            {demoStepIndex === null ? (
              <JudgeDemoBanner
                activeStepIndex={null}
                scenarioOutput={store.scenarioOutput}
                isMuted={isMuted}
                voiceEnabled={voiceEnabled}
                onToggleMute={toggleMute}
                onToggleVoice={toggleVoice}
                onStart={() => applyDemoStep(0)}
                onGoToStep={applyDemoStep}
                onExit={() => {
                  setDemoStepIndex(null);
                  store.applyScenarioPreset('hybrid_recommended');
                }}
              />
            ) : (
              <StatusBadge
                label={`Demo Step ${demoStepIndex + 1} / 7`}
                tone="ok"
              />
            )}
          </div>
        </div>
      </header>

      {/* Judge Demo Active Bar */}
      {demoStepIndex !== null && (
        <JudgeDemoBanner
          activeStepIndex={demoStepIndex}
          scenarioOutput={store.scenarioOutput}
          isMuted={isMuted}
          voiceEnabled={voiceEnabled}
          onToggleMute={toggleMute}
          onToggleVoice={toggleVoice}
          onStart={() => applyDemoStep(0)}
          onGoToStep={applyDemoStep}
          onExit={() => {
            setDemoStepIndex(null);
            store.applyScenarioPreset('hybrid_recommended');
          }}
        />
      )}

      {/* Main Layout: Sidebar + Content */}
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-[#D9E0D5] bg-white lg:flex">
          <nav className="space-y-1 p-3">
            <div className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#526058]">
              Control Modules
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = store.activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`flex w-full items-center justify-between rounded-[4px] px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#123D28] text-white'
                      : 'text-[#18221D] hover:bg-[#EAF2D9]/70 hover:text-[#123D28]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? 'text-[#EAF2D9]' : 'text-[#174B32]'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.shortTag && (
                    <span
                      className={`rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? 'bg-[#87A844] text-[#123D28]'
                          : 'bg-[#EAF2D9] text-[#123D28]'
                      }`}
                    >
                      {item.shortTag}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Network Guardrail Summary in Sidebar */}
          <div className="m-3 space-y-2 rounded-[4px] border border-[#D9E0D5] bg-[#F7F8F5] p-3 text-[11px]">
            <div className="font-bold uppercase tracking-wide text-[#123D28]">
              Active Guardrails
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#526058]">Jun 31 Target</span>
              <span className="font-bold text-[#123D28]">
                {store.scenarioOutput.summary.finalFullStores.toLocaleString('en-IN')} / 2,500
              </span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#526058]">Pre-IPO Liq.</span>
              <span
                className={`font-bold ${
                  store.scenarioOutput.summary.preIpoAvailableLiquidityCr < 50
                    ? 'text-[#B42318]'
                    : 'text-[#123D28]'
                }`}
              >
                ₹{store.scenarioOutput.summary.preIpoAvailableLiquidityCr.toFixed(1)} Cr
              </span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#526058]">Liquidity Floor</span>
              <span className="font-semibold text-[#18221D]">₹50.0 Cr</span>
            </div>
            <div className="border-t border-[#D9E0D5] pt-1.5 text-[10px] text-[#526058]">
              WK2027 Round 2 · Deterministic Rules Engine
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/35"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-50 flex w-64 flex-col bg-white p-3">
              <div className="mb-2 flex items-center justify-between border-b border-[#D9E0D5] pb-2">
                <span className="text-xs font-extrabold text-[#123D28]">
                  SAFFRON COMMAND
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-[#526058]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = store.activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-left text-xs font-semibold ${
                        isActive
                          ? 'bg-[#123D28] text-white'
                          : 'text-[#18221D] hover:bg-[#EAF2D9]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="mt-4 flex gap-2 border-t border-[#D9E0D5] pt-3">
                <button
                  type="button"
                  onClick={store.resetToBaseline}
                  className="flex-1 rounded-[4px] border border-[#D9E0D5] px-2 py-1.5 text-xs font-semibold text-[#123D28]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={store.exportScenarioCsv}
                  className="flex-1 rounded-[4px] bg-[#123D28] px-2 py-1.5 text-xs font-semibold text-white"
                >
                  CSV
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 overflow-x-hidden p-4 sm:p-6">
          <div className="mx-auto max-w-[1360px]">
            {store.activeSection === 'control-tower' && (
              <ExecutiveControlTower
                scenarioOutput={store.scenarioOutput}
                onNavigate={navigate}
              />
            )}
            {store.activeSection === 'launch-engine' && (
              <StoreLaunchApprovalEngine
                proposals={store.proposals}
                selectedProposalId={store.selectedProposalId}
                scenarioOutput={store.scenarioOutput}
                onSelectProposal={store.selectProposal}
                onSaveProposal={store.upsertProposal}
              />
            )}
            {store.activeSection === 'franchise-2' && (
              <FranchiseModule
                inputs={store.franchiseInputs}
                output={store.franchiseOutput}
                partners={store.partners}
                onUpdateInputs={store.updateFranchiseInputs}
                onUpdatePartnerStage={store.updatePartnerStage}
              />
            )}
            {store.activeSection === 'scenario-sim' && (
              <ExpansionScenarioSimulator
                inputs={store.scenarioInputs}
                output={store.scenarioOutput}
                onApplyPreset={store.applyScenarioPreset}
                onUpdateInputs={store.updateScenarioInputs}
                onReset={store.resetToBaseline}
                onExportCsv={store.exportScenarioCsv}
              />
            )}
            {store.activeSection === 'capacity' && (
              <PeopleSupplyCapacity scenarioOutput={store.scenarioOutput} />
            )}
            {store.activeSection === 'hollins-contract' && (
              <HollinsContractModule
                selectedOption={store.selectedContractOption}
                isSimulatedSigned={store.isContractAmendmentSigned}
                simulatedKiosks={store.contractSimulatedKiosks}
                contractOutput={store.contractOutput}
                onChangeConfig={store.setContractConfig}
              />
            )}
            {store.activeSection === 'roadmap' && (
              <ImplementationRoadmap
                initiatives={store.roadmap}
                onUpdateStatus={store.updateRoadmapStatus}
              />
            )}

            <footer className="mt-8 border-t border-[#D9E0D5] pt-3 text-[11px] text-[#526058] flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span>
                SAFFRON COMMAND · Hollins Bakehouse Master Franchise Control Tower (IIM Kozhikode White Knight 2027)
              </span>
              <span>
                Case data reconciled to financial model; simulated operational clusters &amp; partner scorecards are labelled as illustrative.
              </span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
