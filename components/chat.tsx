'use client';

import type { UIMessage } from 'ai';
import { DefaultChatTransport } from 'ai';
import type { Attachment } from '@ai-sdk/ui-utils';
import { useChat } from '@ai-sdk/react';
import { useEffect, useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { ChatHeader } from '@/components/chat-header';
import type { Vote } from '@/lib/db/schema';
import { fetcher, fetchWithErrorHandlers, generateUUID } from '@/lib/utils';
import { Artifact } from './artifact';

import { MultimodalInput } from './multimodal-input';
import { Messages } from './messages';
import type { VisibilityType } from './visibility-selector';
import { useArtifactSelector } from '@/hooks/use-artifact';
import { unstable_serialize } from 'swr/infinite';
import { getChatHistoryPaginationKey } from './sidebar-history';
import { toast } from './toast';
import type { Session } from 'next-auth';
import { useSearchParams } from 'next/navigation';
import { useChatVisibility } from '@/hooks/use-chat-visibility';
import { useAutoResume } from '@/hooks/use-auto-resume';
import { ChatSDKError } from '@/lib/errors';

/* 🧠 Intent Inbox */
import { IntentInbox } from '@/components/intent-inbox';

export function Chat({
  id,
  initialMessages,
  initialChatModel,
  initialVisibilityType,
  isReadonly,
  session,
  autoResume,
}: {
  id: string;
  initialMessages: Array<UIMessage>;
  initialChatModel: string;
  initialVisibilityType: VisibilityType;
  isReadonly: boolean;
  session: Session;
  autoResume: boolean;
}) {
  const { mutate } = useSWRConfig();

  const { visibilityType } = useChatVisibility({
    chatId: id,
    initialVisibilityType,
  });

  const [input, setInput] = useState('');

  const {
    messages,
    setMessages,
    sendMessage,
    status,
    stop,
    regenerate,
    resumeStream,
  } = useChat({
    id,
    messages: initialMessages,
    experimental_throttle: 100,
    generateId: generateUUID,
    transport: new DefaultChatTransport({
      api: '/api/chat',
      fetch: fetchWithErrorHandlers,
      prepareSendMessagesRequest({ messages }) {
        // Get the last message (the one being sent)
        const lastMessage = messages.at(-1);
        
        if (!lastMessage) {
          throw new Error('No message to send');
        }

        // Extract text from parts or content
        let textContent = '';
        
        // UIMessage has parts array
        if (Array.isArray(lastMessage.parts)) {
          textContent = lastMessage.parts
            .filter((part: any) => part?.type === 'text')
            .map((part: any) => part?.text || '')
            .join('');
        }

        // Build parts array from message content
        const parts = [
          {
            type: 'text' as const,
            text: textContent || '',
          },
        ];

        // Format the message for the API
        const formattedMessage = {
          id: lastMessage.id || generateUUID(),
          role: 'user' as const,
          content: textContent || '',
          parts,
          createdAt: new Date(),
        };

        return {
          body: {
            id,
            message: formattedMessage,
            selectedChatModel: initialChatModel,
            selectedVisibilityType: visibilityType,
          },
        };
      },
    }),

    onFinish: () => {
      mutate(unstable_serialize(getChatHistoryPaginationKey));
    },

    onError: (error) => {
      if (error instanceof ChatSDKError) {
        toast({
          type: 'error',
          description: error.message,
        });
      }
    },
  });

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    sendMessage({ text: input });
    setInput('');
  };

  const append = (message: { role: 'user'; content: string; parts?: any[] }) => {
    sendMessage({ 
      text: message.content,
      // Note: parts will be handled by the transport layer in prepareSendMessagesRequest
    });
  };

  const searchParams = useSearchParams();
  const query = searchParams.get('query');
  const [hasAppendedQuery, setHasAppendedQuery] = useState(false);

  useEffect(() => {
    if (query && !hasAppendedQuery) {
      append({ role: 'user', content: query });
      setHasAppendedQuery(true);
    }
  }, [query, hasAppendedQuery]);

  const { data: votes } = useSWR<Array<Vote>>(
    messages.length >= 2 ? `/api/vote?chatId=${id}` : null,
    fetcher,
  );

  const [attachments, setAttachments] = useState<Array<Attachment>>([]);
  const isArtifactVisible = useArtifactSelector((state) => state.isVisible);

  useAutoResume({
    autoResume,
    initialMessages,
    resumeStream,
    setMessages,
  });

  return (
    <>
      <div className="relative flex flex-col min-w-0 h-dvh bg-background/95 dark:bg-[url(/images/gradient.png)] dark:bg-cover dark:backdrop-blur-3xl">
        <ChatHeader
          chatId={id}
          selectedModelId={initialChatModel}
          selectedVisibilityType={initialVisibilityType}
          isReadonly={isReadonly}
          session={session}
          setMessages={setMessages}
        />

        <Messages
          chatId={id}
          status={status}
          votes={votes}
          messages={messages}
          setMessages={setMessages}
          regenerate={regenerate}
          isReadonly={isReadonly}
          isArtifactVisible={isArtifactVisible}
        />

        <form className="flex mx-auto pb-4 md:pb-6 gap-2 w-full md:max-w-3xl">
          {!isReadonly && (
            <MultimodalInput
              chatId={id}
              input={input}
              setInput={setInput}
              handleSubmit={handleSubmit}
              status={status}
              stop={stop}
              attachments={attachments}
              setAttachments={setAttachments}
              messages={messages}
              setMessages={setMessages}
              append={append}
              selectedVisibilityType={visibilityType}
            />
          )}
        </form>

        {/* 🧠 FLOATING INTENT INBOX (ChatGPT-style)
        {session?.user?.email && (
          <div className="fixed bottom-24 left-4 z-40 hidden md:block">
            <IntentInbox containerTag={`user:${session.user.email}`} />
          </div>
        )} */}
      </div>

      {/* <Artifact
        chatId={id}
        input={input}
        setInput={setInput}
        handleSubmit={handleSubmit}
        status={status}
        stop={stop}
        attachments={attachments}
        setAttachments={setAttachments}
        append={append}
        messages={messages}
        setMessages={setMessages}
        regenerate={regenerate}
        votes={votes}
        isReadonly={isReadonly}
        selectedVisibilityType={visibilityType}
      /> */}
    </>
  );
}
