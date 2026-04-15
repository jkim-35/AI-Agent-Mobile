import React, { useState, useEffect, useRef, useMemo } from "react";
import ReactDOM from "react-dom";
import { Send, Copy, Calendar, CalendarClock, Check, Trash2, Timer, Sparkles, ArrowRight, Droplets, Ship, ArrowDown, Star, TrendingUp, BarChart3, Map, ChevronDown, ChevronRight, ChevronLeft, MessageCircle, Pencil, Share2 } from "lucide-react";
import { cn } from "../../lib/utils";
import { ChatMessage, suggestedPromptsWithDomain, followUpPrompts, SuggestedPrompt, productionData } from "../data/mockData";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { PromptSchedulerModal, ScheduledPrompt } from "./PromptSchedulerModal";
import { useTheme } from "./ThemeContext";
import thumbsUpSvg from "../../imports/svg-84taokzcly";

/* ── Session ellipsis menu ─────────────────────────── */
function SessionMenu({ isDark, onRename, onShare, onDelete, sessionTitle }: {
  isDark: boolean;
  onRename?: (title: string) => void;
  onShare?: () => void;
  onDelete?: () => void;
  sessionTitle: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(sessionTitle);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen]);

  const handleRename = () => {
    if (renameValue.trim() && onRename) {
      onRename(renameValue.trim());
    }
    setIsRenaming(false);
    setIsOpen(false);
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn("p-2 -mr-1 transition-colors", isDark ? "text-white/50 active:text-white" : "text-[#00171F]/50")}
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "absolute right-0 top-full mt-1 w-[180px] rounded-xl border shadow-xl z-50 overflow-hidden",
              isDark ? "bg-[#1a2830] border-white/10" : "bg-white border-[#d1d9de]"
            )}
          >
            {isRenaming ? (
              <div className="p-3">
                <p className={cn("text-[11px] font-semibold uppercase tracking-wider mb-2", isDark ? "text-white/40" : "text-[#00171F]/40")}>Rename Session</p>
                <input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleRename(); if (e.key === "Escape") { setIsRenaming(false); setIsOpen(false); } }}
                  className={cn(
                    "w-full px-3 py-2 text-[13px] rounded-lg border focus:outline-none focus:border-[#0DC0D4]",
                    isDark ? "bg-[#0f1a20] border-white/10 text-white" : "bg-[#f5f8fa] border-[#d1d9de] text-[#00171F]"
                  )}
                />
                <div className="flex justify-end gap-2 mt-2">
                  <button onClick={() => { setIsRenaming(false); setIsOpen(false); }} className={cn("text-[12px] px-3 py-1.5 rounded-lg", isDark ? "text-white/50 active:bg-white/5" : "text-[#00171F]/50")}>Cancel</button>
                  <button onClick={handleRename} className="text-[12px] px-3 py-1.5 rounded-lg bg-[#0DC0D4] text-white font-medium">Save</button>
                </div>
              </div>
            ) : (
              <>
                <button
                  onClick={() => { setRenameValue(sessionTitle); setIsRenaming(true); }}
                  className={cn("w-full flex items-center gap-3 px-4 py-3 text-[13px] transition-colors", isDark ? "text-white/70 active:bg-white/5" : "text-[#00171F]/70 active:bg-[#f5f8fa]")}
                >
                  <Pencil size={14} className="opacity-50" />
                  Rename
                </button>
                <button
                  onClick={() => { onShare?.(); setIsOpen(false); }}
                  className={cn("w-full flex items-center gap-3 px-4 py-3 text-[13px] transition-colors", isDark ? "text-white/70 active:bg-white/5" : "text-[#00171F]/70 active:bg-[#f5f8fa]")}
                >
                  <Share2 size={14} className="opacity-50" />
                  Share
                </button>
                <div className={cn("mx-3 border-t", isDark ? "border-white/8" : "border-[#edf3f5]")} />
                <button
                  onClick={() => { onDelete?.(); setIsOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-[13px] text-red-400 active:bg-red-500/5 transition-colors"
                >
                  <Trash2 size={14} className="opacity-70" />
                  Delete
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface ChatAreaProps {
  onSendMessage: (text: string) => void;
  isSidebarOpen: boolean;
  isDashboardOpen: boolean;
  isChatCollapsed: boolean;
  toggleSidebar: () => void;
  toggleDashboard: () => void;
  toggleChatCollapse: () => void;
  initialPrompt?: string;
  onSchedulePrompt: (scheduled: ScheduledPrompt) => void;
  isDashboardReady?: boolean;
  onNewSession?: () => void;
  onRenameSession?: (title: string) => void;
  onShareSession?: () => void;
  onDeleteSession?: () => void;
  externalMessages?: { userText: string; assistantText: string }[];
}

export function ChatArea({ onSendMessage, isSidebarOpen, isDashboardOpen, isChatCollapsed, toggleSidebar, toggleDashboard, toggleChatCollapse, initialPrompt, onSchedulePrompt, isDashboardReady, onNewSession, onRenameSession, onShareSession, onDeleteSession, externalMessages }: ChatAreaProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSchedulerOpen, setIsSchedulerOpen] = useState(false);
  const [scheduledPrompts, setScheduledPrompts] = useState<ScheduledPrompt[]>([]);
  const [scheduleConfirmation, setScheduleConfirmation] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const hasProcessedInitialPrompt = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const sessionId = useRef(String(Math.floor(10000000 + Math.random() * 90000000))).current;
  const [copyTooltip, setCopyTooltip] = useState<string | null>(null);
  const [copyToast, setCopyToast] = useState(false);
  const copyBtnRef = useRef<HTMLButtonElement>(null);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number } | null>(null);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [showScheduler, setShowScheduler] = useState(false);
  const [pinnedPrompts, setPinnedPrompts] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('pinnedPrompts');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [selectedDomain, setSelectedDomain] = useState<'all' | 'ep' | 'maritime'>('all');
  const [followUpsExpanded, setFollowUpsExpanded] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const inputContainerRef = useRef<HTMLDivElement>(null);

  const topPrompts = [
    "Analyze well performance in Permian Basin",
    "Track vessel movements in Gulf of Mexico",
    "Detect AIS spoofing patterns in Strait of Hormuz"
  ];

  // Save pinned prompts to localStorage
  useEffect(() => {
    localStorage.setItem('pinnedPrompts', JSON.stringify([...pinnedPrompts]));
  }, [pinnedPrompts]);

  const togglePin = (promptText: string) => {
    setPinnedPrompts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(promptText)) {
        newSet.delete(promptText);
      } else {
        if (newSet.size >= 5) {
          // Max 5 pinned prompts
          return prev;
        }
        newSet.add(promptText);
      }
      return newSet;
    });
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  const chatTitle = React.useMemo(() => {
    const firstUserMsg = messages.find(m => m.role === 'user');
    if (!firstUserMsg) return 'New Session';

    const text = firstUserMsg.content.trim();

    // Remove filler words and summarize into a short title
    const fillers = /^(show|give|get|find|tell|can you|could you|please|me|my|the|a|an|about|for|all|of|in|on|with|and|or|to|from|what|how|is|are|do|does|i want|i need|i'd like|let's|let me see)\b/gi;
    let summary = text
      .replace(/[?.!,]+$/g, '') // strip trailing punctuation
      .replace(/\s+/g, ' ');

    // Strip leading filler words iteratively
    let prev = '';
    while (prev !== summary) {
      prev = summary;
      summary = summary.replace(fillers, '').trim();
    }

    // Capitalize first letter and limit length
    if (summary.length === 0) summary = text;
    summary = summary.charAt(0).toUpperCase() + summary.slice(1);

    // Truncate to ~6 words for a clean title
    const words = summary.split(/\s+/);
    if (words.length > 6) {
      return words.slice(0, 6).join(' ') + '…';
    }
    return summary;
  }, [messages]);

  useEffect(() => {
    if (initialPrompt && !hasProcessedInitialPrompt.current) {
      hasProcessedInitialPrompt.current = true;
      const userMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: initialPrompt,
        timestamp: new Date().toISOString(),
      };
      setMessages([userMsg]);
      onSendMessage(initialPrompt);
      setIsGenerating(true);

      setTimeout(() => {
        const assistantMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `I'll analyze that for you. Running "${initialPrompt}" across your available datasets. The results will appear in the dashboard shortly.`,
          timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, assistantMsg]);
        setIsGenerating(false);
      }, 1200);
    }
  }, [initialPrompt, onSendMessage]);

  // Inject external messages from data modifications
  const lastExternalCountRef = useRef(0);
  useEffect(() => {
    if (!externalMessages || externalMessages.length === 0) return;
    if (externalMessages.length <= lastExternalCountRef.current) return;
    const newMsgs = externalMessages.slice(lastExternalCountRef.current);
    lastExternalCountRef.current = externalMessages.length;
    const injected: ChatMessage[] = [];
    for (const m of newMsgs) {
      injected.push({ id: `ext-u-${Date.now()}-${Math.random()}`, role: 'user', content: m.userText, timestamp: new Date().toISOString() });
      injected.push({ id: `ext-a-${Date.now()}-${Math.random()}`, role: 'assistant', content: m.assistantText, timestamp: new Date().toISOString() });
    }
    setMessages(prev => [...prev, ...injected]);
  }, [externalMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setFollowUpsExpanded(false);
  }, [messages]);

  // Scroll-to-bottom visibility logic
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      setShowScrollToBottom(distanceFromBottom > 120);
    };
    container.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => container.removeEventListener('scroll', handleScroll);
  }, [messages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Clear confirmation toast
  useEffect(() => {
    if (scheduleConfirmation) {
      const t = setTimeout(() => setScheduleConfirmation(null), 3000);
      return () => clearTimeout(t);
    }
  }, [scheduleConfirmation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, newMsg]);
    onSendMessage(inputText);
    setInputText("");
    setIsGenerating(true);

    // Simulate assistant response
    setTimeout(() => {
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `I'll look into "${inputText}" for you. Processing your request across the available datasets now.`,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, assistantMsg]);
      setIsGenerating(false);
    }, 1500);
  };

  const handleSchedulePrompt = (scheduled: ScheduledPrompt) => {
    setScheduledPrompts(prev => [...prev, scheduled]);
    setScheduleConfirmation(
      `Scheduled "${scheduled.prompt.length > 35 ? scheduled.prompt.slice(0, 35) + '...' : scheduled.prompt}"`
    );
    onSchedulePrompt(scheduled);
    setInputText(""); // Clear input after scheduling
  };

  const handleDeleteScheduled = (id: string) => {
    setScheduledPrompts(prev => prev.filter(s => s.id !== id));
  };

  const handlePromptClick = (prompt: string) => {
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, newMsg]);
    onSendMessage(prompt);
    setIsGenerating(true);

    setTimeout(() => {
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `I'll look into "${prompt}" for you. Processing your request across the available datasets now.`,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, assistantMsg]);
      setIsGenerating(false);
    }, 1500);
  };

  const formatTime = (ts: string) =>
    new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Detect conversation domain from messages to show relevant follow-ups
  const detectedDomain = React.useMemo(() => {
    const allText = messages.map(m => m.content).join(' ').toLowerCase();
    const maritimeKeywords = ['vessel', 'ship', 'ais', 'spoof', 'dark', 'fleet', 'port', 'tanker', 'maritime', 'imo', 'transponder', 'sanction'];
    const epKeywords = ['well', 'production', 'reservoir', 'decline', 'drill', 'barrel', 'pressure', 'completion', 'permian', 'oil', 'gas'];
    const maritimeScore = maritimeKeywords.filter(k => allText.includes(k)).length;
    const epScore = epKeywords.filter(k => allText.includes(k)).length;
    if (maritimeScore > epScore) return 'maritime';
    if (epScore > maritimeScore) return 'ep';
    return 'general';
  }, [messages]);

  // Get contextual follow-up suggestions
  const currentSuggestions = React.useMemo((): SuggestedPrompt[] => {
    if (messages.length === 0) return suggestedPromptsWithDomain;
    // After conversation starts, show domain-relevant follow-ups
    const domainPrompts = followUpPrompts[detectedDomain] || followUpPrompts.general;
    return domainPrompts;
  }, [messages.length, detectedDomain]);

  // Group prompts by category
  const promptsByCategory = React.useMemo(() => {
    const grouped: Record<string, SuggestedPrompt[]> = {};
    currentSuggestions.forEach(p => {
      const cat = p.category || 'Other';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(p);
    });
    return grouped;
  }, [currentSuggestions]);

  // Separate pinned and unpinned prompts
  const { pinnedSuggestions, unpinnedByCategory } = React.useMemo(() => {
    const pinned: SuggestedPrompt[] = [];
    const unpinned: Record<string, SuggestedPrompt[]> = {};
    
    currentSuggestions.forEach(p => {
      if (pinnedPrompts.has(p.text)) {
        pinned.push(p);
      } else {
        const cat = p.category || 'Other';
        if (!unpinned[cat]) unpinned[cat] = [];
        unpinned[cat].push(p);
      }
    });
    
    return { pinnedSuggestions: pinned, unpinnedByCategory: unpinned };
  }, [currentSuggestions, pinnedPrompts]);

  const PreviewBadge = ({ type }: { type?: 'Chart' | 'Table' | 'Map' }) => {
    if (!type) return null;
    const config = {
      Chart: { icon: TrendingUp, color: '#07c881' },
      Table: { icon: BarChart3, color: '#00a4e8' },
      Map: { icon: Map, color: '#00A1E1' },
    };
    const Icon = config[type].icon;
    return (
      <div className="flex items-center gap-1 px-2 py-0.5 rounded-md" style={{ backgroundColor: `${config[type].color}10` }}>
        <Icon size={10} style={{ color: config[type].color }} />
        <span className="text-[9px] font-medium" style={{ color: config[type].color }}>{type}</span>
      </div>
    );
  };

  const EnhancedPromptChip = ({ prompt, index, showPin = false }: { prompt: SuggestedPrompt; index: number; showPin?: boolean }) => {
    const isEp = prompt.domain === 'ep';
    const accentColor = isEp ? '#07c881' : '#00a4e8';
    const isPinned = pinnedPrompts.has(prompt.text);
    const canPin = pinnedPrompts.size < 5 || isPinned;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: index * 0.04 }}
        className="group relative"
      >
        <button
          onClick={() => handlePromptClick(prompt.text)}
          className="w-full flex items-center gap-2.5 text-left p-3 pr-10 rounded-xl bg-white/90 border border-black/[0.06] text-[#00171F]/70 hover:bg-white hover:text-[#00171F] hover:border-[#00A1E1]/20 transition-all hover:shadow-[0_2px_12px_rgba(0,161,225,0.08)] cursor-pointer hover:-translate-y-[1px]"
        >
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${accentColor}12` }}
          >
            {isEp ? (
              <Droplets size={13} style={{ color: accentColor }} />
            ) : (
              <Ship size={13} style={{ color: accentColor }} />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[12.5px] leading-[17px] tracking-[-0.1px] block">{prompt.text}</span>
            {prompt.previewBadge && (
              <div className="mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <PreviewBadge type={prompt.previewBadge} />
              </div>
            )}
          </div>
          <ArrowRight
            size={13}
            className="shrink-0 text-[#00171F]/0 group-hover:text-[#00A1E1] transition-all group-hover:translate-x-0.5"
          />
        </button>
        {showPin && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (canPin) togglePin(prompt.text);
            }}
            disabled={!canPin}
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-all",
              isPinned 
                ? "text-[#00A1E1] hover:bg-[#00A1E1]/10" 
                : canPin 
                  ? "text-[#00171F]/20 hover:text-[#00171F]/50 hover:bg-black/5" 
                  : "text-[#00171F]/10 cursor-not-allowed"
            )}
            title={isPinned ? "Unpin" : canPin ? "Pin this prompt" : "Max 5 pinned prompts"}
          >
            <Star size={14} className={isPinned ? "fill-current" : ""} />
          </button>
        )}
      </motion.div>
    );
  };

  const PromptChip = ({ prompt, index }: { prompt: SuggestedPrompt; index: number }) => {
    const isEp = prompt.domain === 'ep';
    const accentColor = isEp ? '#07c881' : '#00a4e8';
    return (
      <motion.button
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: index * 0.06 }}
        onClick={() => handlePromptClick(prompt.text)}
        className="group flex items-start gap-2.5 text-left p-3 rounded-xl bg-white/80 border border-black/[0.06] text-[#00171F]/70 hover:bg-white hover:text-[#00171F] hover:border-[#00A1E1]/20 transition-all hover:shadow-[0_2px_12px_rgba(0,161,225,0.08)] cursor-pointer hover:-translate-y-[1px]"
      >
        <div
          className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-[1px]"
          style={{ backgroundColor: `${accentColor}12` }}
        >
          {isEp ? (
            <Droplets size={13} style={{ color: accentColor }} />
          ) : (
            <Ship size={13} style={{ color: accentColor }} />
          )}
        </div>
        <span className="text-[12.5px] leading-[18px] tracking-[-0.1px] flex-1">{prompt.text}</span>
        <ArrowRight
          size={13}
          className="shrink-0 mt-[3px] text-[#00171F]/0 group-hover:text-[#00A1E1] transition-all group-hover:translate-x-0.5"
        />
      </motion.button>
    );
  };

  const { isDark } = useTheme();

  return (
    <div className={cn(
      "flex-1 flex flex-col h-full relative overflow-hidden font-['Inter',sans-serif] transition-colors duration-300",
      isDark ? "bg-[#0f1a20]" : "bg-[#edf3f5]"
    )}>{
      isChatCollapsed ? (
        // Collapsed view - minimal vertical bar
        <div className={cn(
          "w-12 h-full border-r flex flex-col items-center justify-center",
          isDark ? "bg-[#131f26] border-white/10" : "bg-white border-[#d1d9de]"
        )}>
          <button
            onClick={toggleChatCollapse}
            className={cn(
              "p-2.5 rounded-lg transition-colors group",
              isDark ? "text-white/50 hover:text-white hover:bg-white/10" : "text-[#00171F]/50 hover:text-[#00171F] hover:bg-[#EDF3F5]"
            )}
            title="Show chat"
          >
            <ChevronRight size={20} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
          <div className={cn(
            "mt-4 -rotate-90 whitespace-nowrap text-[11px] font-semibold tracking-[0.5px] uppercase",
            isDark ? "text-white/40" : "text-[#00171F]/40"
          )}>
            Chat
          </div>
        </div>
      ) : (
        <>

      {/* Schedule confirmation toast */}
      <AnimatePresence>
        {scheduleConfirmation && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className="absolute top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-[#2c294f] text-white text-[13px] font-medium px-4 py-2.5 rounded-full shadow-lg"
          >
            <Check size={14} className="text-[#07c881]" />
            {scheduleConfirmation}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scheduler Modal */}
      <PromptSchedulerModal
        isOpen={showScheduler}
        onClose={() => setShowScheduler(false)}
        scheduledPrompts={scheduledPrompts}
        onSchedule={handleSchedulePrompt}
        onDeleteScheduled={handleDeleteScheduled}
        initialPrompt={inputText}
      />

      {/* Header — mobile: hamburger | centered title | edit + menu */}
      <div className={cn(
        "h-12 mt-[44px] flex items-center justify-between px-3 shrink-0 z-10 transition-colors duration-300",
        isDark ? "bg-[#0f1a20]" : "bg-white border-b border-[#d1d9de]"
      )}>
        {/* Left: hamburger */}
        <button
          onClick={toggleSidebar}
          className="p-2 -ml-1 text-white/60 active:text-white transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>

        {/* Center: title */}
        <h2 className={cn(
          "font-medium text-[14px] tracking-[-0.3px] truncate max-w-[55%] text-center",
          isDark ? "text-white/90" : "text-[#00171F]"
        )}>
          {chatTitle}
        </h2>

        {/* Right: new session (pencil) + more (ellipsis) */}
        <div className="flex items-center gap-0.5 relative">
          {/* Pencil — new session */}
          <button
            onClick={onNewSession}
            className={cn("p-2 transition-colors", isDark ? "text-white/50 active:text-white" : "text-[#00171F]/50")}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
          </button>
          {/* Ellipsis — session menu */}
          <SessionMenu
            isDark={isDark}
            onRename={onRenameSession}
            onShare={onShareSession}
            onDelete={onDeleteSession}
            sessionTitle={chatTitle}
          />
        </div>

      </div>

      {/* Copy toast */}
      {ReactDOM.createPortal(
        <AnimatePresence>
          {copyToast && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-2.5 bg-white/95 backdrop-blur-md text-[#00171F] text-[13px] font-medium pl-3 pr-4 py-2.5 rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-black/8"
            >
              <div className="w-6 h-6 rounded-full bg-[#07c881]/15 flex items-center justify-center shrink-0">
                <Check size={13} className="text-[#07c881]" />
              </div>
              Session ID <span className="font-semibold">{sessionId}</span> copied to clipboard
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* Messages Area */}
      <div
        ref={messagesContainerRef}
        className={cn(
          "flex-1 overflow-y-auto p-6 relative",
          isDashboardOpen ? "border-r border-black/10" : ""
        )}
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto py-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#07c881] to-[#00a4e8] flex items-center justify-center mb-5">
              <Sparkles size={20} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-[#00E96C] to-[#00A1E1]">
              Where shall we drill today?
            </h1>
            <p className="text-[#00171F]/50 text-sm mb-6">
              Ask me about well performance, reservoir simulation, vessel tracking, or spoofing alerts.
            </p>

            {/* Domain Tabs */}
            <div className="flex items-center gap-2 mb-6 p-1 rounded-xl bg-white/60 border border-black/[0.06]">
              <button
                onClick={() => setSelectedDomain('all')}
                className={cn(
                  "px-4 py-2 rounded-lg text-[13px] font-medium transition-all",
                  selectedDomain === 'all'
                    ? "bg-[#019EBE] text-white shadow-sm"
                    : "text-[#00171F]/60 hover:text-[#00171F] hover:bg-white/60"
                )}
              >
                All
              </button>
              <button
                onClick={() => setSelectedDomain('ep')}
                className={cn(
                  "px-4 py-2 rounded-lg text-[13px] font-medium transition-all flex items-center gap-2",
                  selectedDomain === 'ep'
                    ? "bg-[#019EBE] text-white shadow-sm"
                    : "text-[#00171F]/60 hover:text-[#00171F] hover:bg-white/60"
                )}
              >
                <Droplets size={14} />
                E&P
              </button>
              <button
                onClick={() => setSelectedDomain('maritime')}
                className={cn(
                  "px-4 py-2 rounded-lg text-[13px] font-medium transition-all flex items-center gap-2",
                  selectedDomain === 'maritime'
                    ? "bg-[#019EBE] text-white shadow-sm"
                    : "text-[#00171F]/60 hover:text-[#00171F] hover:bg-white/60"
                )}
              >
                <Ship size={14} />
                Maritime
              </button>
            </div>

            {/* Category Accordions - filtered by domain */}
            <div className="w-full space-y-2">
              {Object.entries(promptsByCategory)
                .filter(([_, prompts]) => {
                  // Filter categories based on selected domain
                  if (selectedDomain === 'all') return true;
                  return prompts.some(p => p.domain === selectedDomain);
                })
                .map(([category, prompts], catIdx) => {
                const isExpanded = expandedCategories.has(category);
                // Filter prompts within category by domain (include all prompts, not just non-featured)
                const categoryPrompts = prompts
                  .filter(p => selectedDomain === 'all' || p.domain === selectedDomain);
                if (categoryPrompts.length === 0) return null;
                
                return (
                  <motion.div
                    key={category}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: 0.3 + catIdx * 0.06 }}
                    className="border border-black/[0.06] rounded-xl bg-white/60 overflow-hidden"
                  >
                    <button
                      onClick={() => toggleCategory(category)}
                      className="w-full flex items-center justify-between p-3.5 text-left hover:bg-white/80 transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-2 h-2 rounded-full bg-gradient-to-r from-[#07c881] to-[#00a4e8]" />
                        <span className="text-[12.5px] font-semibold text-[#00171F]/80 tracking-[-0.1px]">
                          {category}
                        </span>
                        <span className="text-[11px] text-[#00171F]/40 font-medium">
                          {categoryPrompts.length}
                        </span>
                      </div>
                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown size={16} className="text-[#00171F]/40 group-hover:text-[#00171F]/60 transition-colors" />
                      </motion.div>
                    </button>
                    
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                          className="border-t border-black/[0.06] overflow-hidden"
                        >
                          <div className="p-2.5 space-y-1.5 bg-white/40">
                            {categoryPrompts.map((prompt, idx) => {
                              const isEp = prompt.domain === 'ep';
                              const accentColor = isEp ? '#07c881' : '#00a4e8';
                              return (
                                <motion.button
                                  key={prompt.text}
                                  initial={{ opacity: 0, x: -8 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ duration: 0.2, delay: idx * 0.05 }}
                                  onClick={() => handlePromptClick(prompt.text)}
                                  className="group w-full flex items-center gap-2.5 text-left p-2.5 rounded-lg bg-white/70 hover:bg-white border border-transparent hover:border-[#00A1E1]/15 transition-all hover:shadow-sm cursor-pointer"
                                >
                                  <div
                                    className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                                    style={{ backgroundColor: `${accentColor}12` }}
                                  >
                                    {isEp ? (
                                      <Droplets size={11} style={{ color: accentColor }} />
                                    ) : (
                                      <Ship size={11} style={{ color: accentColor }} />
                                    )}
                                  </div>
                                  <span className="text-[12px] leading-[16px] tracking-[-0.1px] flex-1 text-[#00171F]/70 group-hover:text-[#00171F]">
                                    {prompt.text}
                                  </span>
                                  {prompt.previewBadge && (
                                    <div className="opacity-60 group-hover:opacity-100 transition-opacity">
                                      <PreviewBadge type={prompt.previewBadge} />
                                    </div>
                                  )}
                                  <ChevronRight
                                    size={12}
                                    className="shrink-0 text-[#00171F]/0 group-hover:text-[#00A1E1] transition-all group-hover:translate-x-0.5"
                                  />
                                </motion.button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="max-w-xl mx-auto space-y-5">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={cn(
                  "flex w-full",
                  msg.role === 'user' ? "justify-end" : "justify-start"
                )}
              >
                {msg.role === 'user' ? (
                  <div className={cn(
                    "rounded-bl-[16px] rounded-br-[16px] rounded-tl-[16px] rounded-tr-[6px] px-4 py-3 max-w-[85%]",
                    isDark ? "bg-[#0e4a4f] text-white" : "bg-[#D2E3EA] text-[#00171F]"
                  )}>
                    <p className="text-[14px] leading-[22.75px] tracking-[-0.15px]">
                      {msg.content}
                    </p>
                    <p className={cn("text-[10px] mt-1.5 text-right tracking-[0.12px]", isDark ? "text-white/30" : "text-[#00171F]/40")}>
                      {formatTime(msg.timestamp)}
                    </p>
                  </div>
                ) : (
                  <div className="max-w-[90%]">
                    <p className={cn("text-[14px] leading-[22.75px] tracking-[-0.15px] font-medium mb-1", isDark ? "text-white/50" : "text-[#00171F]/50")}>
                      Generated
                    </p>
                    <p className={cn("text-[14px] leading-[22.75px] tracking-[-0.15px] font-normal", isDark ? "text-[#e0e8ec]" : "text-[#00171F]")}>
                      {msg.content}
                    </p>
                    <p className={cn("text-[10px] mt-1 tracking-[0.12px]", isDark ? "text-white/40" : "text-[#00171F]/50")}>
                      {formatTime(msg.timestamp)}
                    </p>
                  </div>
                )}
              </motion.div>
            ))}

            {/* Generating indicator */}
            <AnimatePresence>
              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.3 }}
                  className="flex w-full justify-start"
                >
                  <div className="max-w-[90%]">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="relative overflow-hidden">
                        <span className="text-[14px] font-medium tracking-[-0.15px] bg-gradient-to-r from-[#07c881] via-[#00a4e8] to-[#07c881] bg-clip-text text-transparent bg-[length:200%_100%] animate-[shimmer_2s_linear_infinite]">
                          Generating
                        </span>
                      </div>
                      <div className="flex items-center gap-[3px]">
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            className="w-[5px] h-[5px] rounded-full bg-gradient-to-r from-[#07c881] to-[#00a4e8]"
                            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8] }}
                            transition={{
                              duration: 1.2,
                              repeat: Infinity,
                              delay: i * 0.2,
                              ease: "easeInOut",
                            }}
                          />
                        ))}
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Data Visualization card with chart thumbnail */}
            {!isGenerating && messages.length > 0 && messages[messages.length - 1]?.role === 'assistant' && isDashboardReady && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="pt-2 pb-1"
              >
                <button
                  onClick={toggleDashboard}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-left transition-colors border",
                    isDark
                      ? "bg-[#1a2830] border-white/8 active:bg-[#1e3040]"
                      : "bg-white border-[#d1d9de] active:bg-[#f5f8fa]"
                  )}
                >
                  <div className="w-12 h-10 rounded-xl overflow-hidden shrink-0 bg-[#0f1a20]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={productionData.slice(0, 8)} margin={{ top: 2, right: 2, left: 2, bottom: 0 }}>
                        <defs>
                          <linearGradient id="mobileThumbGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#07c881" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="#07c881" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <Area type="monotone" dataKey="oil" stroke="#07c881" strokeWidth={1.5} fill="url(#mobileThumbGrad)" dot={false} />
                        <Area type="monotone" dataKey="gas" stroke="#00a4e8" strokeWidth={1} fill="none" dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <p className={cn("text-[14px] font-medium", isDark ? "text-white/90" : "text-[#00171F]")}>Data Visualization</p>
                    <p className={cn("text-[11px]", isDark ? "text-white/35" : "text-[#00171F]/40")}>Dashboard</p>
                  </div>
                </button>
              </motion.div>
            )}

            {/* Follow-up suggestions after last assistant message */}
            {!isGenerating && messages.length > 0 && messages[messages.length - 1]?.role === 'assistant' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="pt-1"
              >
                <div className="flex flex-col gap-2 pt-1">
                  {currentSuggestions.slice(0, 3).map((prompt, idx) => {
                    return (
                      <motion.button
                        key={prompt.text}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: 0.3 + idx * 0.07 }}
                        onClick={() => handlePromptClick(prompt.text)}
                        className={cn(
                          "flex items-center gap-2.5 text-left text-[13px] leading-[18px] px-4 py-2.5 rounded-full border transition-all active:scale-[0.98]",
                          isDark
                            ? "bg-[#1a2830]/60 border-white/8 text-white/60 active:bg-[#1e3040]"
                            : "bg-white/80 border-black/[0.06] text-[#00171F]/65 active:bg-[#f5f8fa]"
                        )}
                      >
                        <div className={cn(
                          "w-5 h-5 rounded-full flex items-center justify-center shrink-0",
                          isDark ? "bg-white/8" : "bg-[#00171F]/5"
                        )}>
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-40"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                        </div>
                        <span className="flex-1">{prompt.text}</span>
                      </motion.button>
                    );
                  })}
                </div>
                {currentSuggestions.length > 3 && (
                  <>
                    <AnimatePresence initial={false}>
                      {followUpsExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-wrap gap-2 pt-2">
                            {currentSuggestions.slice(3).map((prompt, idx) => {
                              const isEp = prompt.domain === 'ep';
                              const accentColor = isEp ? '#07c881' : '#00a4e8';
                              return (
                                <motion.button
                                  key={prompt.text}
                                  initial={{ opacity: 0, y: 6, scale: 0.95 }}
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  exit={{ opacity: 0, y: -4, scale: 0.95 }}
                                  transition={{ duration: 0.2, delay: idx * 0.05 }}
                                  onClick={() => handlePromptClick(prompt.text)}
                                  className="group inline-flex items-center gap-1.5 text-left text-[12px] leading-[16px] px-3 py-2 rounded-full bg-white/80 border border-black/[0.06] text-[#00171F]/65 hover:bg-white hover:text-[#00171F] hover:border-black/[0.12] transition-all hover:shadow-[0_2px_8px_rgba(0,0,0,0.05)] cursor-pointer"
                                >
                                  <div
                                    className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                                    style={{ backgroundColor: `${accentColor}15` }}
                                  >
                                    {isEp ? (
                                      <Droplets size={9} style={{ color: accentColor }} />
                                    ) : (
                                      <Ship size={9} style={{ color: accentColor }} />
                                    )}
                                  </div>
                                  {prompt.text}
                                  <ArrowRight
                                    size={10}
                                    className="shrink-0 text-[#00171F]/0 group-hover:text-[#00171F]/30 transition-all group-hover:translate-x-0.5"
                                  />
                                </motion.button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <motion.button
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2, delay: 0.5 }}
                      onClick={() => setFollowUpsExpanded(!followUpsExpanded)}
                      className="group inline-flex items-center gap-1.5 mt-2.5 text-[11.5px] font-medium text-[#00171F]/45 hover:text-[#00A1E1] transition-colors cursor-pointer"
                    >
                      <motion.span
                        key={followUpsExpanded ? 'less' : 'more'}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        {followUpsExpanded ? 'View less' : `View ${currentSuggestions.length - 3} more`}
                      </motion.span>
                      <motion.div
                        animate={{ rotate: followUpsExpanded ? 180 : 0 }}
                        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                      >
                        <ChevronDown size={13} />
                      </motion.div>
                    </motion.button>
                  </>
                )}
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="px-3 pt-3 pb-[env(safe-area-inset-bottom,12px)] pb-4 shrink-0">
        <form onSubmit={handleSubmit} className="max-w-xl mx-auto relative">
          <div className="relative">
            <div className="relative flex items-center">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask anything"
                className={cn(
                  "w-full py-3.5 pl-4 pr-[100px] focus:outline-none transition-all text-[14px] rounded-[90px] border shadow-[0px_8px_8px_0px_rgba(97,151,197,0.12)]",
                  isDark
                    ? "bg-[#1a2830] text-[#e0e8ec] border-white/10 placeholder:text-white/25"
                    : "bg-white/80 text-[#00171F] border-[#d1d9de] placeholder:text-[#00171F]/30"
                )}
              />

              {/* Calendar button — opens scheduler modal */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowScheduler(true);
                }}
                disabled={!inputText.trim()}
                className={cn(
                  "absolute right-[62px] top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full transition-all",
                  inputText.trim()
                    ? isDark
                      ? "bg-[#1a2830] border border-white/15 text-[#c0d0d8] shadow-[0px_1px_2px_rgba(0,0,0,0.2)] hover:border-white/30 hover:text-white hover:shadow-[0px_2px_4px_rgba(0,0,0,0.3)] cursor-pointer"
                      : "bg-white border border-[#d0cfd8] text-[#2C294F] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] hover:border-[#b0afba] hover:shadow-[0px_2px_4px_rgba(0,0,0,0.08)] cursor-pointer"
                    : isDark
                      ? "bg-transparent border border-white/8 text-white/15 cursor-not-allowed"
                      : "bg-transparent border border-[#d0cfd8]/40 text-[#2C294F]/20 cursor-not-allowed"
                )}
                title="Schedule a prompt"
              >
                <Calendar size={16} />
              </button>

              {/* Send button */}
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full text-white transition-opacity"
                style={{
                  backgroundImage: `url("data:image/svg+xml;utf8,<svg viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%25' width='100%25' fill='url(%23grad)' opacity='1'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(2.2 3.8 -3.8 2.2 7 5.5)'><stop stop-color='rgba(46,224,170,1)' offset='0'/><stop stop-color='rgba(30,169,219,1)' offset='0.55586'/><stop stop-color='rgba(48,129,183,1)' offset='0.7587'/><stop stop-color='rgba(66,90,147,1)' offset='0.96154'/></radialGradient></defs></svg>")`,
                  opacity: !inputText.trim() ? 0.3 : 1,
                  cursor: !inputText.trim() ? 'not-allowed' : 'pointer'
                }}
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Floating Dashboard FAB — bottom right */}
      {isDashboardReady && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.5 }}
          onClick={toggleDashboard}
          className="absolute bottom-[80px] right-4 z-30 w-12 h-12 rounded-full bg-[#1a2830] border border-white/10 shadow-lg flex items-center justify-center active:scale-95 transition-transform"
        >
          <BarChart3 size={18} className="text-white/70" />
        </motion.button>
      )}

      {/* Scroll-to-bottom button */}
      <AnimatePresence>
        {showScrollToBottom && messages.length > 0 && (
          <motion.button
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={scrollToBottom}
            className={cn(
              "absolute bottom-[100px] left-1/2 -translate-x-1/2 z-30 flex items-center justify-center w-9 h-9 rounded-full backdrop-blur-md border shadow-[0_4px_20px_rgba(0,0,0,0.1)] transition-all cursor-pointer group",
              isDark
                ? "bg-[#1a2830]/95 border-white/10 text-white/70"
                : "bg-white/95 border-black/[0.08] text-[#00171F]/70"
            )}
          >
            <ArrowDown size={14} className="text-[#00A1E1] group-hover:translate-y-0.5 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>
        </>
      )}
    </div>
  );
}