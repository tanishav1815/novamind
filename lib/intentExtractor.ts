// lib/intentExtractor.ts

export type ExtractedIntent = {
  originalText: string;
  category: string;
  confidence: number;
};

/**
 * Intent Indicators - Carrier phrases that signal user intent
 * Based on comprehensive intent pattern analysis
 */
const INTENT_INDICATORS = {
  // 1. Desire / Need (High Priority)
  desire: /\b(i need to|i want to|i have to|i'd like to|i would like to|i'm looking to|i am trying to|i want you to|make sure to|please help me|can you|could you|will you)\b/i,
  
  // 2. Intent / Plan (Future Action)
  plan: /\b(i'm going to|i plan to|i'm thinking of|i'll just|i will|let's|let us|i'm gonna|i wanna|i'm fixing to|i aim to)\b/i,
  
  // 3. Permission / Request (Polite)
  permission: /\b(can i|may i|could i|is it possible to|am i allowed to|let me|allow me to|do you mind if i|would it be okay if)\b/i,
  
  // 4. Acquisition / Retrieval
  acquisition: /\b(let me get|let me grab|i'll take|give me|pass me|show me|fetch me|bring me|where can i find|how do i get)\b/i,
  
  // 5. Preference / Wish
  preference: /\b(i would love to|i'd love to|i wish to|i prefer to|it would be great if|ideally, i want|i'm interested in|i'm keen on)\b/i,
  
  // 6. Troubleshooting / Confusion
  troubleshooting: /\b(i can't seem to|i'm having trouble with|i'm stuck on|how do i|why won't it|i don't know how to|it's not letting me)\b/i,
  
  // 7. Command / Direct (Low Context)
  command: /\b(turn on|turn off|set a|set the|play|stop|pause|call|remind me to|schedule|book|order|cancel|delete|create|make)\b/i,
};

/**
 * Action Categories - What the user wants to do
 */
const ACTION_CATEGORIES: { match: RegExp; category: string; requiresIndicator?: boolean }[] = [
  // Shopping & Purchases
  { 
    match: /\b(buy|purchase|shop|order|get)\b.*(groceries?|milk|bread|food|items?|stuff|things?)\b/i, 
    category: "shopping",
    requiresIndicator: true 
  },
  
  // Fitness & Activities
  { 
    match: /\b(run|jog|exercise|workout|gym|swim|walk|hike|bike)\b/i, 
    category: "fitness",
    requiresIndicator: true 
  },
  
  // Reminders & Tasks
  { 
    match: /\b(remind|remember|don't forget|task|todo)\b/i, 
    category: "personal",
    requiresIndicator: false // "Remind me" is already an indicator
  },
  
  // Communication
  { 
    match: /\b(call|email|message|text|contact|reach out|talk to|meet with|schedule.*meeting)\b/i, 
    category: "communication",
    requiresIndicator: true 
  },
  
  // Events & Appointments
  { 
    match: /\b(attend|join|rsvp|go to)\b.*(concert|event|movie|show|party|wedding|appointment|conference)\b/i, 
    category: "event",
    requiresIndicator: true 
  },
  
  // Work & Deadlines
  { 
    match: /\b(finish|complete|submit|deliver|deadline|due)\b.*(project|report|assignment|work|task|paper)\b/i, 
    category: "work",
    requiresIndicator: true 
  },
  
  // Urgent Items
  { 
    match: /\b(urgent|asap|immediately|emergency|critical|important|priority)\b/i, 
    category: "urgent",
    requiresIndicator: false // Urgency itself is an indicator
  },
  
  // Learning Goals
  { 
    match: /\b(learn|study|read|take|enroll)\b.*(course|tutorial|book|class|lesson)\b/i, 
    category: "learning",
    requiresIndicator: true 
  },
  
  // Booking & Reservations
  {
    match: /\b(book|reserve|schedule)\b.*(flight|hotel|table|appointment|ticket)\b/i,
    category: "booking",
    requiresIndicator: true
  },
  
  // Cooking & Meal Preparation
  {
    match: /\b(make|cook|prepare|create|bake|whip up)\b.*(breakfast|lunch|dinner|meal|food|dish|recipe)\b/i,
    category: "cooking",
    requiresIndicator: true
  },
];

/**
 * Check if text contains any intent indicator
 */
function hasIntentIndicator(text: string): boolean {
  const lower = text.toLowerCase();
  return Object.values(INTENT_INDICATORS).some(pattern => pattern.test(lower));
}

/**
 * Rule-based intent extraction (lightweight, no API calls)
 * Only extracts ACTIONABLE intents with clear intent indicators
 * Returns null for casual conversation
 */
export function extractIntentFromText(
  text: string,
  _source: "text"
): ExtractedIntent | null {
  if (!text || text.trim().length < 3) return null;

  const lower = text.toLowerCase();
  const hasIndicator = hasIntentIndicator(lower);

  // Check all action categories
  for (const action of ACTION_CATEGORIES) {
    if (action.match.test(lower)) {
      // If action requires an indicator, check if we have one
      if (action.requiresIndicator && !hasIndicator) {
        continue; // Skip this match - needs an intent indicator
      }

      // We have a match!
      return {
        originalText: text,
        category: action.category,
        confidence: hasIndicator ? 0.9 : 0.75, // Higher confidence with indicator
      };
    }
  }

  // No actionable intent found
  return null;
}

/**
 * Advanced intent extraction using AI (optional, for future enhancement)
 * Can be called from API route with proper error handling
 */
export async function extractIntentWithAI(
  text: string,
  apiKey?: string
): Promise<ExtractedIntent | null> {
  // This is a stub for future AI-powered extraction
  // Implementation would use Claude API for semantic understanding
  if (!apiKey || !text.trim()) {
    return extractIntentFromText(text, "text");
  }

  // TODO: Implement with @ai-sdk/anthropic
  // Example:
  // const model = anthropic.model('claude-3-5-sonnet-20241022');
  // const response = await model.generateText({
  //   messages: [{ role: 'user', content: `Extract intent from: "${text}"` }]
  // });
  
  return extractIntentFromText(text, "text");
}
