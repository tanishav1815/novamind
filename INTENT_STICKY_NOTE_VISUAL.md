# 📌 Intent Sticky Note - Quick Visual Guide

## What You'll See

When you send a message with an intent, a floating sticky note appears:

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 🛒 SHOPPING           ✕      ┃  ← Category with icon
┃ 85% match                    ┃  ← Confidence score
┃                              ┃
┃ I need to buy groceries      ┃  ← Your message
┃ this weekend                 ┃
┃                              ┃
┃ 14:35:22               📌    ┃  ← Time & pin decoration
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

Bottom-right corner, with slight rotation
Auto-dismisses in 8 seconds
Click X to dismiss manually
```

---

## Examples by Category

### 🛒 Shopping Intent
```
┌─────────────────────────┐
│ 🛒 SHOPPING       ✕     │
│ 85% match               │
│                         │
│ I need to buy milk      │
│ and bread               │
│                         │
│ 09:30:15            📌  │
└─────────────────────────┘
```

### 💬 Communication Intent
```
┌─────────────────────────┐
│ 💬 COMMUNICATION  ✕     │
│ 80% match               │
│                         │
│ Let me call my mom       │
│ tonight                 │
│                         │
│ 09:31:45            📌  │
└─────────────────────────┘
```

### 💼 Work Intent
```
┌─────────────────────────┐
│ 💼 WORK          ✕      │
│ 90% match               │
│                         │
│ Submit the project      │
│ report by Friday        │
│                         │
│ 10:00:30            📌  │
└─────────────────────────┘
```

### 🚨 Urgent Intent
```
┌─────────────────────────┐
│ 🚨 URGENT         ✕     │
│ 95% match               │
│                         │
│ ASAP: Fix the bug       │
│ before launch           │
│                         │
│ 10:15:22            📌  │
└─────────────────────────┘
```

---

## Confidence Colors

### 🟢 High Confidence (80%+)
```
┌──────────────────────┐
│ 🛒 SHOPPING    ✕    │
│ 🟢 85% match         │  ← Green
│ I need groceries     │
└──────────────────────┘
```

### 🟡 Medium Confidence (60-80%)
```
┌──────────────────────┐
│ 💪 FITNESS     ✕    │
│ 🟡 75% match         │  ← Yellow
│ Go to the gym        │
└──────────────────────┘
```

### ⚫ Low Confidence (<60%)
```
┌──────────────────────┐
│ 📝 PERSONAL    ✕    │
│ ⚫ 45% match         │  ← Gray
│ I should remember    │
└──────────────────────┘
```

---

## Animations

### 1️⃣ Appears (Bounce Pop-in)
```
Start:  Small, low opacity, down
         ↓ (400ms bounce animation)
End:    Full size, opaque, up position
```

### 2️⃣ Visible (8 seconds)
```
⏱️  0-8s: Sticky note visible
At 8s:   Starts to fade
```

### 3️⃣ Disappears (Fade Out)
```
Start:  Full visibility
         ↓ (300ms fade animation)
End:    Invisible, removed from DOM
```

---

## Location

### Default Position: Bottom-Right
```
┌──────────────────────────────────────┐
│                                      │  Top
│                                      │
│                                      │
│                                      │
│                                      │
│                                      │
│                    ┌──────────────┐  │
│                    │ 🛒 SHOPPING  │  │ Bottom-Right
│                    │ 85% match    │  │
│                    │ Buy groceries│  │
│                    │ 09:30:15   📌 │  │
│                    └──────────────┘  │
└──────────────────────────────────────┘
```

### Customizable Positions
- **Bottom-Right** (default) ← Best for Zoom/meetings
- **Bottom-Left** ← Alternative
- **Top-Right** ← For more visible space
- **Top-Left** ← For note-takers

---

## Interaction

### Auto-Dismiss (Default)
```
Appears → 8 seconds → Fades out automatically
```

### Manual Dismiss
```
Click the X button → Immediately disappears
```

### Click Anywhere Else
```
Sticky note stays until X or auto-dismiss
(Does not dismiss on click outside)
```

---

## Perfect Use Cases

### 📹 During Zoom/Teams Call
```
Colleague: "Can you handle the Q2 budget?"
You type: "I can prepare the Q2 budget report"
         ↓
📌 Sticky note pops up (bottom-right)
   showing: 💼 WORK - 85% match
         ↓
You keep watching meeting
Sticky note auto-disappears
All intents also saved to sidebar
```

### 📚 During Online Class
```
Professor: "Read chapter 3 by Wednesday"
You type: "Need to read chapter 3"
         ↓
📌 Sticky note appears
   showing: 📚 LEARNING - 80% match
         ↓
You continue taking notes
Later: All tasks in Intent Inbox
```

### 📝 Note-Taking Session
```
Your notes: "Talk to HR about benefits"
         ↓
📌 Sticky note shows
   💬 COMMUNICATION - 78% match
         ↓
You see visual reminder
Task saved to Inbox
Can resume note-taking
```

---

## Comparison: Before vs After

### Before (No Sticky Notes)
```
You: "I need to buy groceries"
AI: "Sure, I'll help you with that"
You: Continue chatting...
    (Intent goes to Inbox, not visible)
```

### After (With Sticky Notes)
```
You: "I need to buy groceries"
     ↓
📌 STICKY NOTE APPEARS (visual feedback!)
   🛒 SHOPPING - 85%
   "I need to buy groceries"
     ↓
You see it immediately
(Intent also saved to Inbox)
     ↓
Auto-dismisses in 8 seconds
You continue chatting
```

---

## Category Icons & Colors

| Category | Icon | Color | Example |
|----------|------|-------|---------|
| Shopping | 🛒 | Blue | "Buy milk" |
| Fitness | 💪 | Green | "Go to gym" |
| Communication | 💬 | Purple | "Call mom" |
| Work | 💼 | Indigo | "Submit report" |
| Personal | 📝 | Rose | "Remember to..." |
| Urgent | 🚨 | Red | "ASAP: Fix bug" |
| Event | 🎉 | Pink | "Party tonight" |
| Learning | 📚 | Cyan | "Study chapter 3" |
| Lost Item | 🔍 | Orange | "Find my keys" |
| General | ⭐ | Yellow | Fallback |

---

## Timeline Example

```
09:30:00  You: "I need to buy groceries"
          📌 Sticky note appears (pop animation)
          Shows: 🛒 SHOPPING 85%

09:30:05  You: Continue typing next message
          Sticky note still visible

09:30:08  Sticky note still visible
          (or dismiss with X)

09:31:00  (8 seconds passed)
          Sticky note fades out (exit animation)
          Intent still in Inbox sidebar

Next time you look at Intent Inbox:
  → See all your detected intents
  → Can mark complete, pin, etc.
```

---

## Customization Options

### Duration
```
Default: 8 seconds
Change to: 5 seconds (quicker)
           10 seconds (longer view)
           Infinite (manual only)
```

### Position
```
Default: bottom-right
Change to: bottom-left, top-right, top-left
```

### Size
```
Default: w-64 (medium)
Change to: w-56 (small), w-80 (large)
```

### Rotation
```
Default: -2 degrees (subtle)
Change to: 0 (straight) or -5 (more tilted)
```

See `INTENT_STICKY_NOTE_GUIDE.md` for code examples!

---

## When Sticky Notes Appear

✅ Every message with detected intent
✅ During Zoom/Teams (stays on top)
✅ While taking notes
✅ During brainstorming
✅ In any text input scenario

❌ No sticky notes when:
- No intent detected
- Very low confidence (<45%)
- Chat disabled

---

## Perfect for Meetings!

```
🎯 Why it's great for Zoom/Teams:

1. Doesn't block video/content
   (Bottom-right corner, small size)

2. Non-intrusive
   (Auto-dismisses after 8s)

3. Visual feedback
   (See what system understood)

4. Keep talking
   (Doesn't interrupt flow)

5. All saved
   (Intent Inbox captures everything)

6. Color-coded
   (Quick category identification)
```

---

## Summary

📌 **Visual sticky note appears in bottom-right**
⏱️ **Auto-dismisses after 8 seconds**
🎨 **Color-coded by category with emojis**
✨ **Smooth animations (pop-in, fade-out)**
💼 **Perfect for meetings and note-taking**
📱 **Mobile responsive**
🚀 **Zero configuration needed**

**Just start chatting and watch sticky notes appear!** ✨
