import React, { useState } from "react";
import {
  X, Search, Database, ChevronRight, ChevronDown, Clock, FolderKanban,
  Anchor, Menu, Pencil, Eye, Satellite, Navigation,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeContext";
import { motion, AnimatePresence } from "motion/react";
import type { Session } from "../data/mockData";
import { dataLinks, type DataLink } from "../data/mockData";
import type { ScheduledPrompt } from "./PromptSchedulerModal";
import svgPaths from "../../imports/svg-0hkkvg107c";

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: Session[];
  selectedSessionId?: string;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  scheduledPrompts: ScheduledPrompt[];
}

function SynmaxIcon() {
  return (
    <svg viewBox="0 0 62.6441 60.6358" className="w-7 h-7" fill="none">
      <path clipRule="evenodd" d={svgPaths.pfbfa80} fill="white" fillRule="evenodd" />
    </svg>
  );
}

const PRODUCTS = [
  { name: "Hyperion", description: "E&P Geo Intelligence", icon: (
    <svg viewBox="0 0 62.6441 60.6358" className="w-[11px] h-[11px]" fill="none">
      <path clipRule="evenodd" d={svgPaths.pfbfa80} fill="currentColor" fillRule="evenodd" />
    </svg>
  ), color: "#0DC0D4" },
  { name: "Vulcan", description: "Construction Monitoring", icon: <Satellite size={11} strokeWidth={1.8} />, color: "#f59e0b" },
  { name: "Theia", description: "Satellite Analytics", icon: <Eye size={11} strokeWidth={1.8} />, color: "#8b5cf6" },
  { name: "Leviaton", description: "LNG Vessel Tracking", icon: <Navigation size={11} strokeWidth={1.8} />, color: "#00a4e8" },
];

function ProductsDropdown() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="px-4 pb-2">
      <button
        className="flex items-center gap-3 w-full py-2 text-left"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/50">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
        </svg>
        <span className="text-[14px] text-white/80 flex-1">Products</span>
        {isExpanded ? (
          <ChevronDown size={14} className="text-white/30" />
        ) : (
          <ChevronRight size={14} className="text-white/30" />
        )}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pl-2 space-y-0.5 pb-1">
              {PRODUCTS.map(product => (
                <div key={product.name} className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl">
                  <div
                    className="w-5 h-5 rounded flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${product.color}15` }}
                  >
                    <span style={{ color: product.color }}>{product.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-semibold text-white/70 truncate">{product.name}</p>
                    <p className="text-[10px] text-white/30 truncate">{product.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MobileDrawer({ isOpen, onClose, sessions, selectedSessionId, onSelectSession, onNewSession, scheduledPrompts }: MobileDrawerProps) {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<"ongoing" | "scheduled">("ongoing");
  const [searchText, setSearchText] = useState("");

  const filteredSessions = searchText
    ? sessions.filter(s => s.title.toLowerCase().includes(searchText.toLowerCase()))
    : sessions;

  return (
    <div
      className="fixed left-0 top-0 bottom-0 z-[5] w-[75%] max-w-[390px] flex flex-col bg-[#0f1a20] transition-opacity duration-300"
      style={{ pointerEvents: isOpen ? "auto" : "none", opacity: isOpen ? 1 : 0 }}
    >
            {/* Header — logo + new session + close */}
            <div className="flex items-center justify-between px-4 pt-12 pb-3">
              <button onClick={onClose} className="active:scale-95 transition-transform">
                <SynmaxIcon />
              </button>
              <div className="flex items-center gap-2">
                {/* New Session button */}
                <button
                  onClick={() => { onNewSession(); onClose(); }}
                  className="w-9 h-9 rounded-full bg-[#0DC0D4] flex items-center justify-center active:scale-95 transition-transform"
                >
                  <Pencil size={14} className="text-white" />
                </button>
              </div>
            </div>

            {/* Search bar */}
            <div className="px-4 pb-3">
              <div className="relative flex items-center">
                <Search size={15} className="absolute left-3 text-white/30" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search"
                  className="w-full py-2.5 pl-9 pr-4 text-[13px] rounded-xl bg-[#1a2830] text-white placeholder:text-white/30 border border-white/8 focus:outline-none focus:border-white/20"
                />
              </div>
            </div>

            {/* Data Library */}
            <div className="px-4 py-2">
              <button className="flex items-center gap-3 w-full py-2 text-left">
                <Database size={16} className="text-white/50" />
                <span className="text-[14px] text-white/80 flex-1">Data Library</span>
                <ChevronRight size={14} className="text-white/30" />
              </button>
            </div>

            {/* Projects */}
            <div className="px-4 pb-2">
              <button className="flex items-center gap-3 w-full py-2 text-left">
                <FolderKanban size={16} className="text-white/50" />
                <span className="text-[14px] text-white/80 flex-1">Projects</span>
              </button>
            </div>

            {/* Products */}
            <ProductsDropdown />

            {/* Divider */}
            <div className="mx-4 border-t border-white/8" />

            {/* Ongoing / Scheduled tabs */}
            <div className="flex items-center gap-6 px-4 pt-3 pb-1">
              <button
                onClick={() => setActiveTab("ongoing")}
                className={cn(
                  "text-[12px] font-semibold uppercase tracking-wider pb-2 transition-colors border-b-2",
                  activeTab === "ongoing"
                    ? "text-[#0DC0D4] border-[#0DC0D4]"
                    : "text-white/35 border-transparent"
                )}
              >
                Ongoing
              </button>
              <button
                onClick={() => setActiveTab("scheduled")}
                className={cn(
                  "text-[12px] font-semibold uppercase tracking-wider pb-2 transition-colors border-b-2",
                  activeTab === "scheduled"
                    ? "text-[#0DC0D4] border-[#0DC0D4]"
                    : "text-white/35 border-transparent"
                )}
              >
                Scheduled
              </button>
            </div>

            {/* Session list */}
            <div className="flex-1 overflow-y-auto px-2 pb-4">
              {activeTab === "ongoing" ? (
                <div className="space-y-0.5">
                  {filteredSessions.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => { onSelectSession(s.id); onClose(); }}
                      className={cn(
                        "w-full flex items-start gap-3 px-3 py-3 rounded-xl text-left transition-colors",
                        selectedSessionId === s.id
                          ? "bg-[#0DC0D4]/8"
                          : "active:bg-white/5"
                      )}
                    >
                      <Anchor size={14} className="mt-0.5 shrink-0 text-white/30" />
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "text-[14px] font-medium truncate",
                          selectedSessionId === s.id ? "text-white" : "text-white/80"
                        )}>
                          {s.title}
                        </p>
                        <p className="text-[12px] text-white/35 truncate mt-0.5">
                          {s.preview}
                        </p>
                        <div className="flex items-center gap-1 mt-1">
                          <Clock size={10} className="text-white/25" />
                          <span className="text-[10px] text-white/25">{s.date}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-0.5">
                  {scheduledPrompts.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <p className="text-[13px] text-white/30">No scheduled prompts</p>
                    </div>
                  ) : (
                    scheduledPrompts.map((sp) => (
                      <div key={sp.id} className="flex items-center gap-3 px-3 py-3 rounded-xl">
                        <Clock size={14} className="text-[#0DC0D4] shrink-0" />
                        <span className="text-[13px] text-white/70 truncate flex-1">{sp.prompt}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
    </div>
  );
}
