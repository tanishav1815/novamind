import React, { useState } from 'react';
import { TextToSpeech } from './text-to-speech';
import { ChevronDown, ChevronUp, Calendar, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SummaryCardProps {
  id: string;
  content: string;
  chatId: string | null;
  messageCount: number;
  dateRange: {
    start: string;
    end: string;
  } | null;
  createdAt: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  content,
  messageCount,
  dateRange,
  createdAt,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const preview = content.slice(0, 100) + (content.length > 100 ? '...' : '');

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg p-4 shadow-sm border border-slate-200 dark:border-slate-700">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-1">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(createdAt)}</span>
            <MessageSquare className="w-4 h-4 ml-2" />
            <span>{messageCount} messages</span>
          </div>
        </div>
        
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
          title={isExpanded ? 'Collapse' : 'Expand'}
        >
          {isExpanded ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="mb-3">
        <p className={cn(
          'text-slate-700 dark:text-slate-300',
          !isExpanded && 'line-clamp-2'
        )}>
          {isExpanded ? content : preview}
        </p>
      </div>

      {/* TTS Controls */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-700">
        <TextToSpeech text={content} />
        
        {dateRange && (
          <span className="text-xs text-slate-400">
            {formatDate(dateRange.start)} - {formatDate(dateRange.end)}
          </span>
        )}
      </div>
    </div>
  );
};
