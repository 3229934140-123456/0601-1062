import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import {
  Plus,
  Trash2,
  DollarSign,
  Handshake,
  MessageSquare,
  Send,
  XCircle,
  Calculator,
  AlertTriangle,
} from "lucide-react";
import { useCaseStore } from "@/store/useCaseStore";
import { COST_CATEGORIES } from "@/utils/constants";
import { formatCurrency, formatDate } from "@/utils/format";
import { cn } from "@/lib/utils";
import Empty from "@/components/Empty";
import type { CostItem } from "@/types";

export default function CostAccounting() {
  const { id: caseId } = useParams<{ id: string }>();
  const cases = useCaseStore((state) => state.cases);
  const addCostItem = useCaseStore((state) => state.addCostItem);
  const updateCase = useCaseStore((state) => state.updateCase);
  const updateCompensation = useCaseStore((state) => state.updateCompensation);
  const closeCase = useCaseStore((state) => state.closeCase);

  const caseData = cases.find((c) => c.id === caseId);

  const [costItems, setCostItems] = useState<CostItem[]>(
    caseData?.costItems || []
  );
  const [compensationNote, setCompensationNote] = useState<string>("");
  const [negotiationAmount, setNegotiationAmount] = useState<string>("");
  const [negotiationNote, setNegotiationNote] = useState<string>("");
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);

  const latestInvestigation =
    caseData?.investigations[caseData.investigations.length - 1];

  const liabilityRatio =
    latestInvestigation?.liabilityRatio ?? caseData?.liabilityRatio ?? 0;

  const declaredValue = useMemo(() => {
    if (!caseData) return 0;
    return caseData.containers.reduce((sum, c) => sum + c.declaredValue, 0);
  }, [caseData]);

  const totalLoss = useMemo(() => {
    return costItems.reduce((sum, item) => {
      const rate = item.currency === "USD" ? 7.2 : 1;
      return sum + item.amount * rate;
    }, 0);
  }, [costItems]);

  const [suggestedAmount, setSuggestedAmount] = useState<number>(
    caseData?.suggestedCompensation ??
      Math.round(totalLoss * (liabilityRatio / 100))
  );

  const [adjustmentRatio, setAdjustmentRatio] = useState<number>(liabilityRatio);

  const finalAmount =
    caseData?.negotiationHistory && caseData.negotiationHistory.length > 0
      ? caseData.negotiationHistory[caseData.negotiationHistory.length - 1].amount
      : suggestedAmount;

  if (!caseData) {
    return <Empty />;
  }

  const handleAddCostItem = () => {
    if (!caseId) return;
    const newItem: CostItem = {
      id: `cost-${Date.now()}`,
      caseId,
      category: COST_CATEGORIES[0],
      description: "",
      amount: 0,
      currency: "CNY",
    };
    setCostItems([...costItems, newItem]);
    addCostItem(caseId, {
      category: newItem.category,
      description: newItem.description,
      amount: newItem.amount,
      currency: newItem.currency,
    });
  };

  const handleUpdateCostItem = (
    id: string,
    field: keyof CostItem,
    value: string | number
  ) => {
    const updated = costItems.map((item) =>
      item.id === id ? { ...item, [field]: value } : item
    );
    setCostItems(updated);
    if (caseId) {
      updateCase(caseId, { costItems: updated });
    }
  };

  const handleDeleteCostItem = (id: string) => {
    const updated = costItems.filter((item) => item.id !== id);
    setCostItems(updated);
    if (caseId) {
      updateCase(caseId, { costItems: updated });
    }
  };

  const handleAdjustmentChange = (value: number) => {
    setAdjustmentRatio(value);
    setSuggestedAmount(Math.round(totalLoss * (value / 100)));
  };

  const handleSubmitCompensation = () => {
    if (!caseId) return;
    updateCompensation(caseId, suggestedAmount, compensationNote || undefined);
  };

  const handleAddNegotiation = () => {
    if (!caseId || !negotiationAmount) return;
    const amount = Number(negotiationAmount);
    const historyEntry = {
      date: new Date().toISOString().split("T")[0],
      amount,
      note: negotiationNote,
    };
    const newHistory = [...(caseData.negotiationHistory || []), historyEntry];
    updateCase(caseId, {
      negotiationHistory: newHistory,
      totalCompensation: amount,
    });
    setNegotiationAmount("");
    setNegotiationNote("");
  };

  const handleCloseCase = () => {
    if (!caseId) return;
    closeCase(caseId);
    setShowCloseConfirm(false);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">费用核算</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSubmitCompensation}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-ocean-600 text-white text-sm font-medium rounded-lg hover:bg-ocean-700 transition-colors"
          >
            <Send className="w-4 h-4" />
            提交赔付建议
          </button>
          <button
            onClick={() => setShowCloseConfirm(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-600 text-sm font-medium rounded-lg hover:bg-red-100 transition-colors border border-red-200"
          >
            <XCircle className="w-4 h-4" />
            结案
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-ocean-600" />
            <h2 className="text-lg font-semibold text-gray-900">损失明细</h2>
          </div>
          <button
            onClick={handleAddCostItem}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-ocean-600 bg-ocean-50 rounded-lg hover:bg-ocean-100 transition-colors"
          >
            <Plus className="w-4 h-4" />
            添加费用项
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  类别
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  费用说明
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  金额
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  币种
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {costItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                    暂无费用项，点击上方"添加费用项"开始录入
                  </td>
                </tr>
              ) : (
                costItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <select
                        value={item.category}
                        onChange={(e) =>
                          handleUpdateCostItem(item.id, "category", e.target.value)
                        }
                        className="px-2 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
                      >
                        {COST_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          handleUpdateCostItem(item.id, "description", e.target.value)
                        }
                        placeholder="费用说明"
                        className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        value={item.amount}
                        onChange={(e) =>
                          handleUpdateCostItem(
                            item.id,
                            "amount",
                            Number(e.target.value)
                          )
                        }
                        placeholder="0.00"
                        className="w-32 px-2 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={item.currency}
                        onChange={(e) =>
                          handleUpdateCostItem(item.id, "currency", e.target.value)
                        }
                        className="px-2 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
                      >
                        <option value="CNY">CNY</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteCostItem(item.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {costItems.length > 0 && (
              <tfoot className="bg-gray-50">
                <tr>
                  <td
                    colSpan={2}
                    className="px-4 py-3 text-sm font-semibold text-gray-900 text-right"
                  >
                    合计金额（CNY）
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-ocean-600">
                    {formatCurrency(totalLoss, "CNY")}
                  </td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-ocean-600" />
          <h2 className="text-lg font-semibold text-gray-900">赔付建议</h2>
        </div>
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500 mb-1">申报价值</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(declaredValue, "CNY")}
              </p>
            </div>
            <div className="bg-ocean-50 rounded-lg p-4">
              <p className="text-sm text-ocean-600 mb-1">责任比例</p>
              <p className="text-2xl font-bold text-ocean-700">{liabilityRatio}%</p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-700">
                赔付调整比例
              </label>
              <span className="text-sm font-semibold text-ocean-600">
                {adjustmentRatio}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={adjustmentRatio}
              onChange={(e) => handleAdjustmentChange(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-ocean-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              建议赔付金额
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                ¥
              </span>
              <input
                type="number"
                value={suggestedAmount}
                onChange={(e) => setSuggestedAmount(Number(e.target.value))}
                className="w-full pl-8 pr-3 py-3 text-xl font-semibold border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
              />
            </div>
            <p className="mt-1.5 text-xs text-gray-500">
              计算公式：损失合计 {formatCurrency(totalLoss)} × 责任比例 {adjustmentRatio}% = {formatCurrency(Math.round(totalLoss * (adjustmentRatio / 100)))}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              赔付备注
            </label>
            <textarea
              value={compensationNote}
              onChange={(e) => setCompensationNote(e.target.value)}
              placeholder="请输入赔付备注说明..."
              rows={3}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent resize-none"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <Handshake className="w-5 h-5 text-ocean-600" />
          <h2 className="text-lg font-semibold text-gray-900">协商记录</h2>
        </div>
        <div className="p-6 space-y-5">
          {caseData.negotiationHistory && caseData.negotiationHistory.length > 0 ? (
            <div className="space-y-3">
              {caseData.negotiationHistory.map((record, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg"
                >
                  <div className="w-8 h-8 rounded-full bg-ocean-100 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-4 h-4 text-ocean-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-ocean-600">
                        {formatCurrency(record.amount)}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatDate(record.date)}
                      </span>
                    </div>
                    {record.note && (
                      <p className="mt-1 text-sm text-gray-600">{record.note}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-gray-400 text-sm">
              暂无协商记录
            </div>
          )}

          <div className="border-t border-gray-100 pt-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                协商金额
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  ¥
                </span>
                <input
                  type="number"
                  value={negotiationAmount}
                  onChange={(e) => setNegotiationAmount(e.target.value)}
                  placeholder="请输入协商金额"
                  className="w-full pl-8 pr-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                协商备注
              </label>
              <textarea
                value={negotiationNote}
                onChange={(e) => setNegotiationNote(e.target.value)}
                placeholder="请输入本次协商的备注说明..."
                rows={2}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent resize-none"
              />
            </div>
            <div className="flex justify-end">
              <button
                onClick={handleAddNegotiation}
                disabled={!negotiationAmount}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                  negotiationAmount
                    ? "bg-ocean-600 text-white hover:bg-ocean-700"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                )}
              >
                <Plus className="w-4 h-4" />
                添加协商记录
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-5 border border-green-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-700">最终赔付金额</p>
                <p className="mt-1 text-3xl font-bold text-green-700">
                  {formatCurrency(finalAmount)}
                </p>
              </div>
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                <Handshake className="w-7 h-7 text-green-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {showCloseConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">确认结案</h3>
                <p className="text-sm text-gray-500">案件编号：{caseData.id}</p>
              </div>
            </div>
            <p className="text-gray-600 mb-6">
              结案后将无法再修改案件信息，确认要结案吗？
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowCloseConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleCloseCase}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                确认结案
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
