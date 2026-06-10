import { create } from "zustand";
import type {
  Case,
  Surveyor,
  CaseFilters,
  Evidence,
  Investigation,
  CostItem,
  Communication,
  Container,
} from "@/types";

type NewCaseData = Omit<Case, "id" | "createdAt" | "updatedAt" | "containers"> & {
  containers: Omit<Container, "id" | "caseId">[];
};
import { mockCases, mockSurveyors } from "@/data/mockCases";
import { generateCaseId } from "@/utils/format";

interface CaseState {
  cases: Case[];
  surveyors: Surveyor[];
  filters: CaseFilters;
  currentCaseId: string | null;
  setCases: (cases: Case[]) => void;
  addCase: (caseData: NewCaseData) => Case;
  updateCase: (id: string, updates: Partial<Case>) => void;
  setFilters: (filters: Partial<CaseFilters>) => void;
  setCurrentCaseId: (id: string | null) => void;
  addEvidence: (caseId: string, evidence: Omit<Evidence, "id" | "caseId">) => void;
  addInvestigation: (caseId: string, investigation: Omit<Investigation, "id" | "caseId">) => void;
  addCostItem: (caseId: string, costItem: Omit<CostItem, "id" | "caseId">) => void;
  addCommunication: (caseId: string, communication: Omit<Communication, "id" | "caseId">) => void;
  assignSurveyor: (caseId: string, surveyorId: string, surveyorName: string) => void;
  updateCompensation: (
    caseId: string,
    suggestedCompensation: number,
    negotiationNote?: string
  ) => void;
  closeCase: (caseId: string) => void;
}

const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const useCaseStore = create<CaseState>((set) => ({
  cases: mockCases,
  surveyors: mockSurveyors,
  filters: {},
  currentCaseId: null,

  setCases: (cases) => set({ cases }),

  addCase: (caseData) => {
    const now = new Date().toISOString();
    const newId = generateCaseId();
    const newCase: Case = {
      ...caseData,
      id: newId,
      containers: caseData.containers.map((c, idx) => ({
        ...c,
        id: `container-${newId}-${idx}`,
        caseId: newId,
      })),
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({ cases: [newCase, ...state.cases] }));
    return newCase;
  },

  updateCase: (id, updates) =>
    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
      ),
    })),

  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),

  setCurrentCaseId: (id) => set({ currentCaseId: id }),

  addEvidence: (caseId, evidence) =>
    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              evidences: [...c.evidences, { ...evidence, id: generateId("e"), caseId }],
              updatedAt: new Date().toISOString(),
            }
          : c
      ),
    })),

  addInvestigation: (caseId, investigation) =>
    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              investigations: [
                ...c.investigations,
                { ...investigation, id: generateId("i"), caseId },
              ],
              updatedAt: new Date().toISOString(),
            }
          : c
      ),
    })),

  addCostItem: (caseId, costItem) =>
    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              costItems: [...c.costItems, { ...costItem, id: generateId("cost"), caseId }],
              updatedAt: new Date().toISOString(),
            }
          : c
      ),
    })),

  addCommunication: (caseId, communication) =>
    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              communications: [
                ...c.communications,
                { ...communication, id: generateId("comm"), caseId },
              ],
              updatedAt: new Date().toISOString(),
            }
          : c
      ),
    })),

  assignSurveyor: (caseId, surveyorId, surveyorName) =>
    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              surveyorId,
              surveyorName,
              status: c.status === "pending" ? "processing" : c.status,
              updatedAt: new Date().toISOString(),
            }
          : c
      ),
    })),

  updateCompensation: (caseId, suggestedCompensation, negotiationNote) =>
    set((state) => ({
      cases: state.cases.map((c) => {
        if (c.id !== caseId) return c;
        const historyEntry = negotiationNote
          ? {
              date: new Date().toISOString().split("T")[0],
              amount: suggestedCompensation,
              note: negotiationNote,
            }
          : null;
        return {
          ...c,
          suggestedCompensation,
          status: c.status === "costing" ? "negotiating" : c.status,
          negotiationHistory: historyEntry
            ? [...(c.negotiationHistory || []), historyEntry]
            : c.negotiationHistory,
          updatedAt: new Date().toISOString(),
        };
      }),
    })),

  closeCase: (caseId) =>
    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === caseId
          ? { ...c, status: "closed", updatedAt: new Date().toISOString() }
          : c
      ),
    })),
}));
