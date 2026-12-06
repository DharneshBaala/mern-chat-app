import TalkativeLogo from "../assets/TalkativeLogo";
import ThemeToggle from "../components/common/ThemeToggle";
import { ShieldCheck, Zap, Image as ImageIcon } from "lucide-react";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-navy-950 transition-colors">
      {/* Left Brand Showcase (Desktop) */}
      <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-indigo-950 p-12 flex-col justify-between text-white border-r border-navy-800">
        {/* Ambient glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-600/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <TalkativeLogo size="lg" />
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/15 border border-brand-500/30 text-brand-400 text-xs font-semibold">
            Real-Time MERN Messaging
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight">
            Conversations that move at the speed of thought.
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            Connect instantly with crisp presence indicators, read receipts, typing status, and
            effortless media sharing in one focused workspace.
          </p>

          <div className="grid gap-4 pt-2">
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <Zap className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">Instant Socket.IO Delivery</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Live typing indicators, online status, and read receipts.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <ImageIcon className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">Rich Media & History</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Share images seamlessly with a dedicated shared media gallery.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <ShieldCheck className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">Secure JWT Sessions</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Bcrypt-hashed passwords and authenticated WebSocket connections.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          Talkative &copy; {new Date().getFullYear()} — Built with MongoDB, Express, React & Socket.IO
        </p>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex-1 flex flex-col justify-center px-5 py-8 sm:px-10 relative">
        <div className="absolute top-5 right-5 flex items-center gap-3">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md mx-auto">
          <div className="lg:hidden mb-8 flex justify-center">
            <TalkativeLogo size="lg" />
          </div>

          <div className="bg-white dark:bg-navy-850 border border-slate-200 dark:border-navy-700 rounded-3xl p-7 sm:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
              )}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
