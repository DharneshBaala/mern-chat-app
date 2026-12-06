export default function TalkativeLogo({ showText = true, size = "md" }) {
  const iconDims = size === "sm" ? "w-8 h-8" : size === "lg" ? "w-11 h-11" : "w-9 h-9";
  const textSize = size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconDims} rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-indigo-600 flex items-center justify-center shadow-glow ring-1 ring-white/15`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-5 h-5 text-white"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          <circle cx="9.5" cy="11.5" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="12.5" cy="11.5" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="15.5" cy="11.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      </div>
      {showText && (
        <span className={`${textSize} font-bold tracking-tight text-slate-900 dark:text-white`}>
          Talk<span className="text-brand-500">ative</span>
        </span>
      )}
    </div>
  );
}
