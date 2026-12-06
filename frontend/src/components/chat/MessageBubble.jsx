import { useState } from "react";
import { Ban, Check, CheckCheck, Trash2 } from "lucide-react";
import { formatMessageTime } from "../../utils/formatTime";
import { getMediaUrl } from "../../utils/media";

export default function MessageBubble({ message, isMine, onDelete, onImageClick }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const renderStatus = () => {
    if (!isMine || message.isDeleted) return null;
    if (message.status === "read") {
      return (
        <span title="Read" className="inline-flex">
          <CheckCheck className="w-3.5 h-3.5 text-sky-300" />
        </span>
      );
    }
    if (message.status === "delivered") {
      return (
        <span title="Delivered" className="inline-flex">
          <CheckCheck className="w-3.5 h-3.5 text-white/70" />
        </span>
      );
    }
    return (
      <span title="Sent" className="inline-flex">
        <Check className="w-3.5 h-3.5 text-white/70" />
      </span>
    );
  };

  const imageSrc = getMediaUrl(message.image);

  return (
    <div
      className={`group flex items-end gap-2 ${isMine ? "justify-end" : "justify-start"}`}
      onMouseLeave={() => setConfirmDelete(false)}
    >
      {/* Sender Delete Controls (left side of sent bubble) */}
      {isMine && !message.isDeleted && (
        <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center">
          {confirmDelete ? (
            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false);
                onDelete(message._id);
              }}
              className="px-2 py-1 rounded-lg bg-rose-500/15 text-rose-500 hover:bg-rose-500 hover:text-white text-[11px] font-semibold transition"
            >
              Delete?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              title="Delete message"
              aria-label="Delete message"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-200/70 dark:hover:bg-navy-800 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <div
        className={`max-w-[78%] sm:max-w-[68%] rounded-2xl px-3.5 py-2.5 shadow-sm transition-all ${
          message.isDeleted
            ? "bg-slate-100 dark:bg-navy-850 border border-slate-200 dark:border-navy-700 text-slate-500 dark:text-slate-400 italic"
            : isMine
            ? "bg-gradient-to-br from-brand-600 to-purple-600 text-white rounded-br-md shadow-glow/40"
            : "bg-white dark:bg-navy-800 border border-slate-200/80 dark:border-navy-700 text-slate-800 dark:text-slate-100 rounded-bl-md"
        }`}
      >
        {message.isDeleted ? (
          <div className="flex items-center gap-1.5 text-xs">
            <Ban className="w-3.5 h-3.5 shrink-0" />
            <span>This message was deleted</span>
          </div>
        ) : (
          <>
            {imageSrc && (
              <button
                type="button"
                onClick={() => onImageClick(imageSrc)}
                className="block mb-1.5 overflow-hidden rounded-xl focus:outline-none cursor-zoom-in"
              >
                <img
                  src={imageSrc}
                  alt="Attachment"
                  className="max-h-64 w-auto rounded-xl object-cover hover:opacity-95 transition"
                />
              </button>
            )}

            {message.text && (
              <p className="text-[14px] leading-relaxed whitespace-pre-wrap break-words">
                {message.text}
              </p>
            )}
          </>
        )}

        <div
          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
            message.isDeleted
              ? "text-slate-400"
              : isMine
              ? "text-white/75"
              : "text-slate-400"
          }`}
        >
          <span>{formatMessageTime(message.createdAt)}</span>
          {renderStatus()}
        </div>
      </div>
    </div>
  );
}
