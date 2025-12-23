import { generateText } from 'ai';
import { google } from '@ai-sdk/google';

interface Message {
  sender: string;
  content: string;
  timestamp: string;
}

/**
 * Generate a summary from conversation messages
 */
export async function generateConversationSummary(
  messages: Message[],
  chatId: string
): Promise<string> {
  try {
    // Build conversation text
    const conversationText = messages
      .map((m) => `${m.sender}: ${m.content}`)
      .join('\n');

    // Generate summary with Gemini
    const { text: summaryText } = await generateText({
      model: google('gemini-1.5-flash-latest'),
      prompt: `Summarize the following conversation concisely in 200-300 words. Focus on key topics, decisions, and action items:\n\n${conversationText}`,
    });

    return summaryText;
  } catch (error) {
    console.error('Failed to generate summary:', error);
    throw error;
  }
}

/**
 * Save summary to Supermemory
 */
export async function saveSummaryToMemory(
  summary: string,
  chatId: string,
  userId: string,
  messageCount: number,
  dateRange: { start: string; end: string }
): Promise<void> {
  try {
    await fetch('/api/summaries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chatId,
        messages: [
          {
            sender: 'Summary',
            content: summary,
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });
  } catch (error) {
    console.error('Failed to save summary:', error);
  }
}

/**
 * Auto-generate summary after N messages
 */
export function shouldGenerateSummary(messageCount: number): boolean {
  // Generate summary every 10 messages
  return messageCount > 0 && messageCount % 10 === 0;
}
