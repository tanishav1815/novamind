import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/app/(auth)/auth';
import { Supermemory } from 'supermemory';
import { google } from '@ai-sdk/google';
import { generateText } from 'ai';

const supermemory = new Supermemory({
  apiKey: process.env.SUPERMEMORY_API_KEY!,
});

/**
 * POST /api/summaries
 * Generate a summary from conversation messages
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { chatId, messages } = await req.json();

    if (!chatId || !messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Missing chatId or messages' },
        { status: 400 }
      );
    }

    // Build conversation text
    const conversationText = messages
      .map((m: any) => `${m.sender === 'me' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n');

    // Generate summary with Claude
    const { text: summaryText } = await generateText({
      model: google('gemini-1.5-flash-latest'),
      prompt: `Summarize the following conversation concisely in 200-300 words. Focus on key topics, decisions, and action items:\n\n${conversationText}`,
    });

    // Store in Supermemory
    const result = await supermemory.memories.add({
  containerTag: session.user.id,
  content: summaryText,
  metadata: {
    kind: 'summary',
    chatId,
    messageCount: messages.length,
    dateRangeStart:
      messages[0]?.timestamp || new Date().toISOString(),
    dateRangeEnd:
      messages[messages.length - 1]?.timestamp || new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
});


    return NextResponse.json({
      id: result.id,
      content: summaryText,
      chatId,
      messageCount: messages.length,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[SUMMARIES_POST_ERROR]', error);
    return NextResponse.json(
      { error: 'Failed to generate summary' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/summaries?containerTag=...
 * Retrieve all summaries for a user
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const containerTag = searchParams.get('containerTag') || session.user.id;

    // Fetch summaries from Supermemory
    const result = await supermemory.memories.list({
      containerTags: [containerTag],
      limit: 100,
      sort: 'createdAt',
      order: 'desc',
    });

    // Filter for summaries only
    const summaries = (result.memories as any[])
      .filter(
        (m) =>
          typeof m.metadata === 'object' &&
          m.metadata !== null &&
          (m.metadata as any)?.kind === 'summary'
      )
      .map((m) => {
        const meta = m.metadata as any;
        return {
          id: m.id,
          content: m.content ?? '',
          chatId: meta.chatId ?? null,
          messageCount: meta.messageCount ?? 0,
          dateRange: meta.dateRange ?? null,
          createdAt: meta.createdAt || m.createdAt,
        };
      });

    return NextResponse.json({ summaries });
  } catch (error) {
    console.error('[SUMMARIES_GET_ERROR]', error);
    return NextResponse.json(
      { error: 'Failed to fetch summaries' },
      { status: 500 }
    );
  }
}
