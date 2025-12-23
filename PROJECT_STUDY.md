# NovaMind Project Comprehensive Study Guide

## 🎯 Project Overview

**NovaMind** is a Next.js 16 AI Chat application with TypeScript, built on the Vercel AI SDK v5. It's a multi-conversation chat platform with memory graphs, artifacts (documents), and advanced message handling.

**Key Tech Stack:**

- **Framework**: Next.js 16 + React 19
- **Language**: TypeScript (strict mode)
- **AI/ML**: Vercel AI SDK v5, Anthropic (Claude), XAI (Grok)
- **Database**: PostgreSQL via Drizzle ORM
- **Auth**: NextAuth v5 beta (Credentials-based with guest mode)
- **Styling**: Tailwind CSS + Radix UI components
- **Editor**: Tiptap (rich text)
- **State**: SWR for data fetching, React hooks for local state
- **UI Animations**: Framer Motion

---

## 📁 Project Structure

```
novamind/
├── app/
│   ├── (auth)/                 # Authentication routes
│   │   ├── auth.ts             # NextAuth config
│   │   ├── auth.config.ts       # Auth settings
│   │   ├── api/                 # Auth API routes
│   │   ├── login/               # Login page
│   │   └── register/            # Register page
│   ├── (chat)/                 # Chat routes
│   │   ├── layout.tsx           # Chat layout (loads Pyodide)
│   │   ├── page.tsx             # Main chat page
│   │   └── actions.ts           # Chat server actions
│   ├── layout.tsx               # Root layout
│   └── globals.css              # Global styles
├── components/                  # React components
│   ├── ui/                      # Radix UI components (button, dialog, etc.)
│   ├── chat.tsx                 # Main Chat component (AI SDK wrapper)
│   ├── messages.tsx             # Message display component
│   ├── message-input.tsx        # Message input with editor
│   ├── multimodal-input.tsx     # Multi-file/attachment input
│   ├── app.tsx                  # App orchestrator (legacy conversations)
│   ├── artifact.tsx             # Artifact/document editor
│   ├── app-sidebar.tsx          # Main sidebar
│   └── [other components]
├── lib/
│   ├── ai/
│   │   ├── models.ts            # Chat model definitions
│   │   ├── providers.ts         # AI provider setup (Anthropic, XAI)
│   │   ├── prompts.ts           # System prompts
│   │   └── tools/               # AI tools
│   ├── db/
│   │   ├── schema.ts            # Drizzle ORM schema
│   │   ├── queries.ts           # Database functions
│   │   ├── utils.ts             # Password hashing
│   │   └── migrate.ts           # Migration scripts
│   ├── types.ts                 # Custom types (DataPart, etc.)
│   ├── utils.ts                 # Utilities (cn, fetcher, UUID)
│   ├── constants.ts             # App constants
│   ├── contacts.ts              # Contact data
│   ├── errors.ts                # Error handling
│   ├── intentExtractor.ts       # Intent detection
│   ├── message-queue.ts         # Message queuing
│   └── sound-effects.ts         # Audio effects
├── hooks/
│   ├── use-messages.tsx         # Message scroll handling
│   ├── use-artifact.ts          # Artifact state (SWR-based)
│   ├── use-chat-visibility.ts   # Chat visibility state
│   ├── use-auto-resume.ts       # Stream resumption
│   ├── use-mobile.tsx           # Mobile detection
│   ├── use-scroll-to-bottom.tsx # Auto-scroll hook
│   └── use-toast.ts             # Toast notifications
├── types/
│   └── index.ts                 # App types (Message, Conversation, Reaction, etc.)
├── data/
│   ├── initial-conversations.ts # Initial chat setup
│   └── initial-contacts.ts      # Contact data
├── public/                       # Static assets
│   ├── images/
│   ├── message-bubbles/
│   └── reactions/
├── tailwind.config.ts           # Tailwind config
├── tsconfig.json                # TypeScript config
├── next.config.ts               # Next.js config
├── package.json                 # Dependencies
└── [other configs]
```

---

## 🔐 Authentication System

**File**: `app/(auth)/auth.ts`

### Two Authentication Providers:

1. **Credentials (Regular Users)**

   - Email + Password login/registration
   - Passwords hashed with `bcrypt-ts`
   - Database query: `getUser(email)`

2. **Guest Mode**
   - ID: `'guest'` (provider ID)
   - Auto-generates guest user with UUID email: `guest-{timestamp}`
   - No password required

### User Type:

```typescript
type UserType = "guest" | "regular";

interface Session {
  user: {
    id: string;
    email: string;
    type: UserType;
  };
}
```

### Key Functions:

- `getUser(email)` - Fetch user by email
- `createUser(email, password)` - Register new user
- `createGuestUser()` - Create temporary guest account

---

## 🗄️ Database Schema (Drizzle ORM + PostgreSQL)

### Main Tables:

**User**

```typescript
{
  id: uuid(PK);
  email: varchar(64) - unique;
  password: varchar(64) - hashed;
}
```

**Chat**

```typescript
{
  id: uuid (PK)
  createdAt: timestamp
  title: text
  userId: uuid (FK → User)
  visibility: 'public' | 'private'
}
```

**Message_v2** (current, v1 is deprecated)

```typescript
{
  id: uuid (PK)
  chatId: uuid (FK → Chat)
  role: 'user' | 'assistant'
  parts: json - [{type: 'text', text: '...'}, ...]
  attachments: json - [{url, name, contentType}, ...]
  createdAt: timestamp
}
```

**Vote_v2**

```typescript
{
  chatId: uuid (FK → Chat)
  messageId: uuid (FK → Message_v2)
  isUpvoted: boolean
  PK: (chatId, messageId)
}
```

**Document** (for artifacts)

```typescript
{
  id: uuid
  createdAt: timestamp
  title: text
  content: text
  kind: 'text' | 'code' | 'image' | 'sheet'
  userId: uuid (FK → User)
  PK: (id, createdAt)
}
```

**Stream** (for streaming operations)

```typescript
{
  id: uuid (PK)
  chatId: uuid (FK → Chat)
  createdAt: timestamp
}
```

### Key Query Functions:

- `getUser(email)` - Get user account
- `saveChat({id, userId, title, visibility})` - Create/update chat
- `getChatById(id)` - Fetch chat with metadata
- `saveChatMessage({chatId, message})` - Store message
- `getMessages({chatId})` - Get all chat messages

---

## 🤖 AI/ML Configuration

**Files**: `lib/ai/models.ts`, `lib/ai/providers.ts`, `lib/ai/prompts.ts`

### Available Models:

1. **chat-model** - Primary Claude 3.7 Sonnet (Anthropic)
2. **chat-model-reasoning** - Extended thinking Claude model
3. **title-model** - For auto-generating chat titles
4. **artifact-model** - XAI Grok-2 (for artifacts), falls back to Claude

### Provider Setup:

```typescript
export const myProvider = (user?: string) => {
  return customProvider({
    languageModels: {
      'chat-model': createAnthropic(...).languageModel('claude-3-7-sonnet-latest'),
      'chat-model-reasoning': createAnthropic(...).languageModel(...),
      // ... other models
    }
  });
};
```

### Environment Variables Required:

- `ANTHROPIC_API_KEY` - Claude API key
- `XAI_API_KEY` - Grok API key (optional, falls back to Claude)
- `POSTGRES_URL` - Database connection
- `SUPERMEMORY_API_KEY` - Memory system key
- `NEXTAUTH_SECRET` - Auth secret
- `NEXTAUTH_URL` - Auth callback URL

---

## 🎨 Component Architecture

### Main Component Hierarchy:

```
RootLayout (app/layout.tsx)
  ├── SessionProvider (NextAuth)
  ├── ThemeProvider (next-themes)
  ├── TooltipProvider (Radix)
  └── Toaster (Sonner)

ChatPage (app/(chat)/page.tsx)
  ├── AppSidebar
  │   ├── SidebarHistory (chat list)
  │   ├── SidebarUserNav
  │   └── SidebarToggle
  ├── App (legacy - orchestrator)
  │   ├── Sidebar (conversations)
  │   ├── ChatArea (messages)
  │   │   ├── ConversationHeader
  │   │   ├── Messages (with reactions)
  │   │   ├── MessageInput
  │   │   └── TypingBubble
  │   └── Nav
  └── IntentInbox (floating)

-- OR --

ChatPage (new approach using Chat component)
  └── Chat (Vercel AI SDK wrapper)
      ├── ChatHeader
      ├── Messages (displays UIMessage[])
      │   ├── PreviewMessage
      │   └── ThinkingMessage
      ├── MultimodalInput
      └── Artifact
          ├── ArtifactMessages
          ├── Toolbar
          └── TextEditor/CodeEditor
```

### Key Components:

**Chat.tsx** - Main AI chat wrapper

- Uses `useChat()` from Vercel AI SDK
- Manages input state, message sending, regeneration
- Props: `id`, `initialMessages`, `initialChatModel`, `initialVisibilityType`, `isReadonly`, `session`, `autoResume`
- Returns: Messages display + MultimodalInput

**Messages.tsx** - Message list display

- Props: `chatId`, `status`, `votes`, `messages`, `setMessages`, `regenerate`, `isReadonly`, `isArtifactVisible`
- Displays greeting if empty
- Handles message parts and split content
- Shows vote UI and message actions

**MultimodalInput.tsx** - Input with file attachments

- Props: `chatId`, `input`, `setInput`, `status`, `stop`, `attachments`, `setAttachments`, `messages`, `handleSubmit`
- File upload support
- Textarea with auto-height
- Send button with loading state

**Artifact.tsx** - Document editor/preview

- Props: `chatId`, `input`, `messages`, `votes`, etc.
- Display modes: code, text, image, sheet
- Edit and preview tabs
- Toolbar with actions

**App.tsx** - Legacy orchestrator (alternative to Chat)

- Manages conversations state locally
- ChatArea component for message display
- LocalStorage persistence
- Handles reactions, typing status

### UI Component Library (Radix + Tailwind):

Located in `components/ui/`:

- `button.tsx` - Button variants
- `dialog.tsx` - Modal dialogs
- `dropdown-menu.tsx` - Dropdown menus
- `popover.tsx` - Popover menus
- `select.tsx` - Select dropdowns
- `textarea.tsx` - Text input
- `tooltip.tsx` - Tooltips
- `sidebar.tsx` - Sidebar container
- [+ many more Radix components]

---

## 🎣 Custom Hooks

**useMessages({chatId, status})**

- Scroll to bottom handling
- Tracks if message was sent
- Returns: containerRef, endRef, scrollToBottom, onViewportEnter/Leave

**useArtifact()**

- SWR-based artifact state management
- Returns: {artifact, setArtifact, metadata, setMetadata}
- Artifact data stored in SWR cache (key: 'artifact')

**useArtifactSelector(selector)**

- Selector pattern for artifact state
- Usage: `useArtifactSelector(state => state.isVisible)`

**useChatVisibility({chatId, initialVisibilityType})**

- Manages chat public/private state
- Returns: {visibilityType, setVisibilityType}

**useAutoResume({autoResume, initialMessages, resumeStream, setMessages})**

- Resumes interrupted streams on page reload
- Uses stored stream state

**useScrollToBottom()**

- Auto-scroll detection and control
- Returns: containerRef, endRef, scrollToBottom(), isAtBottom

**useToast()**

- Sonner toast notifications
- Usage: `toast({type: 'error'|'success'|'info', description: '...'})`

**useMobile()**

- Media query hook for responsive design
- Returns: true if mobile view

---

## 🎨 Styling & Theme

**Tailwind Configuration** (`tailwind.config.ts`):

- Dark mode: class-based toggle
- Custom fonts: Space Grotesk (sans), JetBrains Mono (mono)
- Extended color palette with CSS variables
- Sidebar theme colors
- Chart colors for data visualization

**CSS Variables** (in `globals.css`):

```css
--background, --foreground
--primary, --secondary, --accent
--card, --popover, --border
--sidebar-background, --sidebar-foreground, --sidebar-primary
--radius (border radius)
```

**Animations**:

- Framer Motion for transitions
- Tailwind animate utilities
- Message appear animations with stagger

---

## 📊 Type Definitions

**Main Types** (`types/index.ts`):

```typescript
interface Message {
  id: string;
  content: string;
  htmlContent?: string;
  sender: "me" | "system" | string;
  timestamp: string;
  type?: "silenced";
  mentions?: { id; name }[];
  reactions?: Reaction[];
  attachments?: Attachment[];
  form?: MessageForm;
}

interface Conversation {
  id: string;
  name?: string;
  recipients: Recipient[];
  messages: Message[];
  lastMessageTime: string;
  unreadCount: number;
  pinned?: boolean;
  isTyping?: boolean;
  hideAlerts?: boolean;
  isDraft?: boolean;
}

interface Reaction {
  type: ReactionType; // 'heart'|'like'|'dislike'|'laugh'|'emphasize'|'question'
  sender: string;
  timestamp: string;
  splitIndex?: number;
}

interface Attachment {
  url: string;
  name: string;
  contentType: string;
}
```

**AI SDK Types** (from `ai` package):

```typescript
UIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  parts?: MessagePart[];
  toolInvocations?: ToolInvocation[];
}

MessagePart {
  type: 'text' | 'tool-result' | 'image' | 'file';
  text?: string;
  data?: unknown;
}
```

---

## 🚀 Common Patterns & Code Examples

### 1. Creating a New Chat Component

```typescript
"use client";

import { useChat } from "@ai-sdk/react";
import { Messages } from "@/components/messages";
import { MultimodalInput } from "@/components/multimodal-input";

export function MyChat({
  chatId,
  session,
}: {
  chatId: string;
  session: Session;
}) {
  const { messages, setMessages, sendMessage, status, stop } = useChat({
    id: chatId,
    messages: [],
    experimental_throttle: 100,
    transport: new DefaultChatTransport({
      api: "/api/chat",
      fetch: fetchWithErrorHandlers,
    }),
  });

  const [input, setInput] = useState("");

  return (
    <div className="flex flex-col h-screen">
      <Messages
        chatId={chatId}
        messages={messages}
        setMessages={setMessages}
        status={status}
        votes={undefined}
        regenerate={async () => {}}
        isReadonly={false}
        isArtifactVisible={false}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage({ text: input });
          setInput("");
        }}
      >
        <MultimodalInput
          chatId={chatId}
          input={input}
          setInput={setInput}
          handleSubmit={() => {}}
          status={status}
          stop={stop}
          attachments={[]}
          setAttachments={() => {}}
          messages={messages}
          setMessages={setMessages}
          append={() => {}}
          selectedVisibilityType="private"
        />
      </form>
    </div>
  );
}
```

### 2. Database Query Pattern

```typescript
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/queries";
import { chat, message } from "@/lib/db/schema";

export async function getChatMessages(chatId: string) {
  try {
    return await db.select().from(message).where(eq(message.chatId, chatId));
  } catch (error) {
    throw new ChatSDKError("bad_request:database", "Failed to fetch messages");
  }
}
```

### 3. Using useArtifact Hook

```typescript
import { useArtifact } from "@/hooks/use-artifact";

export function MyComponent() {
  const { artifact, setArtifact } = useArtifact();

  const updateArtifact = () => {
    setArtifact((current) => ({
      ...current,
      content: "new content",
      isVisible: true,
    }));
  };

  return <div>{artifact.content}</div>;
}
```

### 4. Styling with cn() Utility

```typescript
import { cn } from "@/lib/utils";

export function Button({ isActive }: { isActive: boolean }) {
  return (
    <button
      className={cn(
        "px-4 py-2 rounded-md",
        isActive && "bg-blue-500 text-white",
        !isActive && "bg-gray-200 text-gray-800"
      )}
    >
      Click me
    </button>
  );
}
```

### 5. Toast Notifications

```typescript
import { toast } from "@/components/toast";

export function MyComponent() {
  const handleError = () => {
    toast({
      type: "error",
      description: "Something went wrong!",
    });
  };

  return <button onClick={handleError}>Error</button>;
}
```

### 6. Fetch Data with SWR

```typescript
import useSWR from "swr";
import { fetcher } from "@/lib/utils";

export function MyComponent({ chatId }: { chatId: string }) {
  const { data: votes, isLoading } = useSWR(
    `/api/vote?chatId=${chatId}`,
    fetcher
  );

  if (isLoading) return <div>Loading...</div>;
  return <div>{votes?.length} votes</div>;
}
```

---

## 🔗 API Routes Structure

The project uses serverless API routes in `app/api/` directory:

### Expected Endpoints:

- `POST /api/chat` - Main chat endpoint (receives message, returns stream)
- `GET /api/vote?chatId={id}` - Fetch votes for chat
- `POST /api/vote` - Create/update vote
- `GET /api/document?id={id}` - Fetch document
- `POST /api/document` - Create/save document
- `POST /api/message` - Save chat message
- `DELETE /api/chat/{id}` - Delete chat
- Authentication endpoints in `app/(auth)/api/`

### API Request/Response Pattern:

```typescript
// Chat request body
{
  id: string;
  message: UIMessage;
  selectedChatModel: string;
  selectedVisibilityType: "public" | "private";
}

// Chat response (streaming)
// Returns Server-Sent Events (SSE) stream with message content
```

---

## 🔧 Utilities & Helpers

**lib/utils.ts**:

- `cn(...inputs)` - Merge Tailwind class names (clsx + tailwind-merge)
- `fetcher(url)` - SWR data fetcher with error handling
- `fetchWithErrorHandlers(url, init)` - Fetch with offline detection
- `getLocalStorage(key)` - Safe localStorage access
- `generateUUID()` - UUID generator (client-side)

**lib/constants.ts**:

- `isProductionEnvironment` - Env check
- `isDevelopmentEnvironment` - Dev check
- `isTestEnvironment` - Test check
- `DUMMY_PASSWORD` - Fallback password hash
- `guestRegex` - Guest email pattern

**lib/db/utils.ts**:

- `generateHashedPassword(password)` - Bcrypt hash
- `generateDummyPassword()` - Random dummy hash

**lib/contacts.ts**:

- `getUserContacts(userId)` - Fetch user contacts
- Contact management functions

**lib/intentExtractor.ts**:

- `extractIntentFromText(text)` - NLP intent detection
- Used for command parsing

**lib/sound-effects.ts**:

- `soundEffects.playSentSound()` - Play message sent sound
- `soundEffects.isEnabled()` - Check if sounds enabled

**lib/errors.ts**:

- Custom `ChatSDKError` class
- Error codes: `bad_request:database`, `offline:chat`, etc.

---

## ✨ Key Features

### 1. Real-time Chat with AI

- Streaming responses from Claude/Grok
- Message persistence to PostgreSQL
- Support for attachments (files, images)

### 2. Multi-turn Conversations

- Chat history stored per user
- Ability to regenerate responses
- Vote on message quality (upvote/downvote)

### 3. Rich Text Editing

- Tiptap editor for message composition
- Markdown rendering with remark/rehype
- Code syntax highlighting

### 4. Message Splitting

- Support for `<SPLIT>` tags in responses
- Multiple message parts rendered separately
- Reactions tracked per split part

### 5. Reactions System

- Types: heart, like, dislike, laugh, emphasize, question
- Popup menu on message hover
- Stored per message (tracked by messageId, splitIndex)

### 6. Artifact Editing

- Inline code/text/image editor
- Auto-save to database
- Toolbar with formatting options

### 7. Authentication

- Email/password login
- Guest mode (no account needed)
- Session management via NextAuth

### 8. Mobile Responsive

- Sidebar collapse on mobile
- Touch-friendly UI
- Responsive grid layouts

### 9. Dark Mode

- System preference detection
- Manual theme toggle
- Smooth transitions

### 10. Memory Graph

- Visual knowledge graph
- Integrate with Supermemory API
- Context-aware responses

---

## 🛠️ Development Workflow

### Environment Setup:

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Fill in: ANTHROPIC_API_KEY, POSTGRES_URL, NEXTAUTH_SECRET, etc.

# Generate DB migrations
npm run db:generate

# Run migrations
npm run db:migrate

# Start dev server
npm run dev
```

### Database Management:

```bash
npm run db:push      # Push schema to DB
npm run db:pull      # Pull remote schema
npm run db:studio    # Open Drizzle Studio GUI
npm run db:check     # Check schema consistency
```

### Building:

```bash
npm run build        # Production build
npm start            # Start production server
```

### Linting:

```bash
npm run lint         # Run linter
npm run lint:fix     # Fix issues
npm run format       # Format code
```

---

## 📝 Adding Features: Quick Reference

### Adding a New Message Type

1. Update `Message` interface in `types/index.ts`
2. Update `message` table schema in `lib/db/schema.ts`
3. Update `saveChatMessage` function in `lib/db/queries.ts`
4. Update message rendering in `components/message.tsx` or `components/messages.tsx`

### Adding a New AI Tool

1. Create tool definition in `lib/ai/tools/`
2. Register in `lib/ai/providers.ts` under language model
3. Handle tool response in message parts rendering

### Adding a UI Component

1. Create component in `components/` or `components/ui/` for reusable ones
2. Use Radix UI primitives and Tailwind CSS
3. Ensure TypeScript types are properly defined
4. Export from appropriate index/barrel file

### Adding an API Route

1. Create file in `app/api/route-name/route.ts`
2. Implement GET/POST/PUT handlers
3. Use database queries from `lib/db/queries.ts`
4. Return error codes from `lib/errors.ts`
5. Use `fetchWithErrorHandlers` in client components

### Adding a Database Query

1. Define/update schema in `lib/db/schema.ts`
2. Implement query function in `lib/db/queries.ts`
3. Mark with `'use server'` if server-side only
4. Wrap with error handling using `ChatSDKError`
5. Use in components via server actions or API routes

---

## 🎯 Best Practices Used

1. **Server Components by Default** - Client components only when needed (`'use client'`)
2. **Type Safety** - Strict TypeScript throughout
3. **Error Handling** - Centralized error codes and custom error class
4. **State Management** - SWR for server state, React hooks for local state
5. **Performance** - React.memo for expensive components, lazy loading with dynamic imports
6. **Accessibility** - Radix UI primitives (built-in a11y)
7. **Code Organization** - Clear separation of concerns (lib/, components/, hooks/)
8. **Environment Config** - Environment variables for sensitive data
9. **Database** - Drizzle ORM for type-safe database access
10. **CSS** - Utility-first Tailwind, CSS variables for theming

---

## 📚 Key Files for Understanding

**Critical Path for Feature Development**:

1. `types/index.ts` - Understand data structures
2. `lib/db/schema.ts` - Database schema
3. `components/chat.tsx` - Main chat component
4. `lib/ai/providers.ts` - AI configuration
5. `lib/db/queries.ts` - Database operations
6. `lib/utils.ts` - Common utilities
7. `tailwind.config.ts` - Styling system

**For UI Work**:

1. `components/ui/` - Base UI components
2. `tailwind.config.ts` - Theme configuration
3. `app/globals.css` - Global styles
4. Component files directly (e.g., `chat.tsx`, `messages.tsx`)

**For Backend/API**:

1. `app/api/` - API route handlers
2. `lib/db/schema.ts` - Database schema
3. `lib/db/queries.ts` - Query functions
4. `app/(auth)/auth.ts` - Authentication

---

## 🔍 Debugging Tips

1. **Check Environment Variables** - Most errors come from missing API keys
2. **Check Database Connection** - Verify `POSTGRES_URL` is correct
3. **Check Authentication** - Use `useSession()` to verify auth state
4. **Use React DevTools** - Inspect component props and state
5. **Check Browser Console** - Client-side errors and logs
6. **Check Terminal** - Server-side errors and debug logs
7. **Use SWR DevTools** - Monitor data fetching state
8. **Inspect Network Tab** - Check API request/response

---

## 📞 Ready for Feature Development!

You now have a complete understanding of:
✅ Project structure and file organization
✅ Component hierarchy and data flow
✅ Database schema and query patterns
✅ Authentication system
✅ AI/ML integration
✅ Styling and theming
✅ Type definitions
✅ Common patterns and best practices
✅ Development workflow

**You can now provide exact, error-free code for:**

- New UI components
- Database operations
- API routes
- Message handling features
- AI integration
- Authentication features
- Styling updates
- Any feature additions
