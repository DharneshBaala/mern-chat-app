import { useEffect, useRef } from "react";
import { ChevronUp, MessageCircle } from "lucide-react";
import MessageBubble from "./MessageBubble";
import Spinner from "../common/Spinner";
import EmptyState from "../common/EmptyState";
import { useAuth } from "../../hooks/useAuth";
import { useChat } from "../../hooks/useChat";
import { useSocket } from "../../hooks/useSocket";
import { formatDateDivider } from "../../utils/formatTime";

export default function MessageList({ onImageClick }) {
  const { user } = useAuth();
  const {
    activeConversation,
    messages,
    loadingMessages,
    loadingMore,
    hasMoreMessages,
    loadOlderMessages,
    deleteMessage,
  } = useChat();
  const { isUserTyping } = useSocket();

  const bottomRef = useRef(null);
  const prevLastMsgIdRef = useRef(null);
  const prevConvIdRef = useRef(null);

  const otherUser = activeConversation?.otherUser;
  const typing = isUserTyping(activeConversation?._id, otherUser?._id);

  useEffect(() => {
    const convId = activeConversation?._id;
    const lastMsgId = messages.length > 0 ? messages[messages.length - 1]._id : null;
    const isNewConv = convId !== prevConvIdRef.current;
    const hasNewBottomMsg = Boolean(lastMsgId && lastMsgId !== prevLastMsgIdRef.current);

    if (isNewConv || hasNewBottomMsg || typing) {
      bottomRef.current?.scrollIntoView({ behavior: isNewConv ? "auto" : "smooth" });
    }

    prevConvIdRef.current = convId;
    prevLastMsgIdRef.current = lastMsgId;
  }, [activeConversation?._id, messages, typing]);

  if (loadingMessages) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2.5 bg-slate-50 dark:bg-navy-950">
        <Spinner size="lg" />
        <p className="text-xs text-slate-400 font-medium">Loading messages...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3 bg-slate-50 dark:bg-navy-950">
      {hasMoreMessages && (
        <div className="flex justify-center pb-2">
          <button
            type="button"
            onClick={loadOlderMessages}
            disabled={loadingMore}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-navy-850 border border-slate-200 dark:border-navy-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-500/50 hover:text-brand-500 transition disabled:opacity-60"
          >
            {loadingMore ? (
              <Spinner size="sm" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5" />
            )}
            Load older messages
          </button>
        </div>
      )}

      {messages.length === 0 ? (
        <div className="h-full flex items-center justify-center">
          <EmptyState
            icon={MessageCircle}
            title={`Say hello to ${otherUser?.fullName || "your friend"}`}
            description="Send a message or share an image below to start the conversation."
          />
        </div>
      ) : (
        messages.map((msg, index) => {
          const senderId = msg.sender?._id || msg.sender;
          const isMine = senderId === user?._id;

          const currentDay = new Date(msg.createdAt).toDateString();
          const prevDay =
            index > 0 ? new Date(messages[index - 1].createdAt).toDateString() : null;
          const showDateDivider = currentDay !== prevDay;

          return (
            <div key={msg._id} className="space-y-3">
              {showDateDivider && (
                <div className="flex justify-center my-2">
                  <span className="px-3 py-1 rounded-full bg-slate-200/80 dark:bg-navy-850 border border-slate-200 dark:border-navy-700/80 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {formatDateDivider(msg.createdAt)}
                  </span>
                </div>
              )}

              <MessageBubble
                message={msg}
                isMine={isMine}
                onDelete={deleteMessage}
                onImageClick={onImageClick}
              />
            </div>
          );
        })
      )}

      {typing && (
        <div className="flex justify-start">
          <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700 inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-brand-500 typing-dot" />
            <span className="w-2 h-2 rounded-full bg-brand-500 typing-dot" />
            <span className="w-2 h-2 rounded-full bg-brand-500 typing-dot" />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
