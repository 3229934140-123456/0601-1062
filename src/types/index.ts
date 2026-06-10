export type CaseStatus = "pending" | "processing" | "costing" | "negotiating" | "closed";

export type DamageType = "breakage" | "shortage" | "wet_damage" | "contamination" | "other";

export type LiabilityParty = "carrier" | "shipper" | "third_party" | "force_majeure" | "undetermined";

export type EvidenceType = "photo" | "document";

export type UserRole = "customer_service" | "owner" | "insurance";

export interface Voyage {
  id: string;
  vesselName: string;
  voyageNo: string;
  originPort: string;
  destPort: string;
  etd: string;
  eta: string;
}

export interface Container {
  id: string;
  caseId: string;
  containerNo: string;
  sealNo: string;
  size: string;
  cargoDesc: string;
  quantity: number;
  weight: number;
  declaredValue: number;
}

export interface Evidence {
  id: string;
  caseId: string;
  type: EvidenceType;
  category: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  isKey: boolean;
  remark: string;
  uploadBy: string;
  uploadedAt: string;
}

export interface Investigation {
  id: string;
  caseId: string;
  surveyorId: string;
  surveyorName: string;
  location: string;
  surveyDate: string;
  report: string;
  causeAnalysis: string;
  liabilityParty: LiabilityParty;
  liabilityRatio: number;
  createdBy: string;
}

export interface CostItem {
  id: string;
  caseId: string;
  category: string;
  description: string;
  amount: number;
  currency: string;
}

export interface Communication {
  id: string;
  caseId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  type: "system" | "manual";
  isImportant: boolean;
  createdAt: string;
}

export interface Case {
  id: string;
  reportDate: string;
  reporter: string;
  ownerId: string;
  ownerName: string;
  ownerContact: string;
  status: CaseStatus;
  damageType: DamageType;
  damageDescription: string;
  damageLocation?: string;
  surveyorId?: string;
  surveyorName?: string;
  deadline: string;
  liabilityParty?: LiabilityParty;
  liabilityRatio?: number;
  totalCompensation?: number;
  suggestedCompensation?: number;
  negotiationHistory?: { date: string; amount: number; note: string }[];
  voyage: Voyage;
  containers: Container[];
  evidences: Evidence[];
  investigations: Investigation[];
  costItems: CostItem[];
  communications: Communication[];
  createdAt: string;
  updatedAt: string;
}

export interface CaseFilters {
  keyword?: string;
  vesselName?: string;
  port?: string;
  status?: CaseStatus | "";
  damageType?: DamageType | "";
  dateFrom?: string;
  dateTo?: string;
  onlyOverdue?: boolean;
}

export interface Surveyor {
  id: string;
  name: string;
  phone: string;
  region: string;
  status: "available" | "busy";
}
