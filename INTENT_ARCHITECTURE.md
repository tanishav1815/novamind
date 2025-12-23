# 🎯 Intent System - Visual Guide & Architecture

## UI Component Layout

```
┌─────────────────────────────────────┐
│     Intent Inbox                    │
│  🎯 Solve doorway effect       ✓ 5  │
├─────────────────────────────────────┤
│                                     │
│ 🛒 shopping (2)                  ▾  │
│ ├─ [☐] Buy groceries      85%     │
│ │      🛒 Dec 23       ✓ 📌      │
│ └─ [☐] Shop for clothes  45%     │
│      👕 Dec 23       ✓ 📌      │
│                                     │
│ 💬 communication (1)             ▾  │
│ ├─ [☐] Call mom          80%     │
│      📱 Dec 23       ✓ 📌      │
│                                     │
│ 💼 work (1)                      ▾  │
│ ├─ [☐] Submit report     90%     │
│      📄 Dec 23       ✓ 📌      │
│                                     │
├─────────────────────────────────────┤
│ 💡 Tip: Pin important intents... ↻  │
└─────────────────────────────────────┘
```

### Elements Breakdown

| Part | Component | Function |
|------|-----------|----------|
| 🎯 | Icon | Category indicator |
| Category Name | Text | Grouping label |
| (2) | Count | Items in category |
| ▾/▸ | Toggle | Collapse/expand |
| ☐ | Checkbox | Multi-select |
| Text | Intent | The actual task |
| %  | Badge | Confidence score |
| 📅 | Date | Creation date |
| ✓ | Button | Mark complete |
| 📌 | Button | Pin/unpin |

---

## Color & Icon System

### Category Colors (Tailwind)
```typescript
shopping:     bg-blue-50 border-blue-200      🛒
fitness:      bg-green-50 border-green-200    💪
lost_item:    bg-orange-50 border-orange-200  🔍
communication: bg-purple-50 border-purple-200  💬
event:        bg-pink-50 border-pink-200      🎉
work:         bg-indigo-50 border-indigo-200  💼
personal:     bg-rose-50 border-rose-200      📝
urgent:       bg-red-50 border-red-200        🚨
learning:     bg-blue-50 border-blue-200      📚
general:      bg-zinc-50 border-zinc-200      ⭐
```

### Confidence Badge Colors
```
80%+ Confidence: bg-green-100  text-green-700  ✅
60-80% Conf:    bg-yellow-100 text-yellow-700 ⚠️
<60% Conf:      bg-gray-100   text-gray-700   ℹ️
```

### Action Buttons (Hover-Reveal)
```
✓ Complete    → Hover shows green button
📌 Pin/Unpin  → Yellow when pinned, gray when unpinned
☐ Checkbox    → Shows selection state
```

---

## Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    USER INTERACTION                         │
│                   (Chat Component)                          │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │   Message Input Component     │
        │  (message-input.tsx)          │
        │                               │
        │ • Detects intent from text    │
        │ • Creates intent object       │
        │ • POSTs to API                │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │   Intent Detection Engine     │
        │  (lib/intentExtractor.ts)     │
        │                               │
        │ Rule-based keyword matching   │
        │ Returns: {                    │
        │   originalText, category,     │
        │   confidence                  │
        │ }                             │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │   Backend API                 │
        │  (/api/intents/route.ts)      │
        │                               │
        │ POST   /api/intents           │
        │ GET    /api/intents?tag=...   │
        │ PATCH  /api/intents           │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │   Supermemory Backend         │
        │  (Cloud Storage)              │
        │                               │
        │ Stores intent metadata        │
        │ Handles deduplication         │
        │ Provides persistence          │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │   Intent Inbox Component      │
        │  (intent-inbox.tsx)           │
        │                               │
        │ • Fetches intents (10s poll)  │
        │ • Groups by category          │
        │ • Renders UI                  │
        │ • Handles user actions        │
        │ • Updates status              │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │   USER SEES IN SIDEBAR        │
        │   (Visual Inbox)              │
        └───────────────────────────────┘
```

---

## Intent Lifecycle

```
1. CREATION
   User: "I need to buy milk"
           ↓
   extractIntentFromText()
           ↓
   { originalText: "I need to buy milk"
     category: "shopping"
     confidence: 0.85 }

2. STORAGE
   POST /api/intents
           ↓
   Supermemory.memories.add({
     containerTag: conversationId
     content: "I need to buy milk"
     metadata: {
       kind: "intent"
       category: "shopping"
       confidence: 0.85
       status: "pending"
       createdAt: ISO_DATE
     }
   })

3. DISPLAY
   GET /api/intents?containerTag=...
           ↓
   Filter by kind="intent"
   Group by category
   Sort by confidence
   Render in UI
   
4. INTERACTION
   User clicks:
   ✓ → PATCH status="done"
   📌 → PATCH pinned=true
   ☐ → Select for batch ops
   Done (X) → Batch PATCH

5. COMPLETION
   Status updated in Supermemory
   Local state updates
   UI removes/grays out intent
   Visual feedback shown
```

---

## State Management

### Component State (IntentInbox)
```typescript
intents: IntentItem[]              // All fetched intents
collapsed: Record<string, bool>    // Which categories open/closed
selected: Set<string>              // Multi-select checkboxes
loading: boolean                   // Fetch in progress
showDone: boolean                  // Show completed toggle
```

### Computed State (useMemo)
```typescript
deduped: IntentItem[]              // Remove duplicates
grouped: Record<string, IntentItem[]>  // Group by category
// Automatically recalculate when deps change
```

### Async Operations
```typescript
fetchIntents()                     // GET /api/intents
completeIntent(id)                 // PATCH status="done"
togglePin(id)                      // PATCH pinned={!pinned}
completeSelected()                 // Batch PATCH
```

---

## Message Flow Example

### Scenario: User wants to buy groceries

```
TIME: User sends "I need to buy groceries"
┌────────────────────────────────────────────────┐
│ Chat Component                                 │
│ message: "I need to buy groceries"            │
└────────────────┬────────────────────────────────┘
                 │
                 ▼ handleSend() called
┌────────────────────────────────────────────────┐
│ MessageInput Component                         │
│ Extracts intent in parallel                   │
│ Does NOT block chat send                      │
└────────────────┬────────────────────────────────┘
                 │
      ┌──────────┴──────────┐
      │                     │
      ▼                     ▼
  Chat API          Intent Detection
  Send message      extractIntentFromText()
  To Anthropic      Returns: {
                      originalText: "I need to..."
                      category: "shopping"
                      confidence: 0.85
                    }
      │                     │
      │                     ▼
      │            POST /api/intents
      │            Supermemory stores
      │
      ▼
   User sees
   AI response
   immediately
   (no wait for
    intent API)


TIME: +1 second
┌────────────────────────────────────────────────┐
│ IntentInbox auto-refresh (10s interval)       │
│ Fetches latest intents                        │
└────────────────┬────────────────────────────────┘
                 │
                 ▼ GET /api/intents
                 │
                 ▼
┌────────────────────────────────────────────────┐
│ New intent appears in sidebar                 │
│                                                │
│ 🛒 shopping (1)                               │
│   └─ "I need to buy groceries" 85%           │
└────────────────────────────────────────────────┘


TIME: User clicks ✓
┌────────────────────────────────────────────────┐
│ completeIntent(id)                            │
│ PATCH /api/intents { status: "done" }        │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────┐
│ Supermemory updates metadata                  │
│ status: "done"                                │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────┐
│ IntentInbox hides from active list            │
│ Can be viewed with "✓ 1" toggle               │
└────────────────────────────────────────────────┘
```

---

## Error Handling

```
Intent Detection
      ↓
Try extract intent
      │
      ├─ Success → Create intent object
      │              ↓
      │         Fetch /api/intents
      │              ↓
      │         ├─ Success → Store in state
      │         └─ Error → Log, continue chat
      │
      └─ Catch → Continue (never block chat)


Display Intents
      ↓
Fetch from API
      ├─ Success → Parse, deduplicate, group
      │            Display in UI
      └─ Error → Show "No intents" state
                 Continue polling


User Action (mark done, pin, etc)
      ↓
PATCH /api/intents
      ├─ Success → Update local state
      │            Show feedback
      └─ Error → Log error
                 Don't update UI
                 Allow retry
```

---

## Performance Optimization

### What We Do
- ✅ Memoize grouped/sorted intents (useMemo)
- ✅ Non-blocking intent creation
- ✅ Batch API calls (10s intervals, not every message)
- ✅ Efficient deduplication (Map-based)
- ✅ Controlled re-renders (dependency arrays)

### What We Could Do
- Virtualize long lists (if 100+ intents)
- Debounce user input
- Cache API responses
- Lazy load completed intents
- WebSocket for real-time sync

---

## Security & Privacy

### How Data is Protected
```
User Email    → Stored in intent metadata
              → Used for ownership tracking
              → Not exposed in UI

containerTag  → conversationId (no PII)
              → Scopes intents to conversation
              → Prevents cross-user leakage

Status        → User-owned, PATCH only
              → Can't modify other users' intents
              → API validates ownership
```

### What's Missing
- Input sanitization (SQL injection N/A - MongoDB)
- XSS prevention (React/JSX handles)
- CSRF tokens (Next.js middleware handles)
- Rate limiting (could add to API)
- Audit logging (could enhance)

---

## Metrics We Could Track

```typescript
// Future analytics
{
  intentCreated: { category, confidence, userId },
  intentCompleted: { intentId, timeToComplete, userId },
  intentAbandoned: { intentId, abandonedAfter, userId },
  uiInteraction: { action, category, userId },
  apiLatency: { endpoint, latency_ms },
}

// Could show in dashboard:
- Most created categories
- Average completion rate
- Time to completion
- User engagement
```

---

**This guide provides complete visibility into the Intent System architecture and how all pieces fit together.**
