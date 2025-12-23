import React, { useState } from "react";
import { SidebarHistory } from "@/components/sidebar-history";
import { SavedStickyNotesTab } from "@/components/saved-sticky-notes-tab";
import { IntentInbox } from "@/components/intent-inbox";
import { User } from "next-auth";
import { cn } from "@/lib/utils";

type SidebarTabType = "history" | "sticky-notes" | "intents";

interface SidebarTabsProps {
  user?: User;
  isLoading?: boolean;
  paginatedChatHistories?: {
    chats: any[];
  }[];
}

export const SidebarTabs: React.FC<SidebarTabsProps> = ({
  user,
  isLoading = false,
  paginatedChatHistories = [],
}) => {
  const [activeTab, setActiveTab] = useState<SidebarTabType>("history");
  const containerTag = user?.email ? `user:${user.email}` : undefined;

  const tabs: Array<{ id: SidebarTabType; label: string; icon: string }> = [
    { id: "history", label: "Chats", icon: "💬" },
    { id: "sticky-notes", label: "Notes", icon: "📌" },
    { id: "intents", label: "Intents", icon: "🎯" },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Tab Navigation */}
      <div className="flex gap-1 px-2 pt-3 pb-2 border-b border-slate-200 dark:border-slate-700 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all",
              activeTab === tab.id
                ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            )}
            title={tab.label}
          >
            <span>{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === "history" && (
          <div className="h-full overflow-y-auto">
            <SidebarHistory
              user={user}
              isLoading={isLoading}
              paginatedChatHistories={paginatedChatHistories}
            />
          </div>
        )}

        {activeTab === "sticky-notes" && (
          <div className="h-full overflow-y-auto">
            <SavedStickyNotesTab />
          </div>
        )}

        {activeTab === "intents" && containerTag && (
          <div className="h-full overflow-y-auto">
            <IntentInbox containerTag={containerTag} />
          </div>
        )}
      </div>
    </div>
  );
};
