import type { Case, Surveyor, CaseStatus, DamageType, LiabilityParty, EvidenceType, UserRole } from "@/types";

const today = new Date();
const dateOffset = (days: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
};
const dateTimeOffset = (days: number, hours = 0) => {
  const d = new Date(today);
  d.setDate(d.getDate() + days);
  d.setHours(d.getHours() + hours);
  return d.toISOString();
};

export const mockSurveyors: Surveyor[] = [
  { id: "s001", name: "张明远", phone: "13800138001", region: "华东地区", status: "available" },
  { id: "s002", name: "李建国", phone: "13800138002", region: "华南地区", status: "busy" },
  { id: "s003", name: "王海涛", phone: "13800138003", region: "华北地区", status: "available" },
  { id: "s004", name: "陈志刚", phone: "13800138004", region: "华东地区", status: "busy" },
  { id: "s005", name: "刘志强", phone: "13800138005", region: "西南地区", status: "available" },
  { id: "s006", name: "赵文博", phone: "13800138006", region: "东北地区", status: "available" },
];

const surveyors = mockSurveyors;

const generateCase = (
  id: string,
  status: CaseStatus,
  damageType: DamageType,
  reporter: string,
  ownerName: string,
  ownerContact: string,
  vesselName: string,
  voyageNo: string,
  originPort: string,
  destPort: string,
  etdDays: number,
  etaDays: number,
  reportDays: number,
  deadlineDays: number,
  surveyorIdx?: number,
  liabilityParty?: LiabilityParty,
  liabilityRatio?: number,
  totalCompensation?: number,
  suggestedCompensation?: number
): Case => {
  const createContainers = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      id: `${id}-c${i + 1}`,
      caseId: id,
      containerNo: `MSKU${1000000 + parseInt(id.slice(-4)) + i * 7}`,
      sealNo: `SL${800000 + i * 13}`,
      size: i % 2 === 0 ? "40HQ" : "20GP",
      cargoDesc: ["电子产品", "机械设备", "化工原料", "纺织服装", "食品饮料", "家具家居"][i % 6],
      quantity: 50 + i * 30,
      weight: 12000 + i * 2500,
      declaredValue: 80000 + i * 35000,
    }));

  const evidenceTypes: EvidenceType[] = ["photo", "photo", "photo", "document", "document", "photo", "document", "photo"];
  const evidenceCategories = ["损坏照片", "损坏照片", "现场照片", "提单", "商业发票", "开箱照片", "装箱单", "质检报告"];
  const fileNames = [
    "damage_001.jpg", "damage_002.jpg", "site_overview.jpg",
    "bill_of_lading.pdf", "commercial_invoice.pdf",
    "unboxing_001.jpg", "packing_list.pdf", "quality_report.pdf"
  ];

  const createEvidences = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      id: `${id}-e${i + 1}`,
      caseId: id,
      type: evidenceTypes[i % evidenceTypes.length],
      category: evidenceCategories[i % evidenceCategories.length],
      fileName: fileNames[i % fileNames.length],
      fileUrl: `https://example.com/files/${id}/${fileNames[i % fileNames.length]}`,
      fileSize: [2450000, 3120000, 1890000, 567000, 723000, 2780000, 412000, 956000][i % 8],
      isKey: i < 3,
      remark: [
        "货物外包装明显破损",
        "内部货物可见裂痕",
        "集装箱卸货现场全景",
        "正本提单扫描件",
        "商业发票，显示货值",
        "开箱过程记录",
        "装箱单明细",
        "出厂质量检验报告"
      ][i % 8],
      uploadBy: ["客服小王", "客服小李", surveyorIdx !== undefined ? surveyors[surveyorIdx].name : "系统"][i % 3],
      uploadedAt: dateTimeOffset(reportDays, i * 2),
    }));

  const createInvestigations = (count: number) =>
    Array.from({ length: count }, (_, i) => {
      const sIdx = surveyorIdx !== undefined ? surveyorIdx : i % surveyors.length;
      return {
        id: `${id}-i${i + 1}`,
        caseId: id,
        surveyorId: surveyors[sIdx].id,
        surveyorName: surveyors[sIdx].name,
        location: [destPort + "码头仓库", destPort + "集装箱堆场", destPort + "收货人仓库"][i % 3],
        surveyDate: dateOffset(reportDays + 2 + i),
        report: `经现场查勘，确认货物存在${damageType === "breakage" ? "破损" : damageType === "shortage" ? "短少" : damageType === "wet_damage" ? "湿损" : damageType === "contamination" ? "污染" : "异常"}情况。本次查勘共检查集装箱${count + 1}个，发现受损货物约占总货量的${15 + i * 10}%。建议进一步核实责任方。`,
        causeAnalysis: [
          "初步判断为运输途中装卸操作不当导致货物受损",
          "集装箱在码头堆放期间可能遭遇雨水侵入",
          "货物固定不牢，运输过程中发生碰撞",
          "装货时未严格检查集装箱内部状况"
        ][i % 4],
        liabilityParty: (liabilityParty || "undetermined") as LiabilityParty,
        liabilityRatio: liabilityRatio !== undefined ? liabilityRatio : (i === 0 ? 70 : 30),
        createdBy: "客服主管",
      };
    });

  const costCategories = ["货物损失", "施救费用", "检验费用", "仓储费用", "运输费用"];
  const createCostItems = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      id: `${id}-cost${i + 1}`,
      caseId: id,
      category: costCategories[i % costCategories.length],
      description: [
        "受损货物价值损失",
        "现场施救及整理费用",
        "第三方检验机构费用",
        "货物临时仓储保管费",
        "货物转运及配送费用"
      ][i % 5],
      amount: [35000, 8500, 12000, 6800, 15000][i % 5] + i * 2000,
      currency: i % 3 === 0 ? "USD" : "CNY",
    }));

  const senderRoles: UserRole[] = ["customer_service", "owner", "insurance", "customer_service", "owner", "customer_service", "insurance", "customer_service"];
  const senderNames = ["客服小王", ownerName, "保险专员陈经理", "客服小王", ownerName, "客服主管", "保险专员陈经理", "客服小王"];
  const commContents = [
    `您好，已收到您提交的货损报案，案件编号${id}，我们将尽快安排查勘。`,
    `好的，请尽快处理，这批货比较紧急，客户一直在催。`,
    `您好，已收到相关材料，正在进行初步审核。`,
    `查勘员已安排，预计明日可到达现场进行检验。`,
    `请问查勘结果什么时候能出来？我们需要向客户交代。`,
    `查勘报告已出具，货物确实存在破损情况，责任方初步判定为承运人。`,
    `请提供完整的索赔材料，包括货值证明、运输合同等。`,
    `您好，所有材料已补充完毕，请查收。`
  ];

  const createCommunications = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      id: `${id}-comm${i + 1}`,
      caseId: id,
      senderId: `u${100 + i}`,
      senderName: senderNames[i % senderNames.length],
      senderRole: senderRoles[i % senderRoles.length],
      content: commContents[i % commContents.length],
      type: (i % 4 === 0 ? "system" : "manual") as "system" | "manual",
      isImportant: i % 5 === 0,
      createdAt: dateTimeOffset(reportDays, i * 5),
    }));

  return {
    id,
    reportDate: dateOffset(reportDays),
    reporter,
    ownerId: `o${parseInt(id.slice(-3))}`,
    ownerName,
    ownerContact,
    status,
    damageType,
    damageDescription: [
      "货物外包装箱严重破损，内部产品可见裂痕及变形",
      "到货数量少于提单记载数量，存在明显短少",
      "货物遭受水浸，外包装有水渍痕迹，内部产品受潮",
      "货物表面发现不明污渍，疑似受到其他货物污染",
      "货物存在异常情况，具体原因待进一步调查确认"
    ][damageType === "breakage" ? 0 : damageType === "shortage" ? 1 : damageType === "wet_damage" ? 2 : damageType === "contamination" ? 3 : 4],
    damageLocation: ["集装箱内部前部", "集装箱中部", "集装箱后部", "集装箱门口区域"][parseInt(id.slice(-1)) % 4],
    surveyorId: surveyorIdx !== undefined ? surveyors[surveyorIdx].id : undefined,
    surveyorName: surveyorIdx !== undefined ? surveyors[surveyorIdx].name : undefined,
    deadline: dateOffset(deadlineDays),
    liabilityParty,
    liabilityRatio,
    totalCompensation,
    suggestedCompensation,
    negotiationHistory: status === "negotiating" || status === "closed" ? [
      { date: dateOffset(reportDays + 10), amount: (totalCompensation || 100000) * 0.6, note: "承运人首次报价" },
      { date: dateOffset(reportDays + 15), amount: (totalCompensation || 100000) * 0.75, note: "二次协商" },
      { date: dateOffset(reportDays + 20), amount: (totalCompensation || 100000) * 0.85, note: "最终报价" },
    ] : undefined,
    voyage: {
      id: `${id}-v`,
      vesselName,
      voyageNo,
      originPort,
      destPort,
      etd: dateOffset(etdDays - 7),
      eta: dateOffset(etaDays),
    },
    containers: createContainers(2 + (parseInt(id.slice(-1)) % 2)),
    evidences: createEvidences(4 + (parseInt(id.slice(-2)) % 5)),
    investigations: status !== "pending" ? createInvestigations(1 + (parseInt(id.slice(-1)) % 2)) : [],
    costItems: (status === "costing" || status === "negotiating" || status === "closed") ? createCostItems(2 + (parseInt(id.slice(-1)) % 4)) : [],
    communications: createCommunications(3 + (parseInt(id.slice(-2)) % 6)),
    createdAt: dateTimeOffset(reportDays - 1),
    updatedAt: dateTimeOffset(reportDays + 3),
  };
};

export const mockCases: Case[] = [
  generateCase(
    "CL202606010001", "pending", "breakage",
    "客服小王", "上海宏达贸易有限公司", "13900001001",
    "中远海运宇宙", "COSCO-001",
    "上海港", "新加坡港",
    -10, -3, -1, 7
  ),
  generateCase(
    "CL202606010002", "pending", "shortage",
    "客服小李", "广州昌盛进出口", "13900001002",
    "中海环球", "CSCL-023",
    "深圳港", "釜山港",
    -12, -5, -2, 6
  ),
  generateCase(
    "CL202605280003", "processing", "wet_damage",
    "客服小王", "宁波恒通物流", "13900001003",
    "达飞轮船", "CMA-156",
    "宁波舟山港", "洛杉矶港",
    -20, -2, -8, -2, 0, "undetermined", 0
  ),
  generateCase(
    "CL202605250004", "processing", "contamination",
    "客服小张", "青岛远东贸易", "13900001004",
    "马士基埃德蒙顿", "MAERSK-089",
    "青岛港", "鹿特丹港",
    -25, -8, -12, 2, 1, "carrier", 80
  ),
  generateCase(
    "CL202605200005", "processing", "breakage",
    "客服小李", "天津滨海国际", "13900001005",
    "地中海航运", "MSC-234",
    "天津港", "汉堡港",
    -30, -15, -15, 1, 3, "shipper", 60
  ),
  generateCase(
    "CL202605150006", "processing", "other",
    "客服小王", "厦门海沧供应链", "13900001006",
    "长荣海运", "EMC-078",
    "厦门港", "香港港",
    -35, -20, -18, -5, 2, "third_party", 50
  ),
  generateCase(
    "CL202605100007", "costing", "shortage",
    "客服小张", "大连辽渔集团", "13900001007",
    "东方海外", "OOCL-112",
    "大连港", "新加坡港",
    -40, -25, -25, 0, 4, "carrier", 100, 68500
  ),
  generateCase(
    "CL202605050008", "costing", "wet_damage",
    "客服小李", "重庆两江贸易", "13900001008",
    "阳明海运", "YML-045",
    "上海港", "深圳港",
    -45, -30, -30, 3, 5, "force_majeure", 0, 125000
  ),
  generateCase(
    "CL202604280009", "negotiating", "contamination",
    "客服小王", "成都天府国际", "13900001009",
    "中远海运宇宙", "COSCO-045",
    "宁波舟山港", "新加坡港",
    -55, -40, -38, -8, 1, "carrier", 85, 186000, 158100
  ),
  generateCase(
    "CL202604200010", "negotiating", "breakage",
    "客服小张", "武汉长江航运", "13900001010",
    "中海环球", "CSCL-067",
    "上海港", "釜山港",
    -60, -50, -48, -3, 3, "undetermined", 50, 92000, 69000
  ),
  generateCase(
    "CL202603150011", "closed", "shortage",
    "客服小李", "西安丝绸之路", "13900001011",
    "达飞轮船", "CMA-234",
    "青岛港", "鹿特丹港",
    -90, -70, -80, -30, 0, "carrier", 90, 55000, 49500
  ),
  generateCase(
    "CL202602200012", "closed", "wet_damage",
    "客服小王", "郑州航空港", "13900001012",
    "马士基埃德蒙顿", "MAERSK-201",
    "深圳港", "洛杉矶港",
    -110, -90, -100, -50, 4, "shipper", 70, 230000, 161000
  ),
];
