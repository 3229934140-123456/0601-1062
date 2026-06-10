import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { useCaseStore } from "@/store/useCaseStore";
import { USER_ROLE_LABELS, USER_ROLE_COLORS } from "@/utils/constants";
import { formatDateTime } from "@/utils/format";
import { cn } from "@/lib/utils";
import type { UserRole, Communication as CommType } from "@/types";
import {
  AlertCircle,
  AtSign,
  Paperclip,
  Send,
  Star,
  User,
} from "lucide-react";

type RoleFilter = UserRole | "all";

const CURRENT_USER_ID = "u100";

export default function Communication() {
  const { id } = useParams<{ id: string }>();
  const addCommunication = useCaseStore((state) => state.addCommunication);
  const caseItem = useCaseStore((state) =>
    state.cases.find((c) => c.id === id)
  );

  const [onlyImportant, setOnlyImportant] = useState(false);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [content, setContent] = useState("");
  const [isImportant, setIsImportant] = useState(false);

  const filteredCommunications = useMemo(() => {
    if (!caseItem) return [];
    return caseItem.communications.filter((comm) => {
      if (onlyImportant && !comm.isImportant) return false;
      if (roleFilter !== "all" && comm.type !== "system" && comm.senderRole !== roleFilter) return false;
      return true;
    });
  }, [caseItem, onlyImportant, roleFilter]);

  const handleSend = () => {
    if (!content.trim() || !caseItem) return;
    addCommunication(caseItem.id, {
      senderId: CURRENT_USER_ID,
      senderName: "当前用户",
      senderRole: "customer_service",
      content: content.trim(),
      type: "manual",
      isImportant,
      createdAt: new Date().toISOString(),
    });
    setContent("");
    setIsImportant(false);
  };

  if (!caseItem) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-gray-500">案件不存在</p>
      </div>
    );
  }

  return (
    <div className="card flex flex-col h-[calc(100vh-220px)]">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyImportant}
              onChange={(e) => setOnlyImportant(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-ocean-600 focus:ring-ocean-500"
            />
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            只看重要
          </label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
            className="select-base w-40"
          >
            <option value="all">全部角色</option>
            <option value="customer_service">客服</option>
            <option value="owner">货主</option>
            <option value="insurance">保险</option>
          </select>
        </div>
        <span className="text-sm text-gray-500">
          共 {filteredCommunications.length} 条记录
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin bg-gray-50">
        {filteredCommunications.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-gray-400">暂无沟通记录</p>
          </div>
        ) : (
          filteredCommunications.map((comm) =>
            comm.type === "system" ? (
              <SystemMessage key={comm.id} comm={comm} />
            ) : (
              <ManualMessage key={comm.id} comm={comm} />
            )
          )
        )}
      </div>

      <div className="border-t border-gray-200 bg-white p-4">
        <div className="flex items-center gap-2 mb-3">
          <button className="btn-ghost !py-1.5 !px-3">
            <AtSign className="w-4 h-4" />
            提及
          </button>
          <button className="btn-ghost !py-1.5 !px-3">
            <Paperclip className="w-4 h-4" />
            附件
          </button>
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer ml-2">
            <input
              type="checkbox"
              checked={isImportant}
              onChange={(e) => setIsImportant(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-ocean-600 focus:ring-ocean-500"
            />
            <AlertCircle className="w-4 h-4 text-danger-500" />
            标记重要
          </label>
        </div>
        <div className="flex gap-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="输入消息内容..."
            rows={3}
            className="input-base resize-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.ctrlKey) {
                handleSend();
              }
            }}
          />
          <button
            onClick={handleSend}
            disabled={!content.trim()}
            className="btn-primary self-end !px-6"
          >
            <Send className="w-4 h-4" />
            发送
          </button>
        </div>
      </div>
    </div>
  );
}

function SystemMessage({ comm }: { comm: CommType }) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="w-2.5 h-2.5 rounded-full bg-gray-400 mt-2" />
        <div className="flex-1 w-px bg-gray-200 mt-1" />
      </div>
      <div className="flex-1 pb-4">
        <div className="bg-gray-100 rounded-lg px-4 py-2.5 inline-block max-w-xl">
          <p className="text-sm text-gray-600">{comm.content}</p>
        </div>
        <p className="text-xs text-gray-400 mt-1.5">
          {formatDateTime(comm.createdAt)}
        </p>
      </div>
    </div>
  );
}

function ManualMessage({ comm }: { comm: CommType }) {
  const isSelf = comm.senderId === CURRENT_USER_ID;

  return (
    <div className={cn("flex gap-3", isSelf ? "flex-row-reverse" : "")}>
      <div className="flex flex-col items-center shrink-0">
        <div className="w-10 h-10 rounded-full bg-ocean-100 flex items-center justify-center">
          <User className="w-5 h-5 text-ocean-600" />
        </div>
        <div className="flex-1 w-px bg-gray-200 mt-1" />
      </div>
      <div
        className={cn(
          "flex-1 pb-4 max-w-[70%]",
          isSelf ? "flex flex-col items-end" : ""
        )}
      >
        <div className={cn("flex items-center gap-2 mb-1.5", isSelf ? "flex-row-reverse" : "")}>
          <span className="text-sm font-medium text-gray-800">
            {comm.senderName}
          </span>
          <span
            className={cn(
              "inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full",
              USER_ROLE_COLORS[comm.senderRole]
            )}
          >
            {USER_ROLE_LABELS[comm.senderRole]}
          </span>
          <span className="text-xs text-gray-400">
            {formatDateTime(comm.createdAt)}
          </span>
        </div>
        <div
          className={cn(
            "relative rounded-lg px-4 py-3 inline-block",
            isSelf
              ? "bg-ocean-50 text-gray-800"
              : "bg-white shadow-card border border-gray-100"
          )}
        >
          {comm.isImportant && (
            <AlertCircle
              className={cn(
                "absolute w-4 h-4 text-danger-500",
                isSelf ? "-top-2 -left-2" : "-top-2 -right-2"
              )}
            />
          )}
          <p className="text-sm text-gray-700 whitespace-pre-wrap">
            {comm.content}
          </p>
        </div>
      </div>
    </div>
  );
}
