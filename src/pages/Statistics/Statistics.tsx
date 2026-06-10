import { useMemo } from "react";
import { useCaseStore } from "@/store/useCaseStore";
import StatCard from "@/components/StatCard/StatCard";
import { formatCurrency } from "@/utils/format";
import {
  DAMAGE_TYPE_OPTIONS,
  LIABILITY_PARTY_OPTIONS,
} from "@/utils/constants";
import type { DamageType, LiabilityParty } from "@/types";
import {
  FileText,
  CheckCircle2,
  DollarSign,
  Clock,
  FileDown,
  Download,
} from "lucide-react";
import {
  ComposedChart,
  Bar,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const PIE_COLORS = [
  "#2e649c",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
];

const HIGH_CAUSES = [
  { rank: 1, cause: "装卸操作不当", count: 18, ratio: 28.1, amount: 2350000 },
  { rank: 2, cause: "集装箱密封不良雨水侵入", count: 12, ratio: 18.8, amount: 1680000 },
  { rank: 3, cause: "货物固定不牢运输碰撞", count: 10, ratio: 15.6, amount: 1420000 },
  { rank: 4, cause: "装货前集装箱未检查", count: 8, ratio: 12.5, amount: 980000 },
  { rank: 5, cause: "码头堆放期间管理不善", count: 6, ratio: 9.4, amount: 760000 },
  { rank: 6, cause: "运输途中颠簸损坏", count: 5, ratio: 7.8, amount: 580000 },
  { rank: 7, cause: "其他原因", count: 5, ratio: 7.8, amount: 430000 },
];

export default function Statistics() {
  const cases = useCaseStore((state) => state.cases);

  const stats = useMemo(() => {
    const totalCases = cases.length;
    const closedCases = cases.filter((c) => c.status === "closed");
    const totalCompensation = cases.reduce(
      (sum, c) => sum + (c.totalCompensation || 0),
      0
    );

    let avgCloseDays = 0;
    if (closedCases.length > 0) {
      const totalDays = closedCases.reduce((sum, c) => {
        const start = new Date(c.reportDate).getTime();
        const end = new Date(c.updatedAt).getTime();
        return sum + Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      }, 0);
      avgCloseDays = Math.round(totalDays / closedCases.length);
    }

    return {
      totalCases,
      closedCount: closedCases.length,
      totalCompensation,
      avgCloseDays,
    };
  }, [cases]);

  const monthlyData = useMemo(() => {
    const months: { name: string; cases: number; compensation: number }[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const monthCases = cases.filter((c) => {
        const caseDate = new Date(c.reportDate);
        return (
          caseDate.getFullYear() === date.getFullYear() &&
          caseDate.getMonth() === date.getMonth()
        );
      });
      months.push({
        name: `${date.getMonth() + 1}月`,
        cases: monthCases.length,
        compensation: monthCases.reduce(
          (sum, c) => sum + (c.totalCompensation || 0),
          0
        ),
      });
    }

    return months;
  }, [cases]);

  const damageTypeData = useMemo(() => {
    const result: { name: string; value: number; color: string }[] = [];
    DAMAGE_TYPE_OPTIONS.forEach((opt) => {
      const count = cases.filter((c) => c.damageType === opt.value).length;
      if (count > 0) {
        result.push({
          name: opt.label,
          value: count,
          color: opt.color.split(" ")[0].replace("bg-", ""),
        });
      }
    });
    return result;
  }, [cases]);

  const liabilityData = useMemo(() => {
    const result: { name: string; value: number }[] = [];
    LIABILITY_PARTY_OPTIONS.forEach((opt) => {
      const count = cases.filter(
        (c) => c.liabilityParty === opt.value
      ).length;
      if (count > 0) {
        result.push({
          name: opt.label,
          value: count,
        });
      }
    });
    return result;
  }, [cases]);

  const handleExportPDF = () => {
    alert("结案报告PDF导出功能开发中...");
  };

  const handleExportExcel = () => {
    alert("赔付明细Excel导出功能开发中...");
  };

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="案件总数"
          value={stats.totalCases}
          icon={FileText}
          colorClass="bg-ocean-100 text-ocean-700"
        />
        <StatCard
          title="结案数量"
          value={stats.closedCount}
          icon={CheckCircle2}
          colorClass="bg-sea-500/10 text-sea-600"
        />
        <StatCard
          title="总赔付金额"
          value={formatCurrency(stats.totalCompensation)}
          icon={DollarSign}
          colorClass="bg-amber-100 text-amber-700"
        />
        <StatCard
          title="平均结案周期"
          value={`${stats.avgCloseDays} 天`}
          icon={Clock}
          colorClass="bg-purple-100 text-purple-700"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="text-base font-semibold text-gray-800">月度案件与赔付趋势</h3>
          <div className="flex gap-2">
            <button onClick={handleExportPDF} className="btn-secondary">
              <FileDown className="w-4 h-4" />
              导出结案报告PDF
            </button>
            <button onClick={handleExportExcel} className="btn-primary">
              <Download className="w-4 h-4" />
              导出赔付明细Excel
            </button>
          </div>
        </div>
        <div className="card-body">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fill: "#6b7280", fontSize: 12 }} />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  label={{ value: "案件数量", angle: -90, position: "insideLeft", fill: "#6b7280" }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  label={{ value: "赔付金额(元)", angle: 90, position: "insideRight", fill: "#6b7280" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                />
                <Legend />
                <Bar
                  yAxisId="left"
                  dataKey="cases"
                  name="案件数量"
                  fill="#2e649c"
                  radius={[4, 4, 0, 0]}
                  barSize={40}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="compensation"
                  name="赔付金额"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ r: 5, fill: "#10B981" }}
                  activeDot={{ r: 7 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-base font-semibold text-gray-800">损坏类型分布</h3>
          </div>
          <div className="card-body">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={damageTypeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fill: "#6b7280", fontSize: 12 }} />
                  <YAxis tick={{ fill: "#6b7280", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar
                    dataKey="value"
                    name="案件数量"
                    radius={[4, 4, 0, 0]}
                    barSize={50}
                  >
                    {damageTypeData.map((entry, index) => {
                      const colorMap: Record<string, string> = {
                        "red-100": "#EF4444",
                        "amber-100": "#F59E0B",
                        "ocean-100": "#2e649c",
                        "yellow-100": "#EAB308",
                        "gray-100": "#6B7280",
                      };
                      return (
                        <Cell
                          key={`cell-${index}`}
                          fill={colorMap[entry.color] || "#2e649c"}
                        />
                      );
                    })}
                  </Bar>
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-base font-semibold text-gray-800">责任方分布</h3>
          </div>
          <div className="card-body">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={liabilityData}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(1)}%`
                    }
                    outerRadius={90}
                    innerRadius={40}
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {liabilityData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="text-base font-semibold text-gray-800">高发原因分析</h3>
        </div>
        <div className="card-body p-0">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th w-20">排名</th>
                <th className="table-th">原因描述</th>
                <th className="table-th w-32 text-right">案件数量</th>
                <th className="table-th w-32 text-right">占比</th>
                <th className="table-th w-40 text-right">赔付金额</th>
              </tr>
            </thead>
            <tbody>
              {HIGH_CAUSES.map((item) => (
                <tr key={item.rank} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="table-td">
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold ${
                        item.rank <= 3
                          ? "bg-danger-500 text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {item.rank}
                    </span>
                  </td>
                  <td className="table-td font-medium text-gray-700">{item.cause}</td>
                  <td className="table-td text-right">{item.count}</td>
                  <td className="table-td text-right text-sea-600 font-medium">
                    {item.ratio}%
                  </td>
                  <td className="table-td text-right font-semibold text-gray-800">
                    {formatCurrency(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
