import React from 'react';
import { useVoiceConversation } from '@/hooks/useVoiceConversation';
import { Mic, MicOff, Loader2, Volume2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const VoiceMode: React.FC = () => {
  const {
    isActive,
    status,
    messages,
    interimTranscript,
    error,
    currentSpeaker,
    speakerCount,
    startVoiceMode,
    endVoiceMode,
  } = useVoiceConversation();

  if (!isActive) {
    return (
      <button
        onClick={startVoiceMode}
        className="fixed bottom-24 right-8 p-5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-2xl transition-all hover:scale-110 animate-pulse z-50 ring-4 ring-purple-300/50 dark:ring-purple-700/50"
        title="Start voice conversation - Click to begin hands-free AI chat"
        aria-label="Start voice conversation"
      >
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"
          />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-2xl font-semibold">Voice Conversation</h2>
          <button
            onClick={endVoiceMode}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            title="End conversation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Indicator */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          {status === 'listening' && (
            <div className="flex items-center gap-3 text-red-500">
              <Mic className="w-8 h-8 animate-pulse" />
              <div>
                <p className="text-lg font-medium">Listening... ({currentSpeaker})</p>
                {interimTranscript && (
                  <p className="text-sm text-slate-500 italic">
                    "{interimTranscript}"
                  </p>
                )}
              </div>
            </div>
          )}

          {status === 'thinking' && (
            <div className="flex items-center gap-3 text-blue-500">
              <Loader2 className="w-8 h-8 animate-spin" />
              <p className="text-lg font-medium">Thinking...</p>
            </div>
          )}

          {status === 'speaking' && (
            <div className="flex items-center gap-3 text-green-500">
              <Volume2 className="w-8 h-8 animate-pulse" />
              <p className="text-lg font-medium">Speaking...</p>
            </div>
          )}

          {status === 'idle' && (
            <div className="flex items-center gap-3 text-slate-400">
              <MicOff className="w-8 h-8" />
              <p className="text-lg font-medium">Ready ({currentSpeaker})</p>
            </div>
          )}

          {error && (
            <div className="mt-2 p-3 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Speaker Info */}
          {speakerCount > 1 && (
            <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm text-blue-600 dark:text-blue-400">
              💡 Detected {speakerCount} speakers. Pause for 3 seconds to switch speakers.
            </div>
          )}
        </div>

        {/* Conversation Transcript */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-slate-400 py-12">
              <Mic className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">Start speaking to begin the conversation</p>
              <p className="text-sm mt-2">I'll respond with voice</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3',
                  message.sender === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                <div
                  className={cn(
                    'max-w-[80%] rounded-2xl px-4 py-3',
                    message.sender === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  )}
                >
                  <p className="text-sm font-medium mb-1">
                    {message.speaker || (message.sender === 'user' ? 'You' : 'AI')}
                  </p>
                  <p>{message.content}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              {messages.length} messages • {status}
            </p>
            <button
              onClick={endVoiceMode}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
            >
              End Conversation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
