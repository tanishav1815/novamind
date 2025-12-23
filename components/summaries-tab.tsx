import React, { useState, useEffect } from 'react';
import { SummaryCard } from './summary-card';
import { Loader2, RefreshCw } from 'lucide-react';

interface Summary {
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

interface SummariesTabProps {
  userId: string;
}

export const SummariesTab: React.FC<SummariesTabProps> = ({ userId }) => {
  const [summaries, setSummaries] = useState<Summary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummaries = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/summaries?containerTag=${userId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch summaries');
      }
      
      const data = await response.json();
      setSummaries(data.summaries || []);
    } catch (err) {
      console.error('Error fetching summaries:', err);
      setError('Failed to load summaries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummaries();
  }, [userId]);

  // Group summaries by date
  const groupedSummaries = summaries.reduce((groups, summary) => {
    const date = new Date(summary.createdAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let groupKey: string;
    
    if (date.toDateString() === today.toDateString()) {
      groupKey = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      groupKey = 'Yesterday';
    } else if (date > new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)) {
      groupKey = 'This Week';
    } else if (date > new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)) {
      groupKey = 'This Month';
    } else {
      groupKey = 'Older';
    }

    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(summary);
    
    return groups;
  }, {} as Record<string, Summary[]>);

  const groupOrder = ['Today', 'Yesterday', 'This Week', 'This Month', 'Older'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-red-500">{error}</p>
        <button
          onClick={fetchSummaries}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      </div>
    );
  }

  if (summaries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400">
        <p className="text-lg mb-2">No summaries yet</p>
        <p className="text-sm">Summaries will appear here after conversations</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between sticky top-0 bg-white dark:bg-slate-900 pb-4 z-10">
        <h2 className="text-2xl font-semibold">Conversation Summaries</h2>
        <button
          onClick={fetchSummaries}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          title="Refresh"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Grouped Summaries */}
      {groupOrder.map((groupKey) => {
        const groupSummaries = groupedSummaries[groupKey];
        if (!groupSummaries || groupSummaries.length === 0) return null;

        return (
          <div key={groupKey} className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              {groupKey}
            </h3>
            <div className="space-y-3">
              {groupSummaries.map((summary) => (
                <SummaryCard key={summary.id} {...summary} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
