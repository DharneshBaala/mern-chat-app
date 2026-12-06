import { ArrowLeft, Info, PanelRightClose, PanelRightOpen } from "lucide-react";
import Avatar from "../common/Avatar";
import { useChat } from "../../hooks/useChat";
import { useSocket } from "../../hooks/useSocket";
import { formatLastSeen } from "../../utils/formatTime";

export default function ChatHeader({ onOpenMobileProfile }) {
  const {
    activeConversation,
    selectConversation,
    showProfilePanel,
    setShowProfilePanel,
  } = useChat();
  const { isUserOnline, isUserTyping } = useSocket();

  const otherUser = activeConversation?.otherUser;
  const online = isUserOnline(otherUser?._id) || Boolean(otherUser?.isOnline);
  const typing = isUserTyping(activeConversation?._id, otherUser?._id);

  return (
    <header className="px-4 py-3 bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-navy-800 flex items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile Back to Conversations Button */}
        <button
          type="button"
          onClick={() => selectConversation(null)}
          className="md:hidden p-2 -ml-1 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-navy-800 transition"
          aria-label="Back to conversations"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <Avatar
          src={otherUser?.avatar}
          name={otherUser?.fullName || "User"}
          size="md"
          showStatus
          isOnline={online}
        />

        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
            {otherUser?.fullName || "User"}
          </h2>
          <p className="text-xs truncate">
            {typing ? (
              <span className="text-brand-500 font-semibold">Typing...</span>
            ) : online ? (
              <span className="text-emerald-500 font-medium">Online</span>
            ) : (
              <span className="text-slate-400">{formatLastSeen(otherUser?.lastSeen)}</span>
            )}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Desktop Right Panel Toggle */}
        <button
          type="button"
          onClick={() => setShowProfilePanel((prev) => !prev)}
          title={showProfilePanel ? "Hide profile info" : "Show profile info"}
          className="hidden xl:inline-flex p-2 rounded-xl border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:text-brand-500 transition"
        >
          {showProfilePanel ? (
            <PanelRightClose className="w-4 h-4" />
          ) : (
            <PanelRightOpen className="w-4 h-4" />
          )}
        </button>

        {/* Mobile / Tablet Profile Info Drawer Button */}
        <button
          type="button"
          onClick={onOpenMobileProfile}
          title="View profile"
          className="xl:hidden p-2 rounded-xl border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:text-brand-500 transition"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
