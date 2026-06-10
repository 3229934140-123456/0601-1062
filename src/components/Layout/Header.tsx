import { useLocation } from "react-router-dom";
import { Search, Bell } from "lucide-react";

const pageTitles: Record<string, string> = {
  "/": "案件列表",
  "/cases/new": "新建报案",
  "/statistics": "统计分析",
};

export default function Header() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || "航运理赔系统";

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <h2 className="text-lg font-semibold text-gray-800">{title}</h2>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="搜索..."
            className="w-64 pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-ocean-400 focus:border-transparent placeholder:text-gray-400"
          />
        </div>

        <button className="relative w-9 h-9 flex items-center justify-center rounded-md hover:bg-gray-100 transition-colors">
          <Bell className="w-5 h-5 text-gray-600" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="w-9 h-9 rounded-full bg-ocean-100 flex items-center justify-center">
          <span className="text-ocean-700 font-medium text-sm">张</span>
        </div>
      </div>
    </header>
  );
}
