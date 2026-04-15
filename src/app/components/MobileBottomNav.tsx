import React from "react";
import { Home, MessageSquare, BarChart3, Menu, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeContext";

export type MobileView = "home" | "chat" | "dashboard" | "menu";

interface MobileBottomNavProps {
  activeView: MobileView;
  onNavigate: (view: MobileView) => void;
  hasDashboard: boolean;
  hasChat: boolean;
}

export function MobileBottomNav({ activeView, onNavigate, hasDashboard, hasChat }: MobileBottomNavProps) {
  const { isDark } = useTheme();

  const navItems: { id: MobileView; icon: React.ReactNode; label: string; show: boolean }[] = [
    { id: "home", icon: <Home size={20} />, label: "Home", show: true },
    { id: "chat", icon: <MessageSquare size={20} />, label: "Chat", show: hasChat },
    { id: "dashboard", icon: <BarChart3 size={20} />, label: "Dashboard", show: hasDashboard },
    { id: "menu", icon: <Menu size={20} />, label: "More", show: true },
  ];

  const visibleItems = navItems.filter(item => item.show);

  return (
    <nav className={cn(
      "fixed bottom-0 left-0 right-0 z-50 border-t safe-area-bottom",
      isDark
        ? "bg-[#0f1a20]/95 backdrop-blur-xl border-white/8"
        : "bg-white/95 backdrop-blur-xl border-[#d1d9de]"
    )}
    style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex items-center justify-around h-[56px] px-2">
        {visibleItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 flex-1 h-full rounded-lg transition-colors duration-150",
                isActive
                  ? "text-[#0DC0D4]"
                  : isDark
                    ? "text-[#5a6e78] active:text-[#8899a4]"
                    : "text-[#8899a4] active:text-[#5a6e78]"
              )}
            >
              <div className="relative">
                {item.icon}
                {isActive && (
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-[#0DC0D4]" />
                )}
              </div>
              <span className={cn(
                "text-[10px] font-medium leading-none mt-1",
                isActive ? "text-[#0DC0D4]" : ""
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
