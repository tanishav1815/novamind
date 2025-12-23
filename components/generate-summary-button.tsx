import React, { useState } from 'react';
import { FileText, Loader2 } from 'lucide-react';

interface GenerateSummaryButtonProps {
  chatId: string;
  messages: any[];
  onSummaryGenerated?: () => void;
}

export const GenerateSummaryButton: React.FC<GenerateSummaryButtonProps> = ({
  chatId,
  messages,
  onSummaryGenerated,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateSummary = async () => {
    if (messages.length < 2) {
      setError('Need at least 2 messages to generate a summary');
      setTimeout(() => setError(null), 3000);
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/summaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId,
          messages: messages.map((m) => ({
            sender: m.sender === 'me' ? 'me' : 'Assistant',
            content: m.content,
            timestamp: m.timestamp || new Date().toISOString(),
          })),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate summary');
      }

      // Success! Summary saved
      onSummaryGenerated?.();
      
      // Show success message
      alert('✅ Summary generated! Check the Summaries tab.');
    } catch (err) {
      console.error('Error generating summary:', err);
      setError('Failed to generate summary');
      setTimeout(() => setError(null), 3000);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleGenerateSummary}
        disabled={isGenerating}
        className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg bg-purple-500 hover:bg-purple-600 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        title="Generate conversation summary"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Generating...</span>
          </>
        ) : (
          <>
            <FileText className="w-4 h-4" />
            <span>Generate Summary</span>
          </>
        )}
      </button>
      
      {error && (
        <div className="absolute top-full mt-2 left-0 right-0 p-2 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded text-xs">
          {error}
        </div>
      )}
    </div>
  );
};
