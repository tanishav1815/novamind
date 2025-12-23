import { useState, useRef, useCallback, useEffect } from 'react';

interface VoiceMessage {
  id: string;
  sender: 'user' | 'assistant';
  speaker?: string; // For multi-speaker detection
  content: string;
  timestamp: string;
}

type VoiceStatus = 'idle' | 'listening' | 'thinking' | 'speaking';

export function useVoiceConversation() {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [currentSpeaker, setCurrentSpeaker] = useState<string>('Speaker 1');
  const [speakerCount, setSpeakerCount] = useState(1);

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const lastSpeechTimeRef = useRef<number>(Date.now());
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  // Detect speaker change based on silence duration
  const detectSpeakerChange = useCallback(() => {
    const now = Date.now();
    const silenceDuration = now - lastSpeechTimeRef.current;
    
    // If silence > 3 seconds, assume speaker change
    if (silenceDuration > 3000) {
      const nextSpeaker = currentSpeaker === 'Speaker 1' ? 'Speaker 2' : 'Speaker 1';
      setCurrentSpeaker(nextSpeaker);
      
      // Update speaker count
      if (nextSpeaker === 'Speaker 2' && speakerCount === 1) {
        setSpeakerCount(2);
      }
    }
  }, [currentSpeaker, speakerCount]);

  // Start listening
  const startListening = useCallback(() => {
    try {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setError('Speech recognition not supported in this browser');
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        lastSpeechTimeRef.current = Date.now();
        
        // Clear silence timer
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
        }

        const result = event.results[event.results.length - 1];
        const transcript = result[0].transcript;

        if (result.isFinal) {
          setInterimTranscript('');
          
          // Start silence detection timer
          silenceTimerRef.current = setTimeout(() => {
            detectSpeakerChange();
          }, 3000);
          
          handleUserSpeech(transcript, currentSpeaker);
        } else {
          setInterimTranscript(transcript);
        }
      };

      recognition.onerror = (event: any) => {
        if (event.error !== 'aborted') {
          console.error('Speech recognition error:', event.error);
          if (event.error === 'no-speech') {
            recognition.start();
          } else {
            setError(`Speech recognition error: ${event.error}`);
            setStatus('idle');
          }
        }
      };

      recognition.onend = () => {
        if (isActive && status === 'listening') {
          recognition.start();
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
      setStatus('listening');
    } catch (err) {
      console.error('Failed to start listening:', err);
      setError('Failed to start voice recognition');
    }
  }, [isActive, status, currentSpeaker, detectSpeakerChange]);

  // Handle user speech
  const handleUserSpeech = useCallback(async (transcript: string, speaker: string) => {
    // Don't stop listening for multi-speaker mode
    setStatus('thinking');

    // Add user message with speaker label
    const userMessage: VoiceMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      speaker: speaker,
      content: transcript,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);

    try {
      // Build conversation history for context
      const conversationHistory = messages.map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: `${m.speaker ? `[${m.speaker}] ` : ''}${m.content}`,
      }));

      // Get AI response from voice-chat endpoint
      try {
        const response = await fetch('/api/voice-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: `[${speaker}] ${transcript}`,
            conversationHistory,
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error('Voice API Error:', {
            status: response.status,
            statusText: response.statusText,
            errorBody: errorText,
          });
          
          // Show user-friendly error but continue
          const errorMessage = response.status === 500 
            ? "I'm having trouble connecting to my AI brain. Let me try again."
            : "I didn't quite catch that. Could you repeat?";
          
          const aiMessage: VoiceMessage = {
            id: `ai-${Date.now()}`,
            sender: 'assistant',
            speaker: 'AI Assistant',
            content: errorMessage,
            timestamp: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, aiMessage]);
          speakResponse(errorMessage);
          setStatus('listening');
          return;
        }

        const data = await response.json();
        const aiResponse = data.response || 'I did not understand that.';

        // Add AI message
        const aiMessage: VoiceMessage = {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          speaker: 'AI Assistant',
          content: aiResponse,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, aiMessage]);

        // Speak response
        speakResponse(aiResponse);
      } catch (err) {
        console.error('Error getting AI response:', err);
        
        // Provide fallback response
        const fallbackMessage = "Sorry, I'm having technical difficulties. Please try again.";
        const aiMessage: VoiceMessage = {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          speaker: 'AI Assistant',
          content: fallbackMessage,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, aiMessage]);
        speakResponse(fallbackMessage);
        setStatus('listening');
      }
    } catch (err) {
      console.error('Error in voice conversation:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
      setStatus('listening');
    }
  }, [messages]);

  // Speak AI response
  const speakResponse = useCallback((text: string) => {
    if (!synthRef.current) return;

    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    const voices = synthRef.current.getVoices();
    const naturalVoice = voices.find(
      (v) =>
        v.name.includes('Samantha') ||
        v.name.includes('Google') ||
        v.lang.startsWith('en')
    );
    if (naturalVoice) {
      utterance.voice = naturalVoice;
    }
    
    utterance.rate = 1.0;

    utterance.onstart = () => setStatus('speaking');
    utterance.onend = () => {
      setStatus('listening');
    };
    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      setStatus('listening');
    };

    synthRef.current.speak(utterance);
  }, []);

  // Start voice mode
  const startVoiceMode = useCallback(async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      setIsActive(true);
      setMessages([]);
      setError(null);
      setCurrentSpeaker('Speaker 1');
      setSpeakerCount(1);
      lastSpeechTimeRef.current = Date.now();
      startListening();
    } catch (err) {
      console.error('Microphone permission denied:', err);
      setError('Microphone permission denied');
    }
  }, [startListening]);

  // End voice mode
  const endVoiceMode = useCallback(async () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    if (synthRef.current) {
      synthRef.current.cancel();
    }

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }

    setIsActive(false);
    setStatus('idle');
    setInterimTranscript('');

    // Generate summary if there are messages
    if (messages.length > 0) {
      try {
        await fetch('/api/summaries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chatId: `voice-${Date.now()}`,
            messages: messages.map((m) => ({
              sender: m.speaker || (m.sender === 'user' ? 'User' : 'Assistant'),
              content: m.content,
              timestamp: m.timestamp,
            })),
          }),
        });
      } catch (err) {
        console.error('Failed to generate summary:', err);
      }
    }

    setMessages([]);
  }, [messages]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
    };
  }, []);

  return {
    isActive,
    status,
    messages,
    interimTranscript,
    error,
    currentSpeaker,
    speakerCount,
    startVoiceMode,
    endVoiceMode,
  };
}
