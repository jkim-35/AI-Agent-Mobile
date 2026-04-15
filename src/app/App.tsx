import { useState, useCallback } from "react";
import { ChatArea } from "./components/ChatArea";
import { OutputDashboard } from "./components/OutputDashboard";
import { HomeScreen } from "./components/HomeScreen";
import { MobileDrawer } from "./components/MobileDrawer";
import { ThemeProvider, useTheme } from "./components/ThemeContext";
import type { ScheduledPrompt } from "./components/PromptSchedulerModal";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { sessionHistory as initialSessions, type Session } from "./data/mockData";

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export type MobileView = "home" | "chat" | "dashboard";

function AppContent() {
  const { isDark } = useTheme();

  const [activeView, setActiveView] = useState<MobileView>("home");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [sessions, setSessions] = useState<Session[]>(initialSessions);
  const [selectedSessionId, setSelectedSessionId] = useState<string | undefined>(undefined);
  const [scheduledPrompts, setScheduledPrompts] = useState<ScheduledPrompt[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  const [hasStartedChat, setHasStartedChat] = useState(false);
  const [initialPrompt, setInitialPrompt] = useState<string | undefined>(undefined);
  const [activePrompt, setActivePrompt] = useState<string | undefined>(undefined);
  const [isDashboardReady, setIsDashboardReady] = useState(false);
  const [externalMessages, setExternalMessages] = useState<{ userText: string; assistantText: string }[]>([]);

  const handleInjectChatMessage = useCallback((userText: string, assistantText: string) => {
    setExternalMessages(prev => [...prev, { userText, assistantText }]);
  }, []);

  const showNotification = useCallback((message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 2500);
  }, []);

  const handleStartChat = (prompt: string) => {
    setInitialPrompt(prompt);
    setActivePrompt(prompt);
    setHasStartedChat(true);
    setActiveView("chat");
  };

  const handleSendMessage = (text: string) => {
    setActivePrompt(text);
    if (!isDashboardReady) {
      setTimeout(() => setIsDashboardReady(true), 1000);
    }
  };

  const handleNewSession = () => {
    setSelectedSessionId(undefined);
    setHasStartedChat(false);
    setIsDashboardReady(false);
    setInitialPrompt(undefined);
    setActivePrompt(undefined);
    setActiveView("home");
  };

  const handleSelectSession = (id: string) => {
    setSelectedSessionId(id);
    setHasStartedChat(true);
    setIsDashboardReady(true);
    setInitialPrompt(undefined);
    setActiveView("chat");
  };

  const handleSchedulePrompt = useCallback((scheduled: ScheduledPrompt) => {
    setScheduledPrompts(prev => [...prev, scheduled]);
  }, []);

  const handleOpenDashboard = () => {
    if (isDashboardReady) setActiveView("dashboard");
  };

  return (
    <div className={cn(
      "flex flex-col h-[100dvh] w-full overflow-hidden font-['Inter',sans-serif] selection:bg-[#00A1E1]/20 transition-colors duration-300",
      isDark
        ? "bg-[#0f1a20] text-[#e0e8ec]"
        : "bg-[#edf3f5] text-[#00171F]"
    )}>
      {/* iOS Status Bar — transparent overlay */}
      <div className={cn(
        "absolute top-0 left-0 right-0 flex items-center justify-between px-6 h-[44px] text-[14px] font-semibold z-[60] pointer-events-none",
        isDark ? "text-white" : "text-[#00171F]"
      )}>
        <span className="text-[15px] font-semibold tracking-tight">9:41</span>
        <div className="flex items-center gap-1.5">
          {/* Cellular */}
          <svg width="17" height="12" viewBox="0 0 17 12" fill="none">
            <rect x="0" y="8" width="3" height="4" rx="0.5" fill="currentColor" />
            <rect x="4.5" y="5.5" width="3" height="6.5" rx="0.5" fill="currentColor" />
            <rect x="9" y="3" width="3" height="9" rx="0.5" fill="currentColor" />
            <rect x="13.5" y="0" width="3" height="12" rx="0.5" fill="currentColor" />
          </svg>
          {/* WiFi */}
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
            <path d="M8 11.5a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" fill="currentColor"/>
            <path d="M4.93 7.57a4.35 4.35 0 0 1 6.14 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M2.4 5.04a7.75 7.75 0 0 1 11.2 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M.29 2.46A11 11 0 0 1 15.71 2.46" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          {/* Battery */}
          <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
            <rect x="0.5" y="0.5" width="22" height="12" rx="2.5" stroke="currentColor" strokeOpacity="0.35"/>
            <rect x="2" y="2" width="19" height="9" rx="1.5" fill="#30D158"/>
            <path d="M24 4.5v4a2 2 0 0 0 0-4Z" fill="currentColor" fillOpacity="0.4"/>
          </svg>
        </div>
      </div>

      {/* Toast notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className={cn(
              "fixed top-12 left-1/2 -translate-x-1/2 z-[200] text-[13px] font-medium px-5 py-2.5 rounded-full shadow-lg",
              isDark ? "bg-[#e0e8ec] text-[#0f1a20]" : "bg-[#2c294f] text-white"
            )}
          >
            {notification}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drawer — sits behind main content */}
      <MobileDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        sessions={sessions}
        selectedSessionId={selectedSessionId}
        onSelectSession={handleSelectSession}
        onNewSession={handleNewSession}
        scheduledPrompts={scheduledPrompts}
      />

      {/* Main content wrapper — push + scale effect */}
      <motion.div
        animate={{
          x: isDrawerOpen ? "85%" : "0%",
          scale: isDrawerOpen ? 0.92 : 1,
          borderRadius: isDrawerOpen ? 16 : 0,
        }}
        transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
        className="flex-1 min-h-0 relative overflow-hidden origin-left"
        style={{ boxShadow: isDrawerOpen ? "-8px 0 30px rgba(0,0,0,0.4)" : "none" }}
      >
        {/* Dimmed backdrop over main content when drawer open */}
        <AnimatePresence>
          {isDrawerOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setIsDrawerOpen(false)}
              className="absolute inset-0 z-[50] bg-black/40"
            />
          )}
        </AnimatePresence>

      {/* Views — all rendered, only active visible (preserves state across view switches) */}
      <div className="flex-1 min-h-0 relative overflow-hidden h-full">
        <div
          className="absolute inset-0"
          style={{ display: activeView === "home" ? "block" : "none" }}
        >
          <HomeScreen
            onStartChat={handleStartChat}
            userName="John"
            onSchedulePrompt={handleSchedulePrompt}
            onOpenMenu={() => setIsDrawerOpen(true)}
          />
        </div>

        {hasStartedChat && (
          <div
            className="absolute inset-0"
            style={{ display: activeView === "chat" ? "block" : "none" }}
          >
            <ChatArea
              onSendMessage={handleSendMessage}
              isSidebarOpen={false}
              isDashboardOpen={false}
              isChatCollapsed={false}
              toggleSidebar={() => setIsDrawerOpen(true)}
              toggleDashboard={handleOpenDashboard}
              toggleChatCollapse={() => {}}
              initialPrompt={initialPrompt}
              onSchedulePrompt={handleSchedulePrompt}
              isDashboardReady={isDashboardReady}
              onNewSession={handleNewSession}
              onRenameSession={(title) => showNotification(`Renamed to "${title}"`)}
              onShareSession={() => {
                navigator.clipboard.writeText("https://app.synmax.com/session/shared").catch(() => {});
                showNotification("Session link copied");
              }}
              onDeleteSession={() => { handleNewSession(); showNotification("Session deleted"); }}
              externalMessages={externalMessages}
            />
          </div>
        )}

        {isDashboardReady && (
          <div
            className="absolute inset-0"
            style={{ display: activeView === "dashboard" ? "block" : "none" }}
          >
            <OutputDashboard
              isOpen={true}
              onClose={() => setActiveView("chat")}
              isExpanded={false}
              onToggleExpand={() => {}}
              activePrompt={activePrompt}
              onSendFollowUp={handleSendMessage}
              onInjectChatMessage={handleInjectChatMessage}
            />
          </div>
        )}
      </div>

      {/* iPhone Home Indicator */}
      <div className={cn(
        "shrink-0 flex items-center justify-center h-[20px] pb-1 z-[60]",
        isDark ? "bg-transparent" : "bg-transparent"
      )}>
        <div className={cn(
          "w-[134px] h-[5px] rounded-full",
          isDark ? "bg-white/30" : "bg-[#00171F]/30"
        )} />
      </div>
      </motion.div>
    </div>
  );
}
