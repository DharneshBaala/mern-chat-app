import { useState } from "react";
import { AtSign, Image as ImageIcon, X } from "lucide-react";
import Avatar from "../common/Avatar";
import Spinner from "../common/Spinner";
import ImageLightboxModal from "../chat/ImageLightboxModal";
import { useChat } from "../../hooks/useChat";
import { useSocket } from "../../hooks/useSocket";
import { formatLastSeen } from "../../utils/formatTime";
import { getMediaUrl } from "../../utils/media";

export default function RightProfilePanel({ onClose }) {
  const { activeConversation, sharedMedia, loadingMedia } = useChat();
  const { isUserOnline } = useSocket();
  const [lightboxImage, setLightboxImage] = useState("");

  const otherUser = activeConversation?.otherUser;
  if (!otherUser) return null;

  const online = isUserOnline(otherUser._id) || Boolean(otherUser.isOnline);

  return (
    <aside className="h-full flex flex-col bg-white dark:bg-navy-900">
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-navy-800 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Contact Info</h3>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800"
            aria-label="Close contact info"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* User Profile Card */}
        <div className="flex flex-col items-center text-center">
          <Avatar
            src={otherUser.avatar}
            name={otherUser.fullName}
            size="xl"
            showStatus
            isOnline={online}
          />
          <h4 className="mt-3.5 text-base font-bold text-slate-900 dark:text-white">
            {otherUser.fullName}
          </h4>
          <p className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            <AtSign className="w-3.5 h-3.5 text-brand-500" />
            {otherUser.username}
          </p>

          <div
            className={`mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
              online
                ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/25"
                : "bg-slate-100 dark:bg-navy-850 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-navy-700"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                online ? "bg-emerald-500" : "bg-slate-400"
              }`}
            />
            {online ? "Online now" : formatLastSeen(otherUser.lastSeen)}
          </div>
        </div>

        {/* Bio */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-navy-850 border border-slate-200/80 dark:border-navy-800">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            About
          </p>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {otherUser.bio || "Hey there! I am using Talkative."}
          </p>
        </div>

        {/* Shared Media */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Shared Media
            </p>
            <span className="text-xs font-semibold text-brand-500">
              {sharedMedia.length}
            </span>
          </div>

          {loadingMedia ? (
            <div className="flex justify-center py-6">
              <Spinner size="sm" />
            </div>
          ) : sharedMedia.length === 0 ? (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-navy-850 border border-dashed border-slate-200 dark:border-navy-700 text-center">
              <ImageIcon className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No shared photos yet
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {sharedMedia.map((item) => {
                const url = getMediaUrl(item.image);
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => setLightboxImage(url)}
                    className="aspect-square rounded-xl overflow-hidden bg-navy-850 border border-slate-200 dark:border-navy-700 hover:ring-2 hover:ring-brand-500 transition cursor-zoom-in"
                  >
                    <img
                      src={url}
                      alt="Shared media"
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ImageLightboxModal
        imageUrl={lightboxImage}
        onClose={() => setLightboxImage("")}
      />
    </aside>
  );
}
