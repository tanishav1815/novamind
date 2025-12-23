# 🧠 NovaMind - AI-Powered Conversational Assistant

An intelligent chat application with voice conversation capabilities, automatic summarization, and smart intent detection.

## ✨ Key Features

### 🎙️ Voice Conversation Mode
- **Hands-free AI chat** with real-time speech-to-text
- **Multi-speaker detection** with automatic speaker labeling
- **Voice responses** using text-to-speech
- **Auto-summarization** of voice conversations

### 💬 Smart Chat Interface
- Real-time messaging with AI
- Intent detection for tasks, reminders, and notes
- Dark mode support
- Responsive design for mobile and desktop

### 📝 Sticky Notes & Summaries
- **Smart sticky notes** with category detection
- **Expandable notes** to prevent overflow
- **Conversation summaries** (manual and automatic)
- Search and filter by category

### 👤 User Profile
- Theme toggle (light/dark)
- Sound effects toggle
- User settings management

## 🚀 Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   Create a `.env.local` file with:
   ```env
   GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
   DATABASE_URL=your_database_url
   SUPERMEMORY_API_KEY=your_supermemory_key
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎯 How to Use

### Voice Mode
1. Click the **pulsing purple-pink button** in the bottom-right corner
2. Start speaking when you see "Listening..."
3. AI responds with voice
4. Pause for 3 seconds to switch speakers (multi-speaker mode)
5. Click "End Conversation" to finish and auto-save summary

### Chat Mode
1. Type your message in the input field
2. AI detects intents (tasks, reminders, notes)
3. Save important items as sticky notes
4. Generate summaries manually with the summary button

### Sticky Notes
1. Click on any intent suggestion to save
2. View all notes in the "Sticky Notes" tab
3. Click "Show more" to expand long notes
4. Edit, delete, or mark as complete

## 🛠️ Tech Stack

- **Frontend**: Next.js, React, TypeScript, Tailwind CSS
- **AI**: Google Gemini API
- **Memory**: Supermemory.ai
- **Voice**: Web Speech API (STT/TTS)
- **Database**: PostgreSQL with Prisma

## 📦 Project Structure

```
novamind/
├── app/                    # Next.js app directory
│   └── (chat)/            # Chat routes and API
├── components/            # React components
│   ├── voice-mode.tsx    # Voice conversation UI
│   ├── sidebar.tsx       # Navigation sidebar
│   └── ...
├── hooks/                # Custom React hooks
│   └── useVoiceConversation.ts
├── lib/                  # Utilities and services
│   ├── conversationSummary.ts
│   └── supermemory.ts
└── prisma/              # Database schema
```

## 🎨 Design Highlights

- **Premium UI** with glassmorphism effects
- **Smooth animations** and transitions
- **Accessible** with ARIA labels and keyboard navigation
- **Responsive** design for all screen sizes

## 🔮 Future Enhancements

- [ ] Multi-language support
- [ ] Voice customization (pitch, speed, voice selection)
- [ ] Export conversations as PDF
- [ ] Calendar integration for reminders
- [ ] Collaborative conversations

## 📄 License

MIT License - feel free to use this project for your own purposes!

---

Built with ❤️ using Next.js and Google Gemini AI