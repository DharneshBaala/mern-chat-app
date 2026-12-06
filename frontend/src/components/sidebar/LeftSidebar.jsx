import { useEffect, useState } from "react";
import { LogOut, MessageSquarePlus, Search, Settings, Users, X } from "lucide-react";
import TalkativeLogo from "../../assets/TalkativeLogo";
import Avatar from "../common/Avatar";
import ThemeToggle from "../common/ThemeToggle";
import Spinner from "../common/Spinner";
import EmptyState from "../common/EmptyState";
import ConversationItem from "./ConversationItem";
import SettingsModal from "./SettingsModal";
import { useAuth } from "../../hooks/useAuth";
import { useChat } from "../../hooks/useChat";
import { useSocket } from "../../hooks/useSocket";
import { useDebounce } from "../../hooks/useDebounce";
import { useToast } from "../../hooks/useToast";
import { userService } from "../../services/userService";
import { extractErrorMessage } from "../../services/api";

export default function LeftSidebar() {
  const { user, logout } = useAuth();
  const {
    conversations,
    loadingConversations,
    activeConversation,
    selectConversation,
    startConversationWithUser,
  } = useChat();
  const { isUserOnline } = useSocket();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [directoryMode, setDirectoryMode] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const debouncedQuery = useDebounce(searchQuery, 280);
  const isSearching = directoryMode || debouncedQuery.trim().length > 0;

  useEffect(() => {
    if (!isSearching) {
      setSearchResults([]);
      return;
    }

    let cancelled = false;
    const runSearch = async () => {
      setSearching(true);
      try {
        const res = await userService.searchUsers(debouncedQuery.trim());
        if (!cancelled) {
          setSearchResults(res.users || []);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(extractErrorMessage(error, "Failed to search users."));
        }
      } finally {
        if (!cancelled) setSearching(false);
      }
    };

    runSearch();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, isSearching, toast]);

  const handleSelectUser = async (targetUser) => {
    await startConversationWithUser(targetUser._id);
    setSearchQuery("");
    setDirectoryMode(false);
  };

  const handleLogout = async () => {
    await logout();
    toast.info("Signed out of Talkative.");
  };

  return (
    <aside className="h-full flex flex-col bg-white dark:bg-navy-900 border-r border-slate-200 dark:border-navy-800">
      {/* Top App Header */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between border-b border-slate-100 dark:border-navy-800/80">
        <TalkativeLogo size="sm" />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDirectoryMode((prev) => !prev)}
            title={directoryMode ? "Back to Recent Chats" : "Find People / New Chat"}
            className={`p-2 rounded-xl border transition-colors ${
              directoryMode
                ? "bg-brand-600 text-white border-brand-600"
                : "border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:text-brand-500"
            }`}
          >
            <MessageSquarePlus className="w-4 h-4" />
          </button>
          <ThemeToggle />
        </div>
      </div>

      {/* Search Users Bar */}
      <div className="px-3.5 py-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users by name or @username..."
            className="w-full pl-9 pr-9 py-2 rounded-xl bg-slate-100 dark:bg-navy-850 border border-transparent focus:border-brand-500/50 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/25 transition"
          />
          {(searchQuery || directoryMode) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setDirectoryMode(false);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Section Label */}
      <div className="px-4 pb-2 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {isSearching ? "Registered Users" : "Recent Conversations"}
        </span>
        {!isSearching && conversations.length > 0 && (
          <span className="text-[11px] font-medium text-slate-400">
            {conversations.length}
          </span>
        )}
      </div>

      {/* Scrollable List */}
      <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-1">
        {isSearching ? (
          searching ? (
            <div className="flex justify-center py-10">
              <Spinner />
            </div>
          ) : searchResults.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No users found"
              description={
                debouncedQuery
                  ? `No registered user matches "${debouncedQuery}".`
                  : "No other users have registered yet."
              }
            />
          ) : (
            searchResults.map((person) => {
              const online = isUserOnline(person._id) || person.isOnline;
              return (
                <button
                  key={person._id}
                  type="button"
                  onClick={() => handleSelectUser(person)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left hover:bg-slate-100 dark:hover:bg-navy-800/70 transition cursor-pointer"
                >
                  <Avatar
                    src={person.avatar}
                    name={person.fullName}
                    size="md"
                    showStatus
                    isOnline={online}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {person.fullName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      @{person.username} &middot;{" "}
                      <span className={online ? "text-emerald-500" : ""}>
                        {online ? "Online" : "Offline"}
                      </span>
                    </p>
                  </div>
                </button>
              );
            })
          )
        ) : loadingConversations ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : conversations.length === 0 ? (
          <EmptyState
            icon={MessageSquarePlus}
            title="No conversations yet"
            description="Search for registered users above or click the + button to start your first chat."
            action={
              <button
                type="button"
                onClick={() => setDirectoryMode(true)}
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold transition"
              >
                Find People
              </button>
            }
          />
        ) : (
          conversations.map((conv) => (
            <ConversationItem
              key={conv._id}
              conversation={conv}
              isActive={activeConversation?._id === conv._id}
              onSelect={selectConversation}
            />
          ))
        )}
      </div>

      {/* Bottom Current User Profile + Settings + Logout */}
      <div className="p-3 border-t border-slate-200 dark:border-navy-800 bg-slate-50/80 dark:bg-navy-950/60 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar
            src={user?.avatar}
            name={user?.fullName}
            size="sm"
            showStatus
            isOnline={true}
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {user?.fullName}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              @{user?.username}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title="Settings"
            aria-label="Open settings"
            className="p-2 rounded-xl text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 hover:bg-slate-200/60 dark:hover:bg-navy-800 transition"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
            className="p-2 rounded-xl text-slate-500 hover:text-rose-500 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </aside>
  );
}
