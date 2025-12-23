'use client';

import { forwardRef, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import type { Editor } from '@tiptap/react';
import { Paperclip, Smile, Send, X } from 'lucide-react';

import { extractIntentFromText } from '@/lib/intentExtractor';
import { useIntentNotification } from '@/lib/contexts/intent-notification-context';
import { useSavedStickyNotes } from '@/lib/contexts/saved-sticky-notes-context';
import { VoiceInput } from './voice-input';

type MessageInputProps = {
  message: string;
  setMessage: (v: string) => void;
  editor: Editor | null;
  disabled?: boolean;
  attachments?: File[];
  setAttachments?: (files: File[]) => void;
  handleSend: (attachments?: File[]) => void;
  soundEffects?: {
    playSentSound: () => void;
  };
  conversationId?: string;
};

export const MessageInput = forwardRef<HTMLDivElement, MessageInputProps>(
  function MessageInput(
    {
      message,
      setMessage,
      editor,
      disabled = false,
      attachments = [],
      setAttachments,
      handleSend,
      soundEffects,
      conversationId,
    },
    _ref,
  ) {
    const { data: session } = useSession();
    const { showIntentNotification } = useIntentNotification();
    const { addStickyNote } = useSavedStickyNotes();
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    /* ------------------------------------------------
       🚫 STOP GLOBAL KEY SHORTCUTS (dark mode bug)
    ------------------------------------------------- */
    useEffect(() => {
      const stopGlobalShortcuts = (e: KeyboardEvent) => {
        if (e.key.length === 1) {
          e.stopPropagation();
        }
      };
      document.addEventListener('keydown', stopGlobalShortcuts, true);
      return () =>
        document.removeEventListener('keydown', stopGlobalShortcuts, true);
    }, []);

    /* ------------------------------------------------
       📨 SEND MESSAGE
    ------------------------------------------------- */
    const handleSubmit = () => {
      if (disabled) return;

      const text = message.trim();
      if (!text && attachments.length === 0) return;

      /* 🧠 Intent detection */
      const intent = extractIntentFromText(text, 'text');

      /* 📦 Send intent (non-blocking) */
      // Note: containerTag must be alphanumeric, hyphens, underscores only
      const containerTag = conversationId || session?.user?.id;

      if (intent && containerTag) {
        // Show sticky note notification immediately for visual feedback
        showIntentNotification({
          text: intent.originalText,
          category: intent.category,
          confidence: intent.confidence,
        });
        // Save to persistent sticky notes storage
        addStickyNote({
          text: intent.originalText,
          category: intent.category,
          confidence: intent.confidence,
          sourceType: 'intent-detected',
          metadata: {
            meetingType: 'casual',
          },
        });
        fetch('/api/intents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            intent,
            containerTag,
            chatId: conversationId,
            userEmail: session?.user?.email,
          }),
        }).catch(() => {
          // never block chat
        });
      }

      /* 💬 Chat send */
      handleSend(attachments.length ? attachments : undefined);

      setMessage('');
      setAttachments?.([]);

      if (editor && !editor.isDestroyed) {
        editor.commands.clearContent();
      }

      soundEffects?.playSentSound?.();

      console.log('INTENT DEBUG:', intent);
      console.log('CONTAINER TAG:', containerTag);
    };

    /* ------------------------------------------------
       📎 FILE HANDLING
    ------------------------------------------------- */
    const handleFilePick = (files: FileList | null) => {
      if (!files || !setAttachments) return;
      setAttachments([...attachments, ...Array.from(files)]);
    };

    /* ------------------------------------------------
       🧩 UI
    ------------------------------------------------- */
    return (
      <div className="relative w-full border-t bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 px-4 py-3">
        {/* Emoji picker */}
        {showEmojiPicker && (
          <div className="absolute bottom-16 right-14 z-50 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 shadow">
            {['😀', '😂', '😍', '🤔', '🔥', '👍', '🎉'].map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="rounded p-1 text-lg hover:bg-zinc-100 dark:hover:bg-slate-700"
                onClick={() => {
                  setMessage(message + emoji);
                  setShowEmojiPicker(false);
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {/* Attachment preview */}
        {attachments.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {attachments.map((file, idx) => (
              <div
                key={`${file.name}-${file.size}-${idx}`}
                className="flex items-center gap-1 rounded bg-zinc-100 dark:bg-slate-700 px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
              >
                <span className="max-w-[120px] truncate">{file.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    setAttachments?.(attachments.filter((_, i) => i !== idx))
                  }
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input bar */}
        <div className="flex items-end gap-2 rounded-2xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 shadow-sm">
          {/* Attach */}
          <label className="cursor-pointer text-zinc-500 dark:text-slate-400 hover:text-zinc-800 dark:hover:text-slate-200">
            <Paperclip size={18} />
            <input
              type="file"
              multiple
              hidden
              onChange={(e) => handleFilePick(e.target.files)}
            />
          </label>

          {/* Text input */}
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message…"
            rows={1}
            className="flex-1 resize-none border-0 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
          />

          {/* Emoji */}
          <button
            type="button"
            onClick={() => setShowEmojiPicker((v) => !v)}
            className="text-zinc-500 dark:text-slate-400 hover:text-zinc-800 dark:hover:text-slate-200"
          >
            <Smile size={18} />
          </button>
          {/* Voice Input */}
          <VoiceInput
            onTranscriptReady={(transcript) => {
              if (transcript.trim()) {
                setMessage(message + (message ? ' ' : '') + transcript);

                // Also save voice memo as sticky note
                addStickyNote({
                  text: transcript,
                  category: 'personal',
                  confidence: 0.9,
                  sourceType: 'voice',
                  metadata: {
                    meetingType: 'lecture',
                  },
                });
              }
            }}
            disabled={disabled}
          />
          {/* Send */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={disabled}
            className="rounded-xl bg-black dark:bg-blue-600 px-3 py-1 text-white hover:bg-zinc-800 dark:hover:bg-blue-700 disabled:opacity-50"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    );
  },
);
