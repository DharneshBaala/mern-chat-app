import { getMediaUrl } from "../../utils/media";

const SIZE_CLASSES = {
  xs: "w-7 h-7 text-xs",
  sm: "w-9 h-9 text-xs",
  md: "w-11 h-11 text-sm",
  lg: "w-14 h-14 text-base",
  xl: "w-20 h-20 text-xl",
};

const DOT_CLASSES = {
  xs: "w-2 h-2",
  sm: "w-2.5 h-2.5",
  md: "w-3 h-3",
  lg: "w-3.5 h-3.5",
  xl: "w-4 h-4",
};

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function Avatar({
  src,
  name = "User",
  size = "md",
  isOnline,
  showStatus = false,
  className = "",
}) {
  const resolvedSrc = getMediaUrl(src);
  const dims = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const dotDims = DOT_CLASSES[size] || DOT_CLASSES.md;

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {resolvedSrc ? (
        <img
          src={resolvedSrc}
          alt={name}
          className={`${dims} rounded-full object-cover ring-2 ring-slate-200 dark:ring-navy-700 bg-navy-800`}
        />
      ) : (
        <div
          className={`${dims} rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-white font-semibold flex items-center justify-center ring-2 ring-slate-200 dark:ring-navy-700 select-none`}
        >
          {getInitials(name)}
        </div>
      )}

      {showStatus && (
        <span
          className={`absolute bottom-0 right-0 ${dotDims} rounded-full ring-2 ring-white dark:ring-navy-900 ${
            isOnline ? "bg-emerald-400" : "bg-slate-400 dark:bg-slate-500"
          }`}
          title={isOnline ? "Online" : "Offline"}
        />
      )}
    </div>
  );
}
