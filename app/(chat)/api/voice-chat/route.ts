import { NextRequest, NextResponse } from 'next/server';
import { google } from '@ai-sdk/google';
import { generateText } from 'ai';

/**
 * POST /api/voice-chat
 * Handle voice conversation messages
 */
export async function POST(req: NextRequest) {
  try {
    const { message, conversationHistory } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Missing message' },
        { status: 400 }
      );
    }

    // Build conversation context
    const messages = conversationHistory || [];
    messages.push({
      role: 'user',
      content: message,
    });

    // Generate AI response
    const { text } = await generateText({
      model: google('gemini-1.5-flash-latest'),
      messages: messages.map((m: any) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      })),
      system: 'You are a helpful AI assistant having a voice conversation. Keep responses concise and natural for speech (2-3 sentences max).',
    });

    return NextResponse.json({
      response: text,
      success: true,
    });
  } catch (error) {
    console.error('[VOICE_CHAT_ERROR]', error);
    return NextResponse.json(
      { error: 'Failed to generate response', response: 'I apologize, but I encountered an error. Please try again.' },
      { status: 500 }
    );
  }
}
