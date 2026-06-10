import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  PackageX,
  MinusCircle,
  Droplets,
  Biohazard,
  HelpCircle,
  Plus,
  Trash2,
  Save,
  Send,
  ChevronDown,
} from "lucide-react";
import { useCaseStore } from "@/store/useCaseStore";
import { DAMAGE_TYPE_OPTIONS, PORTS, VESSEL_NAMES } from "@/utils/constants";
import { generateCaseId } from "@/utils/format";
import { cn } from "@/lib/utils";
import type { DamageType, Container, CaseStatus } from "@/types";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  PackageX,
  MinusCircle,
  Droplets,
  Biohazard,
  HelpCircle,
};

const CONTAINER_SIZES = ["20GP", "40GP", "40HQ", "45HQ"];

interface ContainerForm {
  containerNo: string;
  sealNo: string;
  size: string;
  cargoDesc: string;
  quantity: string;
  weight: string;
  declaredValue: string;
}

export default function CaseForm() {
  const navigate = useNavigate();
  const { addCase } = useCaseStore();

  const caseId = useMemo(() => generateCaseId(), []);
  const today = useMemo(() => new Date().toISOString().split("T")[0], []);

  const [reportDate, setReportDate] = useState(today);
  const [reporter, setReporter] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [ownerContact, setOwnerContact] = useState("");

  const [vesselName, setVesselName] = useState("");
  const [vesselDropdown, setVesselDropdown] = useState(false);
  const [voyageNo, setVoyageNo] = useState("");
  const [originPort, setOriginPort] = useState("");
  const [destPort, setDestPort] = useState("");
  const [etd, setEtd] = useState("");
  const [eta, setEta] = useState("");

  const [containers, setContainers] = useState<ContainerForm[]>([
    {
      containerNo: "",
      sealNo: "",
      size: "40HQ",
      cargoDesc: "",
      quantity: "",
      weight: "",
      declaredValue: "",
    },
  ]);

  const [damageType, setDamageType] = useState<DamageType | "">("");
  const [damageLocation, setDamageLocation] = useState("");
  const [damageDescription, setDamageDescription] = useState("");
  const [deadline, setDeadline] = useState("");

  const filteredVessels = useMemo(() => {
    if (!vesselName) return VESSEL_NAMES;
    return VESSEL_NAMES.filter((v) =>
      v.toLowerCase().includes(vesselName.toLowerCase())
    );
  }, [vesselName]);

  const addContainer = () => {
    setContainers((prev) => [
      ...prev,
      {
        containerNo: "",
        sealNo: "",
        size: "40HQ",
        cargoDesc: "",
        quantity: "",
        weight: "",
        declaredValue: "",
      },
    ]);
  };

  const removeContainer = (idx: number) => {
    if (containers.length > 1) {
      setContainers((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  const updateContainer = (idx: number, field: keyof ContainerForm, value: string) => {
    setContainers((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, [field]: value } : c))
    );
  };

  const buildCaseData = (status: CaseStatus = "pending") => {
    const caseContainers: Omit<Container, "id" | "caseId">[] = containers.map((c) => ({
      containerNo: c.containerNo,
      sealNo: c.sealNo,
      size: c.size,
      cargoDesc: c.cargoDesc,
      quantity: parseFloat(c.quantity) || 0,
      weight: parseFloat(c.weight) || 0,
      declaredValue: parseFloat(c.declaredValue) || 0,
    }));

    return {
      reportDate,
      reporter,
      ownerId: "",
      ownerName,
      ownerContact,
      status,
      damageType: (damageType || "other") as DamageType,
      damageDescription,
      damageLocation,
      deadline,
      voyage: {
        id: "",
        vesselName,
        voyageNo,
        originPort,
        destPort,
        etd,
        eta,
      },
      containers: caseContainers,
      evidences: [],
      investigations: [],
      costItems: [],
      communications: [],
    };
  };

  const handleSave = () => {
    const data = buildCaseData("pending");
    const newCase = addCase(data);
    navigate(`/cases/${newCase.id}/evidence`);
  };

  const handleSubmit = () => {
    const data = buildCaseData("pending");
    const newCase = addCase(data);
    navigate(`/cases/${newCase.id}/evidence`);
  };

  const SectionTitle = ({ num, title }: { num: number; title: string }) => (
    <div className="flex items-center gap-3 mb-5">
      <div className="w-8 h-8 rounded-full bg-ocean-800 text-white flex items-center justify-center text-sm font-semibold">
        {num}
      </div>
      <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
    </div>
  );

  const RequiredLabel = ({ text }: { text: string }) => (
    <label className="label-base">
      <span className="text-danger-500 mr-0.5">*</span>
      {text}
    </label>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">新建报案</h1>
      </div>

      <div className="card p-6">
        <SectionTitle num={1} title="基础信息" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="label-base">案件编号</label>
            <input
              type="text"
              className="input-base bg-gray-50 cursor-not-allowed"
              value={caseId}
              readOnly
            />
          </div>
          <div>
            <RequiredLabel text="报案日期" />
            <input
              type="date"
              className="input-base"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
            />
          </div>
          <div>
            <RequiredLabel text="报案人" />
            <input
              type="text"
              className="input-base"
              placeholder="请输入报案人姓名"
              value={reporter}
              onChange={(e) => setReporter(e.target.value)}
            />
          </div>
          <div>
            <RequiredLabel text="货主名称" />
            <input
              type="text"
              className="input-base"
              placeholder="请输入货主名称"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
            />
          </div>
          <div>
            <RequiredLabel text="联系方式" />
            <input
              type="text"
              className="input-base"
              placeholder="请输入联系电话"
              value={ownerContact}
              onChange={(e) => setOwnerContact(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <SectionTitle num={2} title="航次信息" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="relative">
            <RequiredLabel text="船名" />
            <div className="relative">
              <input
                type="text"
                className="input-base pr-10"
                placeholder="请输入或选择船名"
                value={vesselName}
                onChange={(e) => {
                  setVesselName(e.target.value);
                  setVesselDropdown(true);
                }}
                onFocus={() => setVesselDropdown(true)}
                onBlur={() => setTimeout(() => setVesselDropdown(false), 200)}
              />
              <ChevronDown
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
              />
            </div>
            {vesselDropdown && filteredVessels.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-48 overflow-y-auto scrollbar-thin">
                {filteredVessels.map((v) => (
                  <div
                    key={v}
                    className="px-3 py-2 text-sm hover:bg-ocean-50 cursor-pointer"
                    onMouseDown={() => {
                      setVesselName(v);
                      setVesselDropdown(false);
                    }}
                  >
                    {v}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <RequiredLabel text="航次号" />
            <input
              type="text"
              className="input-base"
              placeholder="请输入航次号"
              value={voyageNo}
              onChange={(e) => setVoyageNo(e.target.value)}
            />
          </div>
          <div>
            <RequiredLabel text="起运港" />
            <select
              className="select-base"
              value={originPort}
              onChange={(e) => setOriginPort(e.target.value)}
            >
              <option value="">请选择起运港</option>
              {PORTS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <RequiredLabel text="目的港" />
            <select
              className="select-base"
              value={destPort}
              onChange={(e) => setDestPort(e.target.value)}
            >
              <option value="">请选择目的港</option>
              {PORTS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <RequiredLabel text="预计开航时间" />
            <input
              type="date"
              className="input-base"
              value={etd}
              onChange={(e) => setEtd(e.target.value)}
            />
          </div>
          <div>
            <RequiredLabel text="预计到港时间" />
            <input
              type="date"
              className="input-base"
              value={eta}
              onChange={(e) => setEta(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-ocean-800 text-white flex items-center justify-center text-sm font-semibold">
              3
            </div>
            <h3 className="text-lg font-semibold text-gray-800">货物/箱信息</h3>
          </div>
          <button className="btn-ghost" onClick={addContainer}>
            <Plus className="w-4 h-4" />
            添加集装箱
          </button>
        </div>
        <div className="space-y-4">
          {containers.map((container, idx) => (
            <div
              key={idx}
              className="border border-gray-200 rounded-lg p-4 bg-gray-50/30"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-600">
                  集装箱 {idx + 1}
                </span>
                {containers.length > 1 && (
                  <button
                    className="text-danger-500 hover:text-danger-600 text-sm flex items-center gap-1"
                    onClick={() => removeContainer(idx)}
                  >
                    <Trash2 className="w-4 h-4" />
                    删除
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <RequiredLabel text="箱号" />
                  <input
                    type="text"
                    className="input-base"
                    placeholder="请输入箱号"
                    value={container.containerNo}
                    onChange={(e) =>
                      updateContainer(idx, "containerNo", e.target.value)
                    }
                  />
                </div>
                <div>
                  <RequiredLabel text="封号" />
                  <input
                    type="text"
                    className="input-base"
                    placeholder="请输入封号"
                    value={container.sealNo}
                    onChange={(e) =>
                      updateContainer(idx, "sealNo", e.target.value)
                    }
                  />
                </div>
                <div>
                  <RequiredLabel text="箱型尺寸" />
                  <select
                    className="select-base"
                    value={container.size}
                    onChange={(e) =>
                      updateContainer(idx, "size", e.target.value)
                    }
                  >
                    {CONTAINER_SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="lg:col-span-3">
                  <RequiredLabel text="货物描述" />
                  <textarea
                    className="input-base min-h-[80px] resize-y"
                    placeholder="请输入货物描述"
                    value={container.cargoDesc}
                    onChange={(e) =>
                      updateContainer(idx, "cargoDesc", e.target.value)
                    }
                  />
                </div>
                <div>
                  <RequiredLabel text="数量" />
                  <input
                    type="number"
                    className="input-base"
                    placeholder="请输入数量"
                    value={container.quantity}
                    onChange={(e) =>
                      updateContainer(idx, "quantity", e.target.value)
                    }
                  />
                </div>
                <div>
                  <RequiredLabel text="重量(吨)" />
                  <input
                    type="number"
                    step="0.01"
                    className="input-base"
                    placeholder="请输入重量"
                    value={container.weight}
                    onChange={(e) =>
                      updateContainer(idx, "weight", e.target.value)
                    }
                  />
                </div>
                <div>
                  <RequiredLabel text="申报价值" />
                  <input
                    type="number"
                    className="input-base"
                    placeholder="请输入申报价值"
                    value={container.declaredValue}
                    onChange={(e) =>
                      updateContainer(idx, "declaredValue", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <SectionTitle num={4} title="损坏信息" />
        <div className="space-y-5">
          <div>
            <RequiredLabel text="损坏类型" />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {DAMAGE_TYPE_OPTIONS.map((opt) => {
                const IconComponent = ICON_MAP[opt.icon];
                const active = damageType === opt.value;
                return (
                  <div
                    key={opt.value}
                    className={cn(
                      "flex items-center gap-2 px-4 py-3 rounded-md border-2 cursor-pointer transition-all",
                      active
                        ? "border-ocean-500 bg-ocean-50"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    )}
                    onClick={() => setDamageType(opt.value)}
                  >
                    <input
                      type="radio"
                      className="sr-only"
                      checked={active}
                      onChange={() => setDamageType(opt.value)}
                    />
                    {IconComponent && (
                      <IconComponent
                        className={cn(
                          "w-5 h-5",
                          active ? "text-ocean-600" : "text-gray-500"
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        "text-sm font-medium",
                        active ? "text-ocean-700" : "text-gray-600"
                      )}
                    >
                      {opt.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <RequiredLabel text="损坏部位" />
              <input
                type="text"
                className="input-base"
                placeholder="请输入损坏部位"
                value={damageLocation}
                onChange={(e) => setDamageLocation(e.target.value)}
              />
            </div>
            <div>
              <RequiredLabel text="处理时限" />
              <input
                type="date"
                className="input-base"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
          </div>
          <div>
            <RequiredLabel text="损坏描述" />
            <textarea
              className="input-base min-h-[100px] resize-y"
              placeholder="请详细描述损坏情况"
              value={damageDescription}
              onChange={(e) => setDamageDescription(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button className="btn-secondary" onClick={handleSave}>
          <Save className="w-4 h-4" />
          暂存
        </button>
        <button className="btn-primary" onClick={handleSubmit}>
          <Send className="w-4 h-4" />
          提交报案
        </button>
      </div>
    </div>
  );
}
