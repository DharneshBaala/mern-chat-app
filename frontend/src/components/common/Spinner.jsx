export default function Spinner({ size = "md", className = "" }) {
  const dims =
    size === "sm"
      ? "w-4 h-4 border-2"
      : size === "lg"
      ? "w-9 h-9 border-[3px]"
      : "w-6 h-6 border-2";

  return (
    <span
      className={`inline-block rounded-full border-brand-500/30 border-t-brand-500 animate-spin ${dims} ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}
