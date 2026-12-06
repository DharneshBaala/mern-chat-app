import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";
import { useToast } from "../../hooks/useToast";

const STYLES = {
  success:
    "bg-emerald-50 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-700/60 text-emerald-800 dark:text-emerald-200",
  error:
    "bg-rose-50 dark:bg-rose-950/90 border-rose-200 dark:border-rose-700/60 text-rose-800 dark:text-rose-200",
  warning:
    "bg-amber-50 dark:bg-amber-950/90 border-amber-200 dark:border-amber-700/60 text-amber-800 dark:text-amber-200",
  info: "bg-white dark:bg-navy-800 border-slate-200 dark:border-brand-500/40 text-slate-800 dark:text-slate-100",
};

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((item) => {
        const Icon = ICONS[item.type] || Info;
        return (
          <div
            key={item.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg backdrop-blur-md transition-all ${
              STYLES[item.type] || STYLES.info
            }`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-sm font-medium flex-1 leading-snug">{item.message}</p>
            <button
              type="button"
              onClick={() => removeToast(item.id)}
              className="opacity-60 hover:opacity-100 transition-opacity"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
