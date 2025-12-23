# 🚀 Intent System - Quick Start Guide

## What Is This?

A **Doorway Effect solver** for your hackathon project. When users have a conversation, the chatbot automatically detects their intentions (e.g., "I need to buy groceries") and keeps them in a persistent inbox so they never forget them when switching conversations.

---

## Setup (Already Done ✅)

1. ✅ Intent detection: `lib/intentExtractor.ts` 
2. ✅ API routes: `app/(chat)/api/intents/route.ts`
3. ✅ UI Component: `components/intent-inbox.tsx`
4. ✅ Message integration: `components/message-input.tsx`

---

## How to Use

### Display Intent Inbox in Your UI

Add this to any component where you want to show intents:

```tsx
import { IntentInbox } from '@/components/intent-inbox';

function MyComponent() {
  const conversationId = "some-conversation-id"; // from your state
  
  return (
    <div className="grid grid-cols-3 gap-4">
      {/* Chat area */}
      <div className="col-span-2">
        <ChatArea conversationId={conversationId} />
      </div>
      
      {/* Intent sidebar */}
      <div>
        <IntentInbox containerTag={conversationId} />
      </div>
    </div>
  );
}
```

---

## User Experience Flow

### 1. User sends message with intent
```
User: "I need to buy groceries this weekend"
      ↓
System detects: { text: "...", category: "shopping", confidence: 85% }
```

### 2. Intent appears in inbox automatically
```
Intent Inbox
├── 🛒 shopping (1)
│   └── "Buy groceries this weekend" ✓ 85%
```

### 3. User can manage intents
```
Click ✓ → Mark as done
Click 📌 → Pin to top
Click ☐ → Multi-select for batch actions
```

### 4. Intents persist across conversations
```
Chat 1: Set "Buy groceries" → Done
Chat 2: System still remembers "Buy groceries"
Chat 3: Can view all completed tasks with "✓ X" button
```

---

## Supported Intent Categories

| Category | Keywords | Icon |
|----------|----------|------|
| Shopping | buy, purchase, shop, grocer | 🛒 |
| Fitness | run, jog, exercise, workout, gym | 💪 |
| Lost Item | find, lost, missing, where is | 🔍 |
| Communication | meet, call, email, message, contact | 💬 |
| Event | go to, concert, event, movie, show, party | 🎉 |
| Work | work, project, deadline, submit, report | 💼 |
| Personal | remember, reminder, note, todo, task | 📝 |
| Urgent | urgent, asap, immediately, emergency | 🚨 |
| Learning | research, learn, study, read, course | 📚 |

---

## Testing Checklist

- [ ] Send message: "I need to buy milk"
  - Check: Intent appears in shopping category
  
- [ ] Send message: "Let me call my mom"
  - Check: Intent appears in communication category
  
- [ ] Hover over intent
  - Check: See ✓ and 📌 buttons appear
  
- [ ] Click ✓ button
  - Check: Intent grayed out and removed from active list
  
- [ ] Click "✓ X" button at top
  - Check: Completed intents appear
  
- [ ] Click 📌 button
  - Check: Intent moves to top with yellow highlight
  
- [ ] Refresh page
  - Check: Intents still there (persisted in Supermemory)

---

## Customization

### Change refresh interval
In `intent-inbox.tsx`, line ~80:
```typescript
// Currently: 10 seconds
const interval = setInterval(fetchIntents, 10000);

// Change to 5 seconds for more frequent updates
const interval = setInterval(fetchIntents, 5000);
```

### Add new intent category
In `lib/intentExtractor.ts`:
```typescript
const RULES: { match: RegExp; category: string }[] = [
  // ... existing rules
  { match: /budget|money|finance|spend/i, category: "finance" },
];
```

Then add to UI colors in `intent-inbox.tsx`:
```typescript
const CATEGORY_COLORS: Record<string, string> = {
  // ... existing colors
  finance: "bg-green-50 border-green-200",
};

const CATEGORY_ICONS: Record<string, string> = {
  // ... existing icons
  finance: "💰",
};
```

### Adjust confidence thresholds
In `intent-inbox.tsx`, component prop:
```tsx
// Default: 0.4 (shows all intents with 40%+ confidence)
<IntentInbox containerTag={conversationId} minConfidence={0.6} />
// Change to 0.6 to only show 60%+ confidence intents
```

---

## Troubleshooting

### Intents not appearing?
1. Check browser console for errors
2. Verify `containerTag` is being passed correctly
3. Check that `SUPERMEMORY_API_KEY` is set in `.env`
4. Look for `[INTENTS_POST_ERROR]` in server logs

### Confidence score seems wrong?
- Current: Rule-based keywords only
- Confidence increases if longer sentences (4+ words)
- Future: Can upgrade to AI-powered for semantic understanding

### Too many intents showing?
- Increase `minConfidence` prop: `minConfidence={0.7}`
- Or add more specific regex patterns to filter out false positives

---

## API Reference

### POST /api/intents - Create Intent
```typescript
await fetch("/api/intents", {
  method: "POST",
  body: JSON.stringify({
    intent: {
      originalText: "buy groceries",
      category: "shopping",
      confidence: 0.85
    },
    containerTag: "conversation-123",  // must be alphanumeric + hyphens/underscores
    chatId: "conversation-123",
    userEmail: "user@example.com"
  })
});
```

### GET /api/intents?containerTag=...
```typescript
const res = await fetch("/api/intents?containerTag=conversation-123");
const { intents } = await res.json();
// Returns: [{ id, text, category, confidence, status, pinned, createdAt }]
```

### PATCH /api/intents - Update Intent
```typescript
await fetch("/api/intents", {
  method: "PATCH",
  body: JSON.stringify({
    id: "intent-uuid",
    status: "done",      // "open" | "done"
    pinned: true,        // boolean
    dueAt: "2025-01-20"  // optional ISO date
  })
});
```

---

## What's Next?

### Phase 2: Smart Suggestions (Coming Soon)
```
User intent: "Buy groceries"
Suggestion: "Which store? Save time by using Amazon?"
```

### Phase 3: Reminders & Deadlines
```
"Buy groceries by Sunday"
UI shows: "Buy groceries ⏰ 2 days left"
```

### Phase 4: Context Awareness
```
Chat 1: Set "Plan vacation"
Chat 2: Auto-suggests "Want help planning that vacation?"
```

---

## Key Takeaways

✨ **What it solves**: Doorway effect - users forgetting their intentions when switching contexts

🎯 **How it works**: Auto-detects intents from messages → Shows in persistent inbox → Users complete tasks

🚀 **Status**: MVP ready for testing and feedback

📱 **Mobile friendly**: Responsive design works on all screen sizes

💾 **Persistent**: Uses Supermemory to keep intents even after page refresh

---

Need help? Check `INTENT_SYSTEM_MVP.md` for detailed documentation!
