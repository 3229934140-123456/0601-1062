import { Inbox } from "lucide-react";

export default function Empty({ title = "暂无数据", description = "还没有相关内容" }: { title?: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <Inbox className="w-8 h-8 text-gray-400" />
      </div>
      <p className="text-base font-medium text-gray-700">
        {title}
      </p>
      <p className="text-sm text-gray-400 mt-1">
        {description}
      </p>
    </div>
  );
}
