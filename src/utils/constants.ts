import type { CaseStatus, DamageType, LiabilityParty, UserRole } from "@/types";

export const STATUS_OPTIONS: { value: CaseStatus; label: string; color: string }[] = [
  { value: "pending", label: "待受理", color: "bg-amber-100 text-amber-700 border-amber-200" },
  { value: "processing", label: "处理中", color: "bg-ocean-100 text-ocean-700 border-ocean-200" },
  { value: "costing", label: "待核算", color: "bg-purple-100 text-purple-700 border-purple-200" },
  { value: "negotiating", label: "协商中", color: "bg-orange-100 text-orange-700 border-orange-200" },
  { value: "closed", label: "已结案", color: "bg-sea-500/10 text-sea-600 border-sea-500/20" },
];

export const DAMAGE_TYPE_OPTIONS: { value: DamageType; label: string; color: string; icon: string }[] = [
  { value: "breakage", label: "破损", color: "bg-red-100 text-red-700", icon: "PackageX" },
  { value: "shortage", label: "短少", color: "bg-amber-100 text-amber-700", icon: "MinusCircle" },
  { value: "wet_damage", label: "湿损", color: "bg-ocean-100 text-ocean-700", icon: "Droplets" },
  { value: "contamination", label: "污染", color: "bg-yellow-100 text-yellow-700", icon: "Biohazard" },
  { value: "other", label: "其他", color: "bg-gray-100 text-gray-700", icon: "HelpCircle" },
];

export const LIABILITY_PARTY_OPTIONS: { value: LiabilityParty; label: string }[] = [
  { value: "carrier", label: "承运人" },
  { value: "shipper", label: "托运人" },
  { value: "third_party", label: "第三方" },
  { value: "force_majeure", label: "不可抗力" },
  { value: "undetermined", label: "待判定" },
];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  customer_service: "航运客服",
  owner: "货主",
  insurance: "保险专员",
};

export const USER_ROLE_COLORS: Record<UserRole, string> = {
  customer_service: "bg-ocean-100 text-ocean-700",
  owner: "bg-amber-100 text-amber-700",
  insurance: "bg-sea-500/10 text-sea-600",
};

export const DOCUMENT_CATEGORIES = [
  "提单",
  "商业发票",
  "装箱单",
  "质检报告",
  "保险单",
  "其他单证",
];

export const COST_CATEGORIES = [
  "货物损失",
  "施救费用",
  "检验费用",
  "仓储费用",
  "运输费用",
  "其他费用",
];

export const PORTS = [
  "上海港",
  "宁波舟山港",
  "深圳港",
  "广州港",
  "青岛港",
  "天津港",
  "厦门港",
  "大连港",
  "香港港",
  "新加坡港",
  "釜山港",
  "洛杉矶港",
  "鹿特丹港",
  "汉堡港",
];

export const VESSEL_NAMES = [
  "中远海运宇宙",
  "中海环球",
  "达飞轮船",
  "马士基埃德蒙顿",
  "地中海航运",
  "长荣海运",
  "东方海外",
  "阳明海运",
];
