import { useEffect, useRef, useState } from "react";
import { ImagePlus, Send, Smile, X } from "lucide-react";
import EmojiPicker from "./EmojiPicker";
import Spinner from "../common/Spinner";
import { useChat } from "../../hooks/useChat";
import { useSocket } from "../../hooks/useSocket";
import { useToast } from "../../hooks/useToast";

export default function MessageInput() {
  const { activeConversation, sendMessage, sendingMessage } = useChat();
  const { socket } = useSocket();
  const { toast } = useToast();

  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);

  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  const otherUserId = activeConversation?.otherUser?._id;
  const conversationId = activeConversation?._id;

  const stopTyping = () => {
    if (socket && isTypingRef.current && conversationId && otherUserId) {
      socket.emit("typing:stop", { conversationId, receiverId: otherUserId });
    }
    isTypingRef.current = false;
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopTyping();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  const handleTextChange = (e) => {
    const nextVal = e.target.value;
    setText(nextVal);

    if (!socket || !conversationId || !otherUserId) return;

    if (nextVal.trim()) {
      if (!isTypingRef.current) {
        isTypingRef.current = true;
        socket.emit("typing:start", { conversationId, receiverId: otherUserId });
      }
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping();
      }, 1500);
    } else {
      stopTyping();
    }
  };

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Only image files can be attached.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB.");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    e.target.value = "";
  };

  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview("");
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if ((!text.trim() && !imageFile) || sendingMessage) return;

    stopTyping();
    setShowEmoji(false);

    const payloadText = text;
    const payloadImage = imageFile;

    setText("");
    clearImage();

    await sendMessage({ text: payloadText, imageFile: payloadImage });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="px-3 sm:px-5 py-3 bg-white dark:bg-navy-900 border-t border-slate-200 dark:border-navy-800 shrink-0">
      {/* Image Attachment Preview */}
      {imagePreview && (
        <div className="mb-2.5 flex items-center gap-3 p-2.5 rounded-2xl bg-slate-100 dark:bg-navy-850 border border-slate-200 dark:border-navy-700 w-fit max-w-full">
          <img
            src={imagePreview}
            alt="Attachment preview"
            className="w-14 h-14 rounded-xl object-cover"
          />
          <div className="min-w-0 pr-1">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate max-w-[180px]">
              {imageFile?.name}
            </p>
            <p className="text-[11px] text-slate-400">Ready to send</p>
          </div>
          <button
            type="button"
            onClick={clearImage}
            className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-200/70 dark:hover:bg-navy-800 transition"
            aria-label="Remove image"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="relative flex items-end gap-2">
        <EmojiPicker
          isOpen={showEmoji}
          onClose={() => setShowEmoji(false)}
          onSelect={(emoji) => setText((prev) => prev + emoji)}
        />

        <button
          type="button"
          onClick={() => setShowEmoji((prev) => !prev)}
          title="Add emoji"
          aria-label="Add emoji"
          className={`p-2.5 rounded-xl border transition shrink-0 ${
            showEmoji
              ? "bg-brand-600/15 border-brand-500/40 text-brand-500"
              : "border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-850 text-slate-500 dark:text-slate-400 hover:text-brand-500"
          }`}
        >
          <Smile className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Attach image"
          aria-label="Attach image"
          className="p-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-850 text-slate-500 dark:text-slate-400 hover:text-brand-500 transition shrink-0"
        >
          <ImagePlus className="w-5 h-5" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImagePick}
          className="hidden"
        />

        <textarea
          rows={1}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder="Write a message..."
          className="flex-1 max-h-32 min-h-[42px] py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-navy-850 border border-transparent focus:border-brand-500/50 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition"
        />

        <button
          type="submit"
          disabled={(!text.trim() && !imageFile) || sendingMessage}
          title="Send message"
          aria-label="Send message"
          className="p-2.5 sm:px-4 rounded-xl bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white shadow-glow disabled:opacity-45 disabled:shadow-none transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
        >
          {sendingMessage ? (
            <Spinner size="sm" className="border-white/30 border-t-white" />
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline text-sm font-semibold">Send</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
