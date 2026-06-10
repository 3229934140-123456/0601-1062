import { useParams, NavLink, Outlet } from "react-router-dom";
import { useCaseStore } from "@/store/useCaseStore";
import StatusTag from "@/components/StatusTag/StatusTag";
import DamageTypeTag from "@/components/DamageTypeTag/DamageTypeTag";
import { FileText, Scale, Calculator, MessageSquare, Clock, Ship, User } from "lucide-react";
import { formatDate, getDaysRemaining, isOverdue, isNearDeadline } from "@/utils/format";
import { cn } from "@/lib/utils";

export default function CaseDetail() {
  const { id } = useParams<{ id: string }>();
  const caseItem = useCaseStore((state) =>
    state.cases.find((c) => c.id === id)
  );

  if (!caseItem) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-gray-500">案件不存在</p>
      </div>
    );
  }

  const daysRemaining = getDaysRemaining(caseItem.deadline);
  const overdue = isOverdue(caseItem.deadline);
  const nearDeadline = isNearDeadline(caseItem.deadline);

  const tabs = [
    {
      to: `/cases/${caseItem.id}/evidence`,
      label: "证据中心",
      icon: FileText,
    },
    {
      to: `/cases/${caseItem.id}/liability`,
      label: "责任判定",
      icon: Scale,
    },
    {
      to: `/cases/${caseItem.id}/cost`,
      label: "费用核算",
      icon: Calculator,
    },
    {
      to: `/cases/${caseItem.id}/communication`,
      label: "沟通记录",
      icon: MessageSquare,
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="card">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">案件编号</span>
              <span className="text-base font-semibold text-gray-800">{caseItem.id}</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">货主</span>
              <span className="text-sm font-medium text-gray-700">{caseItem.ownerName}</span>
            </div>
            <div className="flex items-center gap-2">
              <Ship className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">船名航次</span>
              <span className="text-sm font-medium text-gray-700">
                {caseItem.voyage.vesselName} / {caseItem.voyage.voyageNo}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">损坏类型</span>
              <DamageTypeTag type={caseItem.damageType} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">状态</span>
              <StatusTag status={caseItem.status} />
            </div>
            <div className="flex items-center gap-2">
              <Clock
                className={cn(
                  "w-4 h-4",
                  overdue ? "text-danger-500" : nearDeadline ? "text-amber-500" : "text-gray-400"
                )}
              />
              <span className="text-sm text-gray-500">处理时限</span>
              <span
                className={cn(
                  "text-sm font-medium",
                  overdue
                    ? "text-danger-500"
                    : nearDeadline
                    ? "text-amber-600"
                    : "text-gray-700"
                )}
              >
                {formatDate(caseItem.deadline)}
                {overdue
                  ? " (已逾期)"
                  : nearDeadline
                  ? ` (剩余${daysRemaining}天)`
                  : ` (剩余${daysRemaining}天)`}
              </span>
            </div>
          </div>
        </div>
        <div className="flex border-b border-gray-100 px-2">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 px-5 py-3.5 text-sm font-medium border-b-2 -mb-px transition-colors",
                  isActive
                    ? "text-ocean-700 border-ocean-600"
                    : "text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300"
                )
              }
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </NavLink>
          ))}
        </div>
      </div>
      <Outlet />
    </div>
  );
}
