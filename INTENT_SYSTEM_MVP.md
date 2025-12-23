# 🎯 Intent System MVP - Solving the Doorway Effect

## Overview

The **Doorway Effect** is a cognitive phenomenon where people forget their original intention when crossing a threshold (entering a new space/conversation). This MVP feature helps users maintain focus on their tasks by:

1. **Automatically detecting intents** from conversation (what the user wants to do)
2. **Persisting them visually** in an inbox so they never get forgotten
3. **Enabling task completion tracking** to create accountability
4. **Providing context** when switching between conversations

---

## Architecture

### Components

#### **IntentInbox** (`components/intent-inbox.tsx`)
- **Purpose**: Visual intent management UI with task tracking
- **Features**:
  - Categorized intent display (shopping, fitness, communication, etc.)
  - Pin important intents for persistent visibility
  - Checkbox-based multi-select for batch actions
  - Completion tracking with green checkmarks
  - Confidence badges (80%+ = high confidence)
  - Auto-refresh every 10 seconds
  - "Show done" toggle to review completed tasks
  - Real-time feedback with hover actions

**Usage**:
```tsx
<IntentInbox 
  containerTag="chat-123"
  minConfidence={0.4}
  onIntentClick={(intent) => {
    console.log('User clicked intent:', intent.text);
  }}
/>
```

### APIs

#### **POST /api/intents** - Store Intent
```typescript
// Request
{
  intent: {
    originalText: "I need to buy milk",
    category: "shopping",
    confidence: 0.85
  },
  containerTag: "chat-123",
  chatId: "uuid-here",
  userEmail: "user@example.com"
}

// Response
{ success: true }
```

**Triggered by**: `components/message-input.tsx` on every message send

#### **GET /api/intents?containerTag=...** - Fetch Intents
```typescript
// Response
{
  intents: [
    {
      id: "uuid",
      text: "Buy milk",
      category: "shopping",
      confidence: 0.85,
      status: "open|done",
      pinned: boolean,
      createdAt: "2025-01-15T10:30:00Z"
    }
  ]
}
```

**Auto-fetched by**: `IntentInbox` component every 10 seconds

#### **PATCH /api/intents** - Update Intent
```typescript
// Request
{
  id: "intent-uuid",
  status?: "open" | "done",
  pinned?: boolean,
  dueAt?: "2025-01-20T10:00:00Z"
}

// Response
{ success: true }
```

**Triggered by**: 
- User clicking checkmark → `completeIntent()`
- User clicking pin button → `togglePin()`
- Batch complete selected → `completeSelected()`

---

## Intent Extraction Engine

### Rule-Based Detection (`lib/intentExtractor.ts`)

```typescript
const RULES = [
  { match: /buy|purchase|shop/i, category: "shopping" },
  { match: /run|jog|exercise/i, category: "fitness" },
  { match: /find|lost|missing/i, category: "lost_item" },
  { match: /meet|call|email|message/i, category: "communication" },
  { match: /go to|concert|event|movie/i, category: "event" },
  { match: /work|project|deadline/i, category: "work" },
  { match: /remember|reminder|note|todo/i, category: "personal" },
  { match: /urgent|asap|emergency/i, category: "urgent" },
  { match: /research|learn|study/i, category: "learning" },
];
```

**How it works**:
1. User sends message: "Can you help me find my keys?"
2. `extractIntentFromText()` checks against rules
3. Matches `/find|lost|missing/i` → category: `lost_item`, confidence: 0.85
4. Intent sent to API → stored in Supermemory
5. UI fetches and displays immediately

**Confidence Scores**:
- **0.85+**: High confidence (rule matched)
- **0.60-0.65**: Medium confidence (sentence length heuristic)
- **0.45**: Low confidence (fallback)

### Future: AI-Powered Extraction

```typescript
export async function extractIntentWithAI(
  text: string,
  apiKey?: string
): Promise<ExtractedIntent | null> {
  // Will use Claude 3.5 Sonnet for semantic understanding
  // Example: "I should really organize my closet"
  // Rules catch: 0% match
  // AI catches: "organize closet" = personal category, 0.78 confidence
}
```

---

## Data Flow

### Sending a Message with Intent Detection

```
User types: "I need to buy groceries tomorrow"
    ↓
components/message-input.tsx
    ↓
extractIntentFromText(text, "text")
    ↓
Intent found: {
  originalText: "I need to buy groceries tomorrow",
  category: "shopping",
  confidence: 0.85
}
    ↓
POST /api/intents with intent + containerTag
    ↓
Supermemory stores in memories with metadata: {
  kind: "intent",
  category: "shopping",
  confidence: 0.85,
  status: "pending",
  chatId: "current-chat-id",
  userEmail: "user@example.com"
}
    ↓
IntentInbox auto-refreshes (every 10s)
    ↓
GET /api/intents?containerTag=...
    ↓
UI displays "Buy groceries" in shopping category
```

### Completing an Intent

```
User clicks ✓ on intent
    ↓
completeIntent(intentId)
    ↓
PATCH /api/intents { id, status: "done" }
    ↓
Supermemory updates metadata: { status: "done" }
    ↓
Local state updates: intent.status = "done"
    ↓
UI removes from active list (unless "Show done" enabled)
    ↓
Checkbox deselected, intent grayed out
```

---

## User Workflows

### Scenario 1: Quick Shopping List
1. User: "I need to buy milk, eggs, and bread"
2. System extracts one intent: "buy milk, eggs, and bread"
3. Category: shopping, confidence: 0.85
4. User sees it pinned in Intent Inbox
5. When done, clicks ✓ to mark complete
6. System records completion timestamp

### Scenario 2: Multi-Intent Message
1. User: "I should really call my mom and also submit that work report"
2. System extracts: 
   - Intent 1: "call my mom" (communication, 0.80)
   - Intent 2: "submit work report" (work, 0.85)
3. Both appear in inbox, work report pinned as higher confidence
4. User completes work report first
5. Reminder persists for mom call

### Scenario 3: Doorway Effect Prevention
1. User context-switches to new chat
2. Goes to Intent Inbox
3. **Sees**: "Remember to call mom" still pinned
4. Completes the task instead of forgetting
5. System updates status → UI reflects completion

---

## MVP Features Checklist

✅ **Intent Detection**
- Rule-based extraction from messages
- Multi-category support
- Confidence scoring

✅ **Intent Persistence**
- Store in Supermemory with metadata
- Per-user, per-chat scoping
- Deduplication by category + text

✅ **Intent Inbox UI**
- Categorized display with icons
- Pinning for important tasks
- Completion checkmarks
- Confidence badges
- Hover action buttons
- Collapsible categories

✅ **Task Management**
- Mark complete with ✓
- View completed tasks with toggle
- Multi-select for batch completion
- Pin/unpin priorities

✅ **Auto-Refresh**
- 10-second polling prevents stale data
- Real-time sync across sessions

---

## Future Enhancements

### Phase 2: Smart Suggestions
```typescript
// AI-powered next steps
"Buy groceries" → Suggests: "Where do you usually shop?"
"Call mom" → Suggests: "Set reminder for X time?"
```

### Phase 3: Context Persistence
```typescript
// Remember context across conversations
Chat 1: Set intent "Plan vacation"
Chat 2: System reminds "You wanted to plan vacation - need help?"
```

### Phase 4: Deadline & Reminders
```typescript
PATCH /api/intents {
  id: "intent-uuid",
  dueAt: "2025-01-20T10:00:00Z",
  reminderTime: "24h-before" // or "1h-before"
}

// UI shows countdown timers
"Buy groceries" ⏰ Due tomorrow
```

### Phase 5: ML Ranking
```typescript
// Prioritize intents based on:
// - Urgency keywords (urgent, asap, emergency)
// - Deadline proximity
// - User completion history
// - Time constraints (morning vs evening)
```

### Phase 6: Natural Language AI Extraction
```typescript
// Uses Claude for semantic understanding
"I'm thinking about reorganizing my life"
→ Detects multiple implicit intents:
  1. "reorganize life" (personal, 0.6)
  2. "reduce clutter" (personal, 0.5)
  3. "time management" (work, 0.4)
```

---

## Code Examples

### Using IntentInbox in Your Component

```tsx
import { IntentInbox } from '@/components/intent-inbox';
import { useState } from 'react';

export function ChatLayout({ chatId }: { chatId: string }) {
  const [focusedIntent, setFocusedIntent] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-3 gap-4">
      {/* Chat area */}
      <div className="col-span-2">
        <ChatArea chatId={chatId} />
      </div>

      {/* Intent sidebar */}
      <div>
        <IntentInbox
          containerTag={chatId}
          minConfidence={0.5}
          onIntentClick={(intent) => {
            setFocusedIntent(intent.id);
            // Could highlight or scroll to related messages
          }}
        />
      </div>
    </div>
  );
}
```

### Manually Triggering Intent Detection

```tsx
// In a custom component or action
import { extractIntentFromText } from '@/lib/intentExtractor';

function ManualIntentForm() {
  const handleSubmit = async (formData: FormData) => {
    const text = formData.get('intent') as string;
    const intent = extractIntentFromText(text, 'text');

    if (intent) {
      await fetch('/api/intents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent,
          containerTag: 'manual-entry',
          chatId: 'current-chat',
          userEmail: 'user@example.com'
        })
      });
    }
  };

  return (
    <form action={handleSubmit}>
      <input name="intent" placeholder="What do you want to do?" />
      <button type="submit">Add Intent</button>
    </form>
  );
}
```

---

## Testing the MVP

### 1. **Local Testing**
```bash
npm run dev
```

### 2. **Test Intent Detection**
Send messages in chat:
- "I need to buy groceries" → Should appear in shopping category
- "Let me call my mom" → Should appear in communication
- "I have a deadline tomorrow" → Should appear in work

### 3. **Test Persistence**
- Refresh page
- Intents should persist (fetched from Supermemory)
- Status should maintain (open/done)

### 4. **Test Multi-Select**
- Click checkboxes on multiple intents
- Click "Done (X)" button
- All selected should mark as complete

### 5. **Test Pin Feature**
- Click pin button on intent
- Should move to top with yellow background
- Refresh page → should persist

---

## Troubleshooting

### Intents not appearing?
1. Check browser console for fetch errors
2. Verify `containerTag` is being passed
3. Ensure Supermemory API key is set
4. Check that user email is in session

### Status not updating?
1. Verify PATCH response is 200
2. Check that intent ID is valid UUID
3. Ensure user owns the chat/intent

### Categories not recognized?
1. Check `RULES` in `intentExtractor.ts`
2. Add new regex pattern if needed
3. Increase confidence threshold in component

---

## Summary

This MVP solves the **doorway effect** by:

1. **Capturing** user intentions in real-time
2. **Displaying** them prominently in a persistent inbox
3. **Tracking** completion to create accountability
4. **Persisting** across conversations to prevent forgetting
5. **Allowing** context-sensitive switching with full task visibility

The foundation is in place for future AI enhancements, deadlines, reminders, and intelligent prioritization!

---

**Built with**: Next.js 16, React 19, Supermemory, TypeScript, Tailwind CSS
