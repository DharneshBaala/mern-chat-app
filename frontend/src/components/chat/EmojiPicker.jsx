import { useEffect, useRef, useState } from "react";

const EMOJI_CATEGORIES = [
  {
    label: "Smileys",
    emojis: [
      "😀", "😃", "😄", "😁", "😅", "😂", "🤣", "😊",
      "😇", "🙂", "😉", "😍", "🥰", "😘", "😋", "😜",
      "🤪", "😎", "🤩", "🥳", "🤔", "🤗", "🤭", "😴",
      "😭", "😤", "😡", "🤯", "😱", "🥺", "😬", "🫠",
    ],
  },
  {
    label: "Gestures",
    emojis: [
      "👍", "👎", "👏", "🙌", "🤝", "🙏", "✌️", "🤞",
      "👌", "🤙", "💪", "👋", "🫶", "❤️", "💜", "🔥",
      "✨", "🎉", "💯", "🚀", "⚡", "🌟", "💬", "📸",
    ],
  },
];

export default function EmojiPicker({ isOpen, onClose, onSelect }) {
  const [activeTab, setActiveTab] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={containerRef}
      className="absolute bottom-14 left-0 z-30 w-72 rounded-2xl bg-white dark:bg-navy-850 border border-slate-200 dark:border-navy-700 shadow-2xl p-3"
    >
      <div className="flex items-center gap-1.5 pb-2 mb-2 border-b border-slate-100 dark:border-navy-700">
        {EMOJI_CATEGORIES.map((cat, idx) => (
          <button
            key={cat.label}
            type="button"
            onClick={() => setActiveTab(idx)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              activeTab === idx
                ? "bg-brand-600 text-white"
                : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-8 gap-1 max-h-48 overflow-y-auto">
        {EMOJI_CATEGORIES[activeTab].emojis.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => onSelect(emoji)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-lg hover:bg-slate-100 dark:hover:bg-navy-800 transition cursor-pointer"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
