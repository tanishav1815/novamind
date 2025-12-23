import { NextRequest, NextResponse } from "next/server";
import { Supermemory } from "supermemory";

/**
 * Supermemory client
 */
const supermemory = new Supermemory({
  apiKey: process.env.SUPERMEMORY_API_KEY!,
});

/* ======================================================
   POST /api/intents
   Store a detected intent (non-blocking)
====================================================== */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { intent, containerTag } = body;

    if (!intent || !containerTag || !intent.originalText) {
      return NextResponse.json(
        { error: "Missing intent or containerTag" },
        { status: 400 }
      );
    }

    await supermemory.memories.add({
  containerTag,
  content: intent.originalText,
  metadata: {
    kind: "intent",
    category: intent.category ?? "general",
    confidence: intent.confidence ?? 0,
    source: "chat",

    // 🔒 OWNERSHIP (critical)
    chatId: body.chatId,           // ← pass this from MessageInput
    userEmail: body.userEmail,     // ← session.user.email

    status: "pending",
    createdAt: new Date().toISOString(),
  },
});


    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[INTENTS_POST_ERROR]", err);
    return NextResponse.json(
      { error: "Failed to store intent" },
      { status: 500 }
    );
  }
}



/* ======================================================
   GET /api/intents?containerTag=...
   Fetch intents for Intent Inbox
====================================================== */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const containerTag = searchParams.get("containerTag");

    if (!containerTag) {
      // Returning empty array avoids UI breakage
      return NextResponse.json({ intents: [] });
    }

    const result = await supermemory.memories.list({
      containerTags: [containerTag],
      limit: 50,
      sort: "createdAt",
      order: "desc",
    });

    /**
     * metadata is typed as unknown in SDK,
     * so we must safely narrow it.
     */
    const intents = (result.memories as any[])
      .filter(
        (m) =>
          typeof m.metadata === "object" &&
          m.metadata !== null &&
          (m.metadata as any)?.kind === "intent"

      )
      .map((m) => {
  const meta = m.metadata as any;

  return {
    id: m.id,
    text: m.content ?? "",
    category: String(meta.category ?? "general"),
    confidence: Number(meta.confidence ?? 0),
    status: meta.status ?? "pending",
    dueAt: meta.dueAt ?? null,
    pinned: Boolean(meta.pinned),
    messageId: meta.messageId ?? null,
    createdAt: m.createdAt,
  };
});


    return NextResponse.json({ intents });
  } catch (err) {
    console.error("[INTENTS_GET_ERROR]", err);
    return NextResponse.json(
      { error: "Failed to fetch intents" },
      { status: 500 }
    );
  }
}
/* ======================================================
   PATCH /api/intents
   Update intent metadata (status, dueAt, pinned)
====================================================== */
export async function PATCH(req: NextRequest) {
  try {
    const { id, status, dueAt, pinned } = await req.json();

    if (!id) {
      return NextResponse.json(
        { error: "Missing intent id" },
        { status: 400 }
      );
    }

    await supermemory.memories.update(id, {
      metadata: {
        ...(status && { status }),
        ...(dueAt && { dueAt }),
        ...(typeof pinned === "boolean" && { pinned }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[INTENTS_PATCH_ERROR]", err);
    return NextResponse.json(
      { error: "Failed to update intent" },
      { status: 500 }
    );
  }
}
