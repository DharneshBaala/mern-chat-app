import { Check, CheckCheck, Image as ImageIcon, Ban } from "lucide-react";
import Avatar from "../common/Avatar";
import { useAuth } from "../../hooks/useAuth";
import { useSocket } from "../../hooks/useSocket";
import { formatConversationTime } from "../../utils/formatTime";

export default function ConversationItem({ conversation, isActive, onSelect }) {
  const { user } = useAuth();
  const { isUserOnline, isUserTyping } = useSocket();

  const otherUser = conversation.otherUser;
  const online = isUserOnline(otherUser?._id) || Boolean(otherUser?.isOnline);
  const typing = isUserTyping(conversation._id, otherUser?._id);

  const lastMsg = conversation.lastMessage;
  const isSentByMe =
    lastMsg && (lastMsg.sender?._id === user?._id || lastMsg.sender === user?._id);

  const renderPreview = () => {
    if (typing) {
      return <span className="text-brand-500 font-medium">Typing...</span>;
    }
    if (!lastMsg) {
      return <span className="italic opacity-75">Start a conversation</span>;
    }
    if (lastMsg.isDeleted) {
      return (
        <span className="inline-flex items-center gap-1 italic opacity-75">
          <Ban className="w-3 h-3 shrink-0" />
          Message deleted
        </span>
      );
    }
    if (lastMsg.image && !lastMsg.text) {
      return (
        <span className="inline-flex items-center gap-1">
          <ImageIcon className="w-3.5 h-3.5 shrink-0 text-brand-400" />
          Photo
        </span>
      );
    }
    return (
      <span className="truncate">
        {lastMsg.image ? "📷 " : ""}
        {lastMsg.text}
      </span>
    );
  };

  return (
    <button
      type="button"
      onClick={() => onSelect(conversation)}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition-all cursor-pointer ${
        isActive
          ? "bg-brand-600/15 dark:bg-brand-500/15 border border-brand-500/35 shadow-sm"
          : "border border-transparent hover:bg-slate-100 dark:hover:bg-navy-800/70"
      }`}
    >
      <Avatar
        src={otherUser?.avatar}
        name={otherUser?.fullName || "User"}
        size="md"
        showStatus
        isOnline={online}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
            {otherUser?.fullName || "Unknown User"}
          </p>
          <span className="text-[11px] text-slate-400 shrink-0">
            {formatConversationTime(lastMsg?.createdAt || conversation.updatedAt)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 mt-0.5">
          <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 min-w-0">
            {isSentByMe && lastMsg && !lastMsg.isDeleted && !typing && (
              <span className="shrink-0">
                {lastMsg.status === "read" ? (
                  <CheckCheck className="w-3.5 h-3.5 text-brand-500" />
                ) : lastMsg.status === "delivered" ? (
                  <CheckCheck className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <Check className="w-3.5 h-3.5 text-slate-400" />
                )}
              </span>
            )}
            <div className="truncate">{renderPreview()}</div>
          </div>

          {conversation.unreadCount > 0 && (
            <span className="px-1.5 min-w-[20px] h-5 rounded-full bg-brand-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              {conversation.unreadCount > 99 ? "99+" : conversation.unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
