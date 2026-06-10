import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  AlertTriangle,
  CheckCircle,
  FileClock,
  Search,
  RotateCcw,
  Eye,
} from "lucide-react";
import { useCaseStore } from "@/store/useCaseStore";
import StatCard from "@/components/StatCard/StatCard";
import StatusTag from "@/components/StatusTag/StatusTag";
import DamageTypeTag from "@/components/DamageTypeTag/DamageTypeTag";
import {
  STATUS_OPTIONS,
  DAMAGE_TYPE_OPTIONS,
  PORTS,
  VESSEL_NAMES,
} from "@/utils/constants";
import {
  formatDate,
  isOverdue,
  isNearDeadline,
  getDaysRemaining,
} from "@/utils/format";
import { cn } from "@/lib/utils";
import type { CaseFilters, DamageType, CaseStatus } from "@/types";

export default function CaseList() {
  const navigate = useNavigate();
  const { cases, filters, setFilters } = useCaseStore();

  const stats = useMemo(() => {
    const pending = cases.filter((c) => c.status === "pending").length;
    const processing = cases.filter(
      (c) =>
        c.status === "processing" ||
        c.status === "costing" ||
        c.status === "negotiating"
    ).length;
    const closed = cases.filter((c) => c.status === "closed").length;
    const overdue = cases.filter((c) => isOverdue(c.deadline)).length;
    return { pending, processing, closed, overdue };
  }, [cases]);

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      if (filters.keyword) {
        const kw = filters.keyword.toLowerCase();
        const match =
          c.id.toLowerCase().includes(kw) ||
          c.ownerName.toLowerCase().includes(kw) ||
          c.voyage.vesselName.toLowerCase().includes(kw) ||
          c.containers.some((co) => co.containerNo.toLowerCase().includes(kw));
        if (!match) return false;
      }
      if (filters.vesselName && c.voyage.vesselName !== filters.vesselName)
        return false;
      if (
        filters.port &&
        c.voyage.originPort !== filters.port &&
        c.voyage.destPort !== filters.port
      )
        return false;
      if (filters.status && c.status !== filters.status) return false;
      if (filters.damageType && c.damageType !== filters.damageType)
        return false;
      if (filters.dateFrom && c.reportDate < filters.dateFrom) return false;
      if (filters.dateTo && c.reportDate > filters.dateTo) return false;
      if (filters.onlyOverdue && !isOverdue(c.deadline)) return false;
      return true;
    });
  }, [cases, filters]);

  const allVesselNames = useMemo(() => {
    const names = new Set(VESSEL_NAMES);
    cases.forEach((c) => names.add(c.voyage.vesselName));
    return Array.from(names);
  }, [cases]);

  const handleFilterChange = (key: keyof CaseFilters, value: string | boolean) => {
    setFilters({ [key]: value } as Partial<CaseFilters>);
  };

  const handleReset = () => {
    setFilters({
      keyword: "",
      vesselName: "",
      port: "",
      status: "",
      damageType: "",
      dateFrom: "",
      dateTo: "",
      onlyOverdue: false,
    });
  };

  const renderDeadline = (deadline: string) => {
    const overdue = isOverdue(deadline);
    const near = isNearDeadline(deadline);
    const days = getDaysRemaining(deadline);

    let text = "";
    if (overdue) {
      text = `已逾期 ${Math.abs(days)} 天`;
    } else if (days === 0) {
      text = "今天到期";
    } else {
      text = `剩余 ${days} 天`;
    }

    return (
      <span
        className={cn(
          overdue && "text-danger-500 animate-pulse font-medium",
          near && !overdue && "text-amber-600 font-medium",
          !overdue && !near && "text-gray-600"
        )}
      >
        {formatDate(deadline)}
        <span className="ml-1">({text})</span>
      </span>
    );
  };

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="待处理"
          value={stats.pending}
          icon={Clock}
          colorClass="bg-amber-100 text-amber-600"
        />
        <StatCard
          title="处理中"
          value={stats.processing}
          icon={FileClock}
          colorClass="bg-ocean-100 text-ocean-600"
        />
        <StatCard
          title="已结案"
          value={stats.closed}
          icon={CheckCircle}
          colorClass="bg-sea-500/10 text-sea-600"
        />
        <StatCard
          title="已逾期"
          value={stats.overdue}
          icon={AlertTriangle}
          colorClass="bg-danger-500/10 text-danger-500"
        />
      </div>

      <div className="card p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="label-base">关键词</label>
            <input
              type="text"
              className="input-base"
              placeholder="案件编号/货主/船名/箱号"
              value={filters.keyword || ""}
              onChange={(e) => handleFilterChange("keyword", e.target.value)}
            />
          </div>
          <div>
            <label className="label-base">船名</label>
            <select
              className="select-base"
              value={filters.vesselName || ""}
              onChange={(e) => handleFilterChange("vesselName", e.target.value)}
            >
              <option value="">全部船名</option>
              {allVesselNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-base">港口</label>
            <select
              className="select-base"
              value={filters.port || ""}
              onChange={(e) => handleFilterChange("port", e.target.value)}
            >
              <option value="">全部港口</option>
              {PORTS.map((port) => (
                <option key={port} value={port}>
                  {port}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-base">案件状态</label>
            <select
              className="select-base"
              value={filters.status || ""}
              onChange={(e) => handleFilterChange("status", e.target.value as CaseStatus | "")}
            >
              <option value="">全部状态</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-base">损坏类型</label>
            <select
              className="select-base"
              value={filters.damageType || ""}
              onChange={(e) => handleFilterChange("damageType", e.target.value as DamageType | "")}
            >
              <option value="">全部类型</option>
              {DAMAGE_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-base">报案日期从</label>
            <input
              type="date"
              className="input-base"
              value={filters.dateFrom || ""}
              onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
            />
          </div>
          <div>
            <label className="label-base">报案日期至</label>
            <input
              type="date"
              className="input-base"
              value={filters.dateTo || ""}
              onChange={(e) => handleFilterChange("dateTo", e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-gray-300 text-ocean-600 focus:ring-ocean-400"
                checked={filters.onlyOverdue || false}
                onChange={(e) => handleFilterChange("onlyOverdue", e.target.checked)}
              />
              <span className="text-sm text-gray-700">仅看逾期</span>
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <button className="btn-secondary" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
            重置
          </button>
          <button className="btn-primary">
            <Search className="w-4 h-4" />
            搜索
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-800">
            案件列表 <span className="text-sm text-gray-500 ml-2">共 {filteredCases.length} 条</span>
          </h2>
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[1200px]">
            <thead>
              <tr>
                <th className="table-th">案件编号</th>
                <th className="table-th">货主</th>
                <th className="table-th">船名/航次</th>
                <th className="table-th">箱号</th>
                <th className="table-th">损坏类型</th>
                <th className="table-th">状态</th>
                <th className="table-th">报案日期</th>
                <th className="table-th">处理时限</th>
                <th className="table-th">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredCases.map((c, idx) => {
                const overdue = isOverdue(c.deadline);
                return (
                  <tr
                    key={c.id}
                    className={cn(
                      "border-t border-gray-100 hover:bg-ocean-50/50 transition-colors",
                      idx % 2 === 1 && "bg-gray-50/50",
                      overdue && "bg-danger-500/10 hover:bg-danger-500/15"
                    )}
                  >
                    <td className="table-td">
                      <a
                        className="text-ocean-600 hover:text-ocean-800 font-medium cursor-pointer hover:underline"
                        onClick={() => navigate(`/cases/${c.id}`)}
                      >
                        {c.id}
                      </a>
                    </td>
                    <td className="table-td">{c.ownerName}</td>
                    <td className="table-td">
                      <div>{c.voyage.vesselName}</div>
                      <div className="text-xs text-gray-500">{c.voyage.voyageNo}</div>
                    </td>
                    <td className="table-td">
                      {c.containers.map((co) => co.containerNo).join(", ")}
                    </td>
                    <td className="table-td">
                      <DamageTypeTag type={c.damageType} />
                    </td>
                    <td className="table-td">
                      <StatusTag status={c.status} />
                    </td>
                    <td className="table-td">{formatDate(c.reportDate)}</td>
                    <td className="table-td">{renderDeadline(c.deadline)}</td>
                    <td className="table-td">
                      <button
                        className="btn-ghost"
                        onClick={() => navigate(`/cases/${c.id}`)}
                      >
                        <Eye className="w-4 h-4" />
                        查看
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredCases.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-gray-400">
                    暂无数据
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
