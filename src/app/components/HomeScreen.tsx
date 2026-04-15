import React, { useState, useRef } from "react";
import {
  Send,
  Calendar,
  Menu,
  User,
  ChevronDown,
  Activity,
  TrendingUp,
  Layers,
  Hammer,
  DollarSign,
  ShieldAlert,
  EyeOff,
  Ship,
  Scale,
  X,
  MessageSquare,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../../lib/utils";
import svgPaths from "../../imports/svg-0hkkvg107c";
import thumbsUpSvg from "../../imports/svg-84taokzcly";
import { PromptSchedulerModal, ScheduledPrompt } from "./PromptSchedulerModal";
import { promptCategories, PromptCategory } from "../data/mockData";
import { useTheme } from "./ThemeContext";

interface HomeScreenProps {
  onStartChat: (prompt: string) => void;
  userName?: string;
  onSchedulePrompt: (scheduled: ScheduledPrompt) => void;
  onOpenMenu?: () => void;
}

const iconMap: Record<string, React.ReactNode> = {
  TrendingUp: <TrendingUp size={16} />,
  Layers: <Layers size={16} />,
  Drill: <Hammer size={16} />,
  Activity: <Activity size={16} />,
  DollarSign: <DollarSign size={16} />,
  ShieldAlert: <ShieldAlert size={16} />,
  EyeOff: <EyeOff size={16} />,
  Ship: <Ship size={16} />,
  Scale: <Scale size={16} />,
};

function SynmaxLogoMark() {
  return (
    <div className="w-[104px] h-[104px] rounded-[20.8px] flex items-center justify-center pt-[15.6px] px-[15.6px]">
      <svg viewBox="0 0 62.6441 60.6358" className="w-[72.8px] h-[72.8px]" fill="none">
        <path clipRule="evenodd" d={svgPaths.pfbfa80} fill="white" fillRule="evenodd" />
      </svg>
    </div>
  );
}

export function HomeScreen({ onStartChat, userName = "John", onSchedulePrompt, onOpenMenu }: HomeScreenProps) {
  const [inputText, setInputText] = useState("");
  const [isInputFocused, setIsInputFocused] = useState(false);
  const inputContainerRef = useRef<HTMLDivElement>(null);
  const { isDark } = useTheme();

  // Domain page state
  const [activeDomain, setActiveDomain] = useState<"ep" | "maritime" | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  // Scheduler state
  const [isSchedulerOpen, setIsSchedulerOpen] = useState(false);
  const [scheduledPrompts, setScheduledPrompts] = useState<ScheduledPrompt[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onStartChat(inputText.trim());
    setInputText("");
  };

  const handleSchedulePrompt = (scheduled: ScheduledPrompt) => {
    setScheduledPrompts(prev => [...prev, scheduled]);
    onSchedulePrompt(scheduled);
    setInputText("");
  };

  const handleDeleteScheduled = (id: string) => {
    setScheduledPrompts(prev => prev.filter(s => s.id !== id));
  };

  const handlePromptClick = (prompt: string) => {
    onStartChat(prompt);
  };

  const topPrompts = [
    "Analyze well performance in Permian Basin",
    "Track vessel movements in Gulf of Mexico",
    "Detect AIS spoofing patterns in Strait of Hormuz"
  ];

  const domainCategories = activeDomain
    ? promptCategories.filter((c) => c.domain === activeDomain)
    : [];

  const domainLabel = activeDomain === "ep" ? "E&P Analysis" : "Maritime Intel";
  const domainColor = activeDomain === "ep" ? "#07c881" : "#00a4e8";

  return (
    <div className="flex-1 flex flex-col h-full relative overflow-hidden font-['Inter',sans-serif] bg-[#0e1a20]">
      {/* Scheduler Modal */}
      <PromptSchedulerModal
        isOpen={isSchedulerOpen}
        onClose={() => setIsSchedulerOpen(false)}
        scheduledPrompts={scheduledPrompts}
        onSchedule={handleSchedulePrompt}
        onDeleteScheduled={handleDeleteScheduled}
        initialPrompt={inputText}
      />

      {/* ═══════ LANDING VIEW ═══════ */}
      <AnimatePresence>
        {activeDomain === null && (
          <motion.div
            key="landing"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 flex flex-col bg-[#0e1a20]"
          >
            {/* Background glow image — positioned top center, 713x477 */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[713px] h-[477px] pointer-events-none overflow-hidden">
              <div className="w-full h-full rotate-180 -scale-y-100">
                <div className="w-full h-full" style={{
                  background: "radial-gradient(ellipse at 50% 30%, rgba(13,192,212,0.35) 0%, rgba(7,200,129,0.2) 25%, rgba(0,161,225,0.12) 45%, transparent 70%)",
                  filter: "blur(30px)",
                }} />
              </div>
            </div>

            {/* Additional subtle glow blobs */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <motion.div
                animate={{
                  x: ["-10%", "5%", "-8%", "3%", "-10%"],
                  y: ["-30%", "-20%", "-35%", "-22%", "-30%"],
                  scale: [1, 1.15, 0.95, 1.1, 1],
                }}
                transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px]"
              >
                <motion.div
                  animate={{
                    background: [
                      "radial-gradient(circle, rgba(154,221,187,0.7) 0%, rgba(98,197,242,0.4) 40%, transparent 80%)",
                      "radial-gradient(circle, rgba(98,197,242,0.7) 0%, rgba(7,200,129,0.4) 40%, transparent 80%)",
                      "radial-gradient(circle, rgba(46,224,170,0.6) 0%, rgba(100,160,240,0.4) 40%, transparent 80%)",
                      "radial-gradient(circle, rgba(154,221,187,0.7) 0%, rgba(98,197,242,0.4) 40%, transparent 80%)",
                    ],
                  }}
                  transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                  className="w-full h-full rounded-full blur-[80px]"
                />
              </motion.div>
              <motion.div
                animate={{
                  x: ["15%", "-5%", "12%", "-3%", "15%"],
                  y: ["-35%", "-25%", "-40%", "-28%", "-35%"],
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[400px]"
              >
                <motion.div
                  animate={{
                    background: [
                      "radial-gradient(circle, rgba(98,197,242,0.6) 0%, rgba(130,120,220,0.35) 40%, transparent 80%)",
                      "radial-gradient(circle, rgba(46,224,170,0.5) 0%, rgba(0,164,232,0.4) 40%, transparent 80%)",
                      "radial-gradient(circle, rgba(98,197,242,0.6) 0%, rgba(130,120,220,0.35) 40%, transparent 80%)",
                    ],
                  }}
                  transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
                  className="w-full h-full rounded-full blur-[100px]"
                />
              </motion.div>
            </div>

            {/* Top header — hamburger + profile */}
            <div className="relative z-20 flex items-center justify-between px-[18px] pt-[48px] pb-2">
              <button onClick={onOpenMenu} className="text-white/70 active:text-white transition-colors">
                <Menu size={28} />
              </button>
              <div className="w-[34px] h-[34px] rounded-full overflow-hidden bg-[#2a3a44] flex items-center justify-center">
                <User size={15} className="text-white/50" />
              </div>
            </div>

            {/* Center content — logo + title */}
            <div className="flex-1 flex flex-col items-center justify-center relative z-10 -mt-16">
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <SynmaxLogoMark />
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
                className="text-[24px] font-normal text-white text-center tracking-[-0.5px] mt-2"
              >
                What are you working on?
              </motion.p>

              {/* Domain pills — under title */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="flex items-center justify-center gap-[6px] mt-[16px]"
              >
                <button
                  onClick={() => { setActiveDomain("ep"); setExpandedCategory(null); }}
                  className="px-[14px] py-[10px] rounded-full text-[14px] font-medium text-white leading-[17px] tracking-[-0.25px] bg-[rgba(41,199,135,0.2)] active:bg-[rgba(41,199,135,0.35)] transition-colors"
                >
                  E&P Analysis
                </button>
                <button
                  onClick={() => { setActiveDomain("maritime"); setExpandedCategory(null); }}
                  className="px-[14px] py-[10px] rounded-full text-[14px] font-medium text-white leading-[17px] tracking-[-0.25px] bg-[rgba(28,163,228,0.3)] active:bg-[rgba(28,163,228,0.45)] transition-colors"
                >
                  Maritime Intel
                </button>
              </motion.div>
            </div>

            {/* Bottom section — input */}
            <div className="relative z-10 px-[18px] pb-2">
              {/* Input bar */}
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}
                ref={inputContainerRef}
              >
                <form onSubmit={handleSubmit} className="relative">
                  <div className={cn(
                    "relative transition-all duration-200",
                    isInputFocused ? "rounded-[20px] overflow-hidden bg-[rgba(26,40,48,0.9)] border border-[#0DC0D4]/40 shadow-[0px_2px_8px_0px_rgba(0,0,0,0.3)]" : ""
                  )}>
                    <div className="relative flex items-center h-[66px]">
                      <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Ask anything"
                        className={cn(
                          "w-full h-full pl-[24px] pr-[120px] focus:outline-none text-[16px] text-white placeholder:text-[rgba(255,255,255,0.4)] tracking-[-0.31px] font-normal",
                          isInputFocused
                            ? "bg-transparent"
                            : "rounded-full bg-[rgba(26,40,48,0.7)] border border-[rgba(255,255,255,0.08)] shadow-[0px_2px_8px_0px_rgba(0,0,0,0.3),inset_0px_1px_0px_0px_rgba(255,255,255,0.05)]"
                        )}
                        onFocus={() => setIsInputFocused(true)}
                        onBlur={(e) => {
                          const container = inputContainerRef.current;
                          if (container && container.contains(e.relatedTarget as Node)) return;
                          setTimeout(() => setIsInputFocused(false), 150);
                        }}
                      />
                      {/* Calendar button */}
                      <button
                        type="button"
                        onClick={() => setIsSchedulerOpen(true)}
                        disabled={!inputText.trim()}
                        className={cn(
                          "absolute right-[49px+18px] right-[67px] top-1/2 -translate-y-1/2 w-[40px] h-[40px] flex items-center justify-center rounded-full border border-[rgba(255,255,255,0.08)] transition-all",
                          inputText.trim() ? "text-white/50 active:text-white" : "text-white/20"
                        )}
                      >
                        <Calendar size={18} />
                      </button>
                      {/* Send button */}
                      <button
                        type="submit"
                        disabled={!inputText.trim()}
                        className="absolute right-[13px] top-1/2 -translate-y-1/2 w-[40px] h-[40px] rounded-full flex items-center justify-center text-white transition-opacity"
                        style={{
                          background: "linear-gradient(135deg, #2ee0aa 0%, #1ea9db 50%, #425a93 100%)",
                          opacity: !inputText.trim() ? 0.3 : 1,
                        }}
                      >
                        <Send size={18} />
                      </button>
                    </div>

                    {/* Top prompts dropdown — on focus */}
                    <AnimatePresence>
                      {isInputFocused && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-[24px] pt-1 pb-4">
                            <p className="text-[11px] text-white/30 mb-1 font-normal">Top Prompts</p>
                            {topPrompts.map((prompt, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onMouseDown={(e) => { e.preventDefault(); handlePromptClick(prompt); }}
                                className="w-full flex items-center gap-2 py-2 text-left text-[13px] text-white/60 active:text-white transition-colors"
                              >
                                <svg className="w-3 h-3 shrink-0 opacity-50" fill="none" viewBox="0 0 11.6584 11.9271">
                                  <path d={thumbsUpSvg.p31572a00} stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.09375" fill="none" />
                                </svg>
                                <span className="truncate">{prompt}</span>
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </form>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════ DOMAIN PROMPTS VIEW ═══════ */}
      <AnimatePresence>
        {activeDomain !== null && (
          <motion.div
            key={`domain-${activeDomain}`}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 flex flex-col bg-[#0e1a20] z-30"
          >
            {/* Header — domain title + close */}
            <div className="flex items-center justify-between px-[18px] pt-[78px] pb-3">
              <h2 className="text-[28px] font-medium tracking-[-0.3px]" style={{ color: domainColor }}>
                {domainLabel}
              </h2>
              <button
                onClick={() => { setActiveDomain(null); setExpandedCategory(null); }}
                className="p-1.5 -mr-1.5 text-white/50 active:text-white transition-colors"
              >
                <X size={22} />
              </button>
            </div>

            {/* Scrollable categories list */}
            <div className="flex-1 overflow-y-auto px-[18px] pb-4">
              {domainCategories.map((category, idx) => (
                <DomainCategoryCard
                  key={category.id}
                  category={category}
                  isExpanded={expandedCategory === category.id}
                  onToggle={() => setExpandedCategory(expandedCategory === category.id ? null : category.id)}
                  onPromptClick={handlePromptClick}
                  index={idx}
                />
              ))}
            </div>

            {/* Bottom input */}
            <div className="relative z-10 px-[18px] pb-2 pt-2">
              <form onSubmit={handleSubmit} className="relative">
                <div className="relative flex items-center h-[66px]">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Ask anything"
                    className="w-full h-full pl-[24px] pr-[120px] focus:outline-none text-[16px] text-white placeholder:text-[rgba(255,255,255,0.4)] tracking-[-0.31px] font-normal rounded-full bg-[rgba(26,40,48,0.7)] border border-[rgba(255,255,255,0.08)] shadow-[0px_2px_8px_0px_rgba(0,0,0,0.3),inset_0px_1px_0px_0px_rgba(255,255,255,0.05)]"
                  />
                  <button
                    type="button"
                    onClick={() => setIsSchedulerOpen(true)}
                    disabled={!inputText.trim()}
                    className={cn("absolute right-[67px] top-1/2 -translate-y-1/2 w-[40px] h-[40px] flex items-center justify-center rounded-full border border-[rgba(255,255,255,0.08)] transition-all", inputText.trim() ? "text-white/50" : "text-white/20")}
                  >
                    <Calendar size={18} />
                  </button>
                  <button
                    type="submit"
                    disabled={!inputText.trim()}
                    className="absolute right-[13px] top-1/2 -translate-y-1/2 w-[40px] h-[40px] rounded-full flex items-center justify-center text-white transition-opacity"
                    style={{ background: "linear-gradient(135deg, #2ee0aa 0%, #1ea9db 50%, #425a93 100%)", opacity: !inputText.trim() ? 0.3 : 1 }}
                  >
                    <Send size={18} />
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Domain Category Card ───────────────────────────── */
function DomainCategoryCard({ category, isExpanded, onToggle, onPromptClick, index }: {
  category: PromptCategory;
  isExpanded: boolean;
  onToggle: () => void;
  onPromptClick: (prompt: string) => void;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="border-b border-[rgba(255,255,255,0.06)]"
    >
      <button onClick={onToggle} className="w-full flex items-center gap-3 py-[14px] text-left">
        <span className="flex-1 text-[15px] font-medium text-white/85 tracking-[-0.2px]">{category.title}</span>
        <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={16} className="text-white/25" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="pb-3 space-y-1">
              {category.prompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => onPromptClick(prompt)}
                  className="w-full text-left text-[13px] text-white/45 py-[7px] active:text-white/75 transition-colors flex items-start gap-2.5 leading-[18px]"
                >
                  <MessageSquare size={13} className="shrink-0 mt-[2px] text-white/20" />
                  <span>{prompt}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
