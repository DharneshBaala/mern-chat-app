import { useEffect } from "react";
import { Download, X } from "lucide-react";

export default function ImageLightboxModal({ imageUrl, onClose }) {
  useEffect(() => {
    if (!imageUrl) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [imageUrl, onClose]);

  if (!imageUrl) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-navy-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl flex items-center justify-end gap-2 mb-3"
        onClick={(e) => e.stopPropagation()}
      >
        <a
          href={imageUrl}
          download
          target="_blank"
          rel="noreferrer"
          className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
          title="Open or download image"
        >
          <Download className="w-5 h-5" />
        </a>
        <button
          type="button"
          onClick={onClose}
          className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
          aria-label="Close image preview"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <img
        src={imageUrl}
        alt="Shared attachment preview"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[82vh] max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
      />
    </div>
  );
}
