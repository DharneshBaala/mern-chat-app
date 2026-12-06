import { useState } from "react";
import { MessageSquareHeart } from "lucide-react";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import ImageLightboxModal from "./ImageLightboxModal";
import { useChat } from "../../hooks/useChat";

export default function ChatWindow({ onOpenMobileProfile }) {
  const { activeConversation } = useChat();
  const [lightboxImage, setLightboxImage] = useState("");

  if (!activeConversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50 dark:bg-navy-950">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-500/20 to-indigo-500/20 border border-brand-500/30 flex items-center justify-center text-brand-500 mb-5 shadow-glow">
          <MessageSquareHeart className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Welcome to Talkative
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
          Select a conversation from the left sidebar or search for registered users to start
          messaging in real time.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full min-h-0">
      <ChatHeader onOpenMobileProfile={onOpenMobileProfile} />
      <MessageList onImageClick={setLightboxImage} />
      <MessageInput />
      <ImageLightboxModal
        imageUrl={lightboxImage}
        onClose={() => setLightboxImage("")}
      />
    </div>
  );
}
