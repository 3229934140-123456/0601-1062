import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Circle,
  User,
  MapPin,
  Calendar,
  ClipboardList,
  AlertCircle,
  ArrowRight,
  Phone,
  BadgeCheck,
} from "lucide-react";
import { useCaseStore } from "@/store/useCaseStore";
import { LIABILITY_PARTY_OPTIONS } from "@/utils/constants";
import { formatDate } from "@/utils/format";
import { cn } from "@/lib/utils";
import Empty from "@/components/Empty";
import type { LiabilityParty } from "@/types";

const TIMELINE_STEPS = [
  { key: "reported", label: "已报案" },
  { key: "assigned", label: "已分配查勘" },
  { key: "investigated", label: "调查完成" },
  { key: "liability", label: "责任认定" },
  { key: "costing", label: "费用核算" },
];

export default function Liability() {
  const { id: caseId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const cases = useCaseStore((state) => state.cases);
  const surveyors = useCaseStore((state) => state.surveyors);
  const assignSurveyor = useCaseStore((state) => state.assignSurveyor);
  const addInvestigation = useCaseStore((state) => state.addInvestigation);
  const updateCase = useCaseStore((state) => state.updateCase);

  const caseData = cases.find((c) => c.id === caseId);

  const [selectedSurveyorId, setSelectedSurveyorId] = useState<string>("");
  const [assignDate, setAssignDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [surveyLocation, setSurveyLocation] = useState<string>("");
  const [surveyRequirement, setSurveyRequirement] = useState<string>("");

  const latestInvestigation =
    caseData?.investigations[caseData.investigations.length - 1];

  const [surveyDate, setSurveyDate] = useState<string>(
    latestInvestigation?.surveyDate || new Date().toISOString().split("T")[0]
  );
  const [report, setReport] = useState<string>(latestInvestigation?.report || "");
  const [causeAnalysis, setCauseAnalysis] = useState<string>(
    latestInvestigation?.causeAnalysis || ""
  );

  const [liabilityParty, setLiabilityParty] = useState<LiabilityParty>(
    caseData?.liabilityParty || "undetermined"
  );
  const [liabilityRatio, setLiabilityRatio] = useState<number>(
    caseData?.liabilityRatio || 0
  );
  const [liabilityOpinion, setLiabilityOpinion] = useState<string>("");

  if (!caseData) {
    return <Empty />;
  }

  const getCompletedSteps = (): string[] => {
    const steps: string[] = ["reported"];
    if (caseData.surveyorId) steps.push("assigned");
    if (caseData.investigations.length > 0) steps.push("investigated");
    if (caseData.liabilityParty && caseData.liabilityParty !== "undetermined")
      steps.push("liability");
    if (caseData.status === "costing" || caseData.status === "negotiating" || caseData.status === "closed")
      steps.push("costing");
    return steps;
  };

  const completedSteps = getCompletedSteps();

  const selectedSurveyor = surveyors.find((s) => s.id === selectedSurveyorId);
  const assignedSurveyor = caseData.surveyorId
    ? surveyors.find((s) => s.id === caseData.surveyorId)
    : null;

  const handleAssignSurveyor = () => {
    if (!selectedSurveyorId || !caseId) return;
    const surveyor = surveyors.find((s) => s.id === selectedSurveyorId);
    if (!surveyor) return;
    assignSurveyor(caseId, surveyor.id, surveyor.name);
  };

  const handleSaveInvestigation = () => {
    if (!caseId) return;
    if (latestInvestigation) {
      const updatedInvestigations = caseData.investigations.map((inv) =>
        inv.id === latestInvestigation.id
          ? { ...inv, surveyDate, report, causeAnalysis }
          : inv
      );
      updateCase(caseId, { investigations: updatedInvestigations });
    } else if (assignedSurveyor) {
      addInvestigation(caseId, {
        surveyorId: assignedSurveyor.id,
        surveyorName: assignedSurveyor.name,
        location: surveyLocation || caseData.voyage.destPort + "码头",
        surveyDate,
        report,
        causeAnalysis,
        liabilityParty: "undetermined",
        liabilityRatio: 0,
        createdBy: "当前用户",
      });
    }
  };

  const handleSaveLiability = () => {
    if (!caseId) return;
    updateCase(caseId, {
      liabilityParty,
      liabilityRatio,
    });
    if (latestInvestigation) {
      const updatedInvestigations = caseData.investigations.map((inv) =>
        inv.id === latestInvestigation.id
          ? { ...inv, liabilityParty, liabilityRatio }
          : inv
      );
      updateCase(caseId, { investigations: updatedInvestigations });
    }
  };

  const handleNext = () => {
    if (!caseId) return;
    if (caseData.status === "processing") {
      updateCase(caseId, { status: "costing" });
    }
    navigate(`/cases/${caseId}/cost`);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">责任判定</h1>
        <button
          onClick={handleNext}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-ocean-600 text-white text-sm font-medium rounded-lg hover:bg-ocean-700 transition-colors"
        >
          下一步：费用核算
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          {TIMELINE_STEPS.map((step, idx) => {
            const isCompleted = completedSteps.includes(step.key);
            const isLast = idx === TIMELINE_STEPS.length - 1;
            return (
              <div key={step.key} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                      isCompleted
                        ? "bg-ocean-600 text-white"
                        : "bg-gray-100 text-gray-400"
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </div>
                  <span
                    className={cn(
                      "mt-2 text-xs font-medium",
                      isCompleted ? "text-ocean-600" : "text-gray-400"
                    )}
                  >
                    {step.label}
                  </span>
                </div>
                {!isLast && (
                  <div
                    className={cn(
                      "flex-1 h-0.5 mx-2 mb-5",
                      completedSteps.includes(TIMELINE_STEPS[idx + 1].key)
                        ? "bg-ocean-600"
                        : "bg-gray-200"
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <User className="w-5 h-5 text-ocean-600" />
          <h2 className="text-lg font-semibold text-gray-900">查勘分派</h2>
        </div>
        <div className="p-6">
          {!assignedSurveyor ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    选择查勘员
                  </label>
                  <select
                    value={selectedSurveyorId}
                    onChange={(e) => setSelectedSurveyorId(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
                  >
                    <option value="">请选择查勘员</option>
                    {surveyors.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} - {s.region}
                        {s.status === "busy" ? " (忙碌)" : " (空闲)"}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    分派时间
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      value={assignDate}
                      onChange={(e) => setAssignDate(e.target.value)}
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    查勘地点
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={surveyLocation}
                      onChange={(e) => setSurveyLocation(e.target.value)}
                      placeholder="请输入查勘地点"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  查勘要求
                </label>
                <textarea
                  value={surveyRequirement}
                  onChange={(e) => setSurveyRequirement(e.target.value)}
                  placeholder="请输入查勘要求..."
                  rows={3}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent resize-none"
                />
              </div>
              <div className="flex justify-end">
                <button
                  onClick={handleAssignSurveyor}
                  disabled={!selectedSurveyorId}
                  className={cn(
                    "px-5 py-2.5 text-sm font-medium rounded-lg transition-colors",
                    selectedSurveyorId
                      ? "bg-ocean-600 text-white hover:bg-ocean-700"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  )}
                >
                  确认分派
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-ocean-50 to-sea-50 rounded-xl p-5">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-ocean-100 flex items-center justify-center">
                  <User className="w-7 h-7 text-ocean-600" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-gray-900">
                      {assignedSurveyor.name}
                    </span>
                    <BadgeCheck className="w-5 h-5 text-ocean-600" />
                    <span
                      className={cn(
                        "px-2 py-0.5 text-xs rounded-full",
                        assignedSurveyor.status === "available"
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      )}
                    >
                      {assignedSurveyor.status === "available" ? "空闲" : "忙碌"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-gray-400" />
                      {assignedSurveyor.phone}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      {assignedSurveyor.region}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-ocean-600" />
          <h2 className="text-lg font-semibold text-gray-900">调查意见</h2>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              查勘日期
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={surveyDate}
                onChange={(e) => setSurveyDate(e.target.value)}
                className="w-full md:w-64 pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              查勘报告
            </label>
            <textarea
              value={report}
              onChange={(e) => setReport(e.target.value)}
              placeholder="请输入查勘报告..."
              rows={4}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              损坏原因分析
            </label>
            <textarea
              value={causeAnalysis}
              onChange={(e) => setCauseAnalysis(e.target.value)}
              placeholder="请输入损坏原因分析..."
              rows={3}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent resize-none"
            />
          </div>
          <div className="flex justify-end">
            <button
              onClick={handleSaveInvestigation}
              disabled={!assignedSurveyor}
              className={cn(
                "px-5 py-2.5 text-sm font-medium rounded-lg transition-colors",
                assignedSurveyor
                  ? "bg-ocean-600 text-white hover:bg-ocean-700"
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              )}
            >
              保存调查意见
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-ocean-600" />
          <h2 className="text-lg font-semibold text-gray-900">责任认定</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                责任方
              </label>
              <select
                value={liabilityParty}
                onChange={(e) =>
                  setLiabilityParty(e.target.value as LiabilityParty)
                }
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
              >
                {LIABILITY_PARTY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-700">
                责任比例
              </label>
              <span className="text-sm font-semibold text-ocean-600">
                {liabilityRatio}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={liabilityRatio}
              onChange={(e) => setLiabilityRatio(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-ocean-600"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              认定意见
            </label>
            <textarea
              value={liabilityOpinion}
              onChange={(e) => setLiabilityOpinion(e.target.value)}
              placeholder="请输入责任认定意见..."
              rows={3}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent resize-none"
            />
          </div>
          <div className="flex justify-end">
            <button
              onClick={handleSaveLiability}
              className="px-5 py-2.5 bg-ocean-600 text-white text-sm font-medium rounded-lg hover:bg-ocean-700 transition-colors"
            >
              保存责任认定
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
