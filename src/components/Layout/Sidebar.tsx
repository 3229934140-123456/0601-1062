import { NavLink } from "react-router-dom";
import { Anchor, LayoutList, FilePlus, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", label: "案件列表", icon: LayoutList },
  { to: "/cases/new", label: "新建报案", icon: FilePlus },
  { to: "/statistics", label: "统计分析", icon: BarChart3 },
];

export default function Sidebar() {
  return (
    <aside className="w-[260px] bg-ocean-800 h-screen flex flex-col">
      <div className="px-6 py-5 border-b border-ocean-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-ocean-700 flex items-center justify-center">
            <Anchor className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-white font-semibold text-lg">航运理赔系统</h1>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-5 space-y-1">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to}>
            {({ isActive }) => {
              const Icon = item.icon;
              return (
                <div
                  className={cn(
                    "nav-item",
                    isActive ? "nav-item-active" : "nav-item-inactive"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </div>
              );
            }}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-5 border-t border-ocean-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-ocean-700 flex items-center justify-center">
            <span className="text-white font-medium text-sm">张</span>
          </div>
          <div>
            <p className="text-white font-medium text-sm">张明</p>
            <p className="text-ocean-300 text-xs">保险专员</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
