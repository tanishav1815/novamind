"use client";

import { User } from "next-auth";
import type { Chat } from '@/lib/db/schema';
import { SidebarGroup, SidebarGroupContent, SidebarMenu } from "@/components/ui/sidebar";

export type ChatHistory = {
  chats: Chat[];
};

type SidebarHistoryProps = {
  user?: User;
  isLoading?: boolean;
  paginatedChatHistories?: {
    chats: any[];
  }[];
};

export function SidebarHistory({
  user,
  isLoading = false,
  paginatedChatHistories = [],
}: SidebarHistoryProps) {
  // 🔐 ContainerTag used everywhere for intents
  const containerTag = user?.email
    ? `user:${user.email}`
    : undefined;

  return (
    <SidebarGroup>
      <SidebarGroupContent className="space-y-2">

        {/* 🧠 INTENT INBOX */}
        {containerTag && (
          <>
            <div className="px-2 py-1 text-xs text-zinc-500">
              Intent Inbox
            </div>

            {/* <IntentInbox containerTag={containerTag} /> */}
          </>
        )}

        {/* 💬 CHAT HISTORY */}
        <SidebarMenu>
          {isLoading && (
            <div className="px-2 py-2 text-xs text-zinc-400">
              Loading chats…
            </div>
          )}

          {!isLoading &&
            paginatedChatHistories.map((page, pageIndex) =>
              page.chats.map((chat, chatIndex) => (
                <div
                  key={`${pageIndex}-${chatIndex}`}
                  className="px-2 py-1 text-sm truncate text-zinc-700"
                >
                  {chat?.title ?? "Untitled chat"}
                </div>
              ))
            )}

          {!isLoading && paginatedChatHistories.length === 0 && (
            <div className="px-2 py-2 text-xs text-zinc-400">
              No conversations yet
            </div>
          )}
        </SidebarMenu>

      </SidebarGroupContent>
    </SidebarGroup>
  );
}
export function getChatHistoryPaginationKey(
  index: number,
  previousPageData: any
) {
  if (!previousPageData) return `/api/history?page=${index}`;
  if (previousPageData.length === 0) return null;
  return `/api/history?page=${index + 1}`;
}

