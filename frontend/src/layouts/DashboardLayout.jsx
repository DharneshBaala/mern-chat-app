import { useState } from "react";
import { useChat } from "../hooks/useChat";

export default function DashboardLayout({ sidebar, chatWindow, profilePanel }) {
  const { activeConversation, showProfilePanel } = useChat();
  const [mobileShowProfile, setMobileShowProfile] = useState(false);

  return (
    <div className="h-screen w-screen overflow-hidden bg-slate-100 dark:bg-navy-950 flex">
      {/* Left Sidebar: full width on mobile when no chat selected; fixed 320px-340px on md+ */}
      <div
        className={`${
          activeConversation ? "hidden md:block" : "block w-full"
        } md:w-80 lg:w-[340px] shrink-0 h-full`}
      >
        {sidebar}
      </div>

      {/* Middle Chat Window */}
      <main
        className={`${
          activeConversation ? "flex" : "hidden md:flex"
        } flex-1 min-w-0 h-full flex-col relative`}
      >
        {typeof chatWindow === "function"
          ? chatWindow({ onOpenMobileProfile: () => setMobileShowProfile(true) })
          : chatWindow}
      </main>

      {/* Right User Profile Panel (Desktop XL/LG toggleable, plus mobile overlay) */}
      {activeConversation && showProfilePanel && (
        <div className="hidden xl:block w-80 shrink-0 h-full border-l border-slate-200 dark:border-navy-800">
          {typeof profilePanel === "function" ? profilePanel({}) : profilePanel}
        </div>
      )}

      {/* Tablet/Mobile Slide-Over Profile Drawer */}
      {activeConversation && mobileShowProfile && (
        <div
          className="fixed inset-0 z-40 xl:hidden flex justify-end bg-navy-950/60 backdrop-blur-sm"
          onClick={() => setMobileShowProfile(false)}
        >
          <div
            className="w-full max-w-xs h-full bg-white dark:bg-navy-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {typeof profilePanel === "function"
              ? profilePanel({ onClose: () => setMobileShowProfile(false) })
              : profilePanel}
          </div>
        </div>
      )}
    </div>
  );
}
