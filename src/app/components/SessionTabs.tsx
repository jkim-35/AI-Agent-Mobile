import React, { useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import { X, Plus, MessageSquare, BarChart3, ChevronDown, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeContext";
import { motion, AnimatePresence } from "motion/react";

export interface TabData {
  id: string;
  title: string;
  prompt?: string;
  hasActivity: boolean;
  isGenerating: boolean;
}

interface SessionTabsProps {
  tabs: TabData[];
  activeTabId: string;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onNewTab: () => void;
}

export function SessionTabs({ tabs, activeTabId, onSelectTab, onCloseTab, onNewTab }: SessionTabsProps) {
  const { isDark } = useTheme();
  const tabsRef = useRef<HTMLDivElement>(null);
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const [isListOpen, setIsListOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; right: number }>({ top: 0, right: 0 });

  // Position dropdown relative to button
  useEffect(() => {
    if (!isListOpen || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setDropdownPos({
      top: rect.bottom + 4,
      right: window.innerWidth - rect.right,
    });
  }, [isListOpen]);

  // Close list on outside click
  useEffect(() => {
    if (!isListOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        listRef.current && !listRef.current.contains(e.target as Node) &&
        btnRef.current && !btnRef.current.contains(e.target as Node)
      ) {
        setIsListOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isListOpen]);

  // Auto-scroll to active tab
  useEffect(() => {
    const container = tabsRef.current;
    if (!container) return;
    const activeEl = container.querySelector(`[data-tab-id="${activeTabId}"]`) as HTMLElement;
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    }
  }, [activeTabId]);

  return (
    <div className={cn(
      "flex items-center h-[38px] border-b shrink-0 px-1 gap-0.5 overflow-hidden",
      isDark
        ? "bg-[#0f1a20] border-white/8"
        : "bg-[#edf3f5] border-[#d1d9de]"
    )}>
      {/* Tabs scroll container */}
      <div
        ref={tabsRef}
        className="flex items-center gap-0.5 overflow-x-auto scrollbar-none flex-1 min-w-0"
        style={{ scrollbarWidth: "none" }}
      >
        <AnimatePresence initial={false}>
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            const isHovered = hoveredTab === tab.id;

            return (
              <motion.div
                key={tab.id}
                data-tab-id={tab.id}
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="shrink-0"
              >
                <button
                  onClick={() => onSelectTab(tab.id)}
                  onMouseEnter={() => setHoveredTab(tab.id)}
                  onMouseLeave={() => setHoveredTab(null)}
                  className={cn(
                    "group relative flex items-center gap-1.5 h-[30px] pl-2.5 pr-1.5 rounded-t-lg text-[12px] font-medium transition-all duration-150 max-w-[200px] border border-b-0",
                    isActive
                      ? isDark
                        ? "bg-[#1a2830] text-[#e0e8ec] border-white/10"
                        : "bg-white text-[#00171F] border-[#d1d9de] shadow-sm"
                      : isDark
                        ? "text-[#8899a4] hover:text-[#c0cdd4] hover:bg-[#1a2830]/50 border-transparent"
                        : "text-[#5a6e78] hover:text-[#00171F] hover:bg-white/50 border-transparent"
                  )}
                >
                  {/* Activity indicator */}
                  {tab.isGenerating && !isActive && (
                    <div className="absolute -top-0.5 -right-0.5 w-2 h-2">
                      <div className="absolute inset-0 rounded-full bg-[#0DC0D4] animate-ping opacity-40" />
                      <div className="absolute inset-0 rounded-full bg-[#0DC0D4]" />
                    </div>
                  )}

                  {/* Tab icon */}
                  <MessageSquare size={11} className="shrink-0 opacity-60" />

                  {/* Title */}
                  <span className="truncate max-w-[130px] leading-none select-none">
                    {tab.title}
                  </span>

                  {/* Close button */}
                  {tabs.length > 1 && (
                    <span
                      role="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCloseTab(tab.id);
                      }}
                      className={cn(
                        "ml-0.5 p-0.5 rounded transition-all duration-100 shrink-0",
                        isActive || isHovered ? "opacity-60 hover:opacity-100" : "opacity-0",
                        isDark
                          ? "hover:bg-white/10"
                          : "hover:bg-[#00171F]/8"
                      )}
                    >
                      <X size={10} />
                    </span>
                  )}

                  {/* Active indicator line */}
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#0DC0D4]"
                      transition={{ duration: 0.2 }}
                    />
                  )}
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Tab list dropdown button */}
      <div className="shrink-0 ml-0.5">
        <button
          ref={btnRef}
          onClick={() => setIsListOpen(!isListOpen)}
          className={cn(
            "flex items-center gap-1 p-1.5 rounded-md transition-colors duration-150 text-[11px] font-medium",
            isListOpen
              ? isDark
                ? "bg-white/10 text-[#e0e8ec]"
                : "bg-[#00171F]/8 text-[#00171F]"
              : isDark
                ? "text-[#8899a4] hover:text-[#e0e8ec] hover:bg-white/8"
                : "text-[#5a6e78] hover:text-[#00171F] hover:bg-[#00171F]/5"
          )}
          title="Open tabs"
        >
          <Layers size={13} />
          <ChevronDown size={10} className={cn("transition-transform duration-150", isListOpen && "rotate-180")} />
        </button>
      </div>

      {/* Dropdown list — rendered via portal to escape overflow-hidden */}
      {ReactDOM.createPortal(
        <AnimatePresence>
          {isListOpen && (
            <motion.div
              ref={listRef}
              initial={{ opacity: 0, y: -4, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className={cn(
                "fixed z-[999] w-[260px] rounded-lg border shadow-xl overflow-hidden",
                isDark
                  ? "bg-[#1a2830] border-white/10"
                  : "bg-white border-[#d1d9de]"
              )}
              style={{ top: dropdownPos.top, right: dropdownPos.right }}
            >
              {/* Header */}
              <div className={cn(
                "flex items-center justify-between px-3 py-2 border-b",
                isDark ? "border-white/8" : "border-[#edf3f5]"
              )}>
                <span className={cn(
                  "text-[11px] font-semibold uppercase tracking-wider",
                  isDark ? "text-[#8899a4]" : "text-[#5a6e78]"
                )}>
                  Open Tabs ({tabs.length})
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onNewTab();
                    setIsListOpen(false);
                  }}
                  className={cn(
                    "flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors",
                    isDark
                      ? "text-[#0DC0D4] hover:bg-[#0DC0D4]/10"
                      : "text-[#0DC0D4] hover:bg-[#0DC0D4]/8"
                  )}
                >
                  <Plus size={11} />
                  New
                </button>
              </div>

              {/* Tab list */}
              <div className="max-h-[240px] overflow-y-auto py-1">
                {tabs.map((tab) => {
                  const isActive = tab.id === activeTabId;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        onSelectTab(tab.id);
                        setIsListOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors duration-100 group/item",
                        isActive
                          ? isDark
                            ? "bg-[#0DC0D4]/10"
                            : "bg-[#0DC0D4]/6"
                          : isDark
                            ? "hover:bg-white/5"
                            : "hover:bg-[#f5f8fa]"
                      )}
                    >
                      {/* Active dot */}
                      <div className={cn(
                        "w-1.5 h-1.5 rounded-full shrink-0 transition-colors",
                        isActive
                          ? "bg-[#0DC0D4]"
                          : tab.isGenerating
                            ? "bg-[#0DC0D4] animate-pulse"
                            : isDark ? "bg-white/15" : "bg-[#00171F]/12"
                      )} />

                      {/* Icon */}
                      <MessageSquare size={12} className={cn(
                        "shrink-0",
                        isActive
                          ? "text-[#0DC0D4]"
                          : isDark ? "text-[#8899a4]" : "text-[#5a6e78]"
                      )} />

                      {/* Title */}
                      <span className={cn(
                        "flex-1 truncate text-[12px]",
                        isActive
                          ? isDark ? "text-[#e0e8ec] font-medium" : "text-[#00171F] font-medium"
                          : isDark ? "text-[#8899a4]" : "text-[#5a6e78]"
                      )}>
                        {tab.title}
                      </span>

                      {/* Close */}
                      {tabs.length > 1 && (
                        <span
                          role="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onCloseTab(tab.id);
                            if (tabs.length <= 2) setIsListOpen(false);
                          }}
                          className={cn(
                            "p-0.5 rounded opacity-0 group-hover/item:opacity-60 hover:!opacity-100 transition-all shrink-0",
                            isDark ? "hover:bg-white/10" : "hover:bg-[#00171F]/8"
                          )}
                        >
                          <X size={11} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
