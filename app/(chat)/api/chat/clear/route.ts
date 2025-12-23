import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { message } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';


export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const chatId = searchParams.get('id');

  // 🔒 HARD GUARD — prevents UUID crash
  if (!chatId || chatId === 'undefined') {
    return NextResponse.json(
      { error: 'Missing or invalid chatId' },
      { status: 400 }
    );
  }

  try {
    await db
      .delete(message)
      .where(eq(message.chatId, chatId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[CHAT_CLEAR_ERROR]', error);
    return NextResponse.json(
      { error: 'Failed to clear chat' },
      { status: 500 }
    );
  }
}
