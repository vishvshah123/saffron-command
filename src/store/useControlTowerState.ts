import { useEffect, useMemo, useState } from 'react';
import {
  BASELINE_FRANCHISE_CALC_INPUTS,
  BASELINE_SCENARIO_INPUTS,
  ILLUSTRATIVE_PARTNER_PROFILES,
  ILLUSTRATIVE_PROPOSALS,
  INITIAL_ROADMAP_INITIATIVES,
  SCENARIO_PRESETS,
} from '../data/baselineData';
import { evaluateContractPackage } from '../engines/contractEngine';
import { evaluateFranchiseEconomics } from '../engines/franchiseEngine';
import { runScenarioSimulation } from '../engines/scenarioEngine';
import type {
  ClusterProposal,
  ContractOptionId,
  FranchiseCalcInputs,
  FranchisePartnerProfile,
  NavSectionId,
  RoadmapInitiative,
  ScenarioInputs,
  ScenarioPresetId,
} from '../types/saffron';

const STORAGE_KEY = 'saffron_command_state_v1';

interface PersistedState {
  activeSection: NavSectionId;
  scenarioInputs: ScenarioInputs;
  proposals: ClusterProposal[];
  selectedProposalId: string;
  franchiseInputs: FranchiseCalcInputs;
  partners: FranchisePartnerProfile[];
  selectedContractOption: ContractOptionId;
  isContractAmendmentSigned: boolean;
  contractSimulatedKiosks: number;
  roadmap: RoadmapInitiative[];
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  activeSection: 'control-tower',
  scenarioInputs: BASELINE_SCENARIO_INPUTS,
  proposals: ILLUSTRATIVE_PROPOSALS,
  selectedProposalId: ILLUSTRATIVE_PROPOSALS[0].id,
  franchiseInputs: BASELINE_FRANCHISE_CALC_INPUTS,
  partners: ILLUSTRATIVE_PARTNER_PROFILES,
  selectedContractOption: 'B',
  isContractAmendmentSigned: false,
  contractSimulatedKiosks: 300,
  roadmap: INITIAL_ROADMAP_INITIATIVES,
};

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_PERSISTED_STATE,
      ...parsed,
      scenarioInputs: {
        ...DEFAULT_PERSISTED_STATE.scenarioInputs,
        ...(parsed.scenarioInputs ?? {}),
      },
      franchiseInputs: {
        ...DEFAULT_PERSISTED_STATE.franchiseInputs,
        ...(parsed.franchiseInputs ?? {}),
      },
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

export function useControlTowerState() {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [state]);

  const scenarioOutput = useMemo(
    () => runScenarioSimulation(state.scenarioInputs),
    [state.scenarioInputs]
  );

  const franchiseOutput = useMemo(
    () => evaluateFranchiseEconomics(state.franchiseInputs),
    [state.franchiseInputs]
  );

  const contractOutput = useMemo(
    () =>
      evaluateContractPackage(
        state.selectedContractOption,
        state.isContractAmendmentSigned,
        scenarioOutput,
        state.contractSimulatedKiosks
      ),
    [
      state.selectedContractOption,
      state.isContractAmendmentSigned,
      scenarioOutput,
      state.contractSimulatedKiosks,
    ]
  );

  const setActiveSection = (section: NavSectionId) =>
    setState((prev) => ({ ...prev, activeSection: section }));

  const applyScenarioPreset = (presetId: ScenarioPresetId) =>
    setState((prev) => ({
      ...prev,
      scenarioInputs: { ...SCENARIO_PRESETS[presetId].inputs },
    }));

  const updateScenarioInputs = (patch: Partial<ScenarioInputs>) =>
    setState((prev) => ({
      ...prev,
      scenarioInputs: { ...prev.scenarioInputs, ...patch },
    }));

  const selectProposal = (id: string) =>
    setState((prev) => ({ ...prev, selectedProposalId: id }));

  const upsertProposal = (proposal: ClusterProposal) =>
    setState((prev) => {
      const exists = prev.proposals.some((p) => p.id === proposal.id);
      const proposals = exists
        ? prev.proposals.map((p) => (p.id === proposal.id ? proposal : p))
        : [proposal, ...prev.proposals];
      return {
        ...prev,
        proposals,
        selectedProposalId: proposal.id,
      };
    });

  const updateFranchiseInputs = (patch: Partial<FranchiseCalcInputs>) =>
    setState((prev) => ({
      ...prev,
      franchiseInputs: { ...prev.franchiseInputs, ...patch },
    }));

  const updatePartnerStage = (
    partnerId: string,
    stage: FranchisePartnerProfile['stage']
  ) =>
    setState((prev) => ({
      ...prev,
      partners: prev.partners.map((p) =>
        p.id === partnerId ? { ...p, stage } : p
      ),
    }));

  const setContractConfig = (patch: {
    selectedContractOption?: ContractOptionId;
    isContractAmendmentSigned?: boolean;
    contractSimulatedKiosks?: number;
  }) => setState((prev) => ({ ...prev, ...patch }));

  const updateRoadmapStatus = (
    id: string,
    status: RoadmapInitiative['status']
  ) =>
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((item) =>
        item.id === id ? { ...item, status } : item
      ),
    }));

  const resetToBaseline = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setState({ ...DEFAULT_PERSISTED_STATE, activeSection: state.activeSection });
  };

  const exportScenarioCsv = () => {
    const headers = [
      'Period',
      'Date',
      'Contractual Target',
      '85% Rights Floor',
      'Proposed / Closing Full Stores',
      'Physical Outlets (incl Kiosks)',
      'Recognised Contractual',
      'Net Additions',
      'Closures',
      'Gross Opens',
      'COCO Opens',
      'FOFO Opens',
      'India COCO',
      'India FOFO',
      'Overseas',
      'Company Store Capex (Cr)',
      'Partner Store Capex (Cr)',
      'Pre-IPO Liquidity (Cr)',
      'IPO Proceeds (Cr)',
      'Closing Liquidity (Cr)',
      'Liquidity vs 50 Cr Floor',
      'Attrition Rate',
      'COCO Manager Demand',
      'Academy Graduates',
      'FOFO Manager Demand',
      'Partner Graduates',
      'Bakery Throughput Demand',
      'Total Bakery Capacity',
      'Bakery Utilisation %',
    ];

    const lines = scenarioOutput.rows.map((r) =>
      [
        r.period,
        r.label,
        r.contractualTarget,
        r.interventionThreshold85 ?? 'N/A',
        r.closingFull,
        r.physicalOutlets,
        r.recognisedContractual,
        r.netAdditions,
        r.closures,
        r.grossOpens,
        r.cocoOpens,
        r.fofoOpens,
        r.indiaCoco,
        r.indiaFofo,
        r.overseas,
        r.cocoCapexCr.toFixed(2),
        r.partnerCapexCr.toFixed(2),
        r.preIpoLiquidityCr.toFixed(2),
        r.ipoProceedsCr.toFixed(2),
        r.closingLiquidityCr.toFixed(2),
        r.floorGapCr.toFixed(2),
        `${Math.round(r.attritionRate * 100)}%`,
        r.cocoManagerDemand,
        r.academyGraduates,
        r.fofoManagerDemand,
        r.partnerGraduates,
        r.throughputDemand,
        r.totalBakeryCapacity,
        `${r.bakeryUtilisationPct.toFixed(1)}%`,
      ].join(',')
    );

    const csv = [headers.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `saffron-command-${state.scenarioInputs.presetId}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return {
    ...state,
    scenarioOutput,
    franchiseOutput,
    contractOutput,
    setActiveSection,
    applyScenarioPreset,
    updateScenarioInputs,
    selectProposal,
    upsertProposal,
    updateFranchiseInputs,
    updatePartnerStage,
    setContractConfig,
    updateRoadmapStatus,
    resetToBaseline,
    exportScenarioCsv,
  };
}
