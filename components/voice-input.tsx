import React, { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface VoiceInputProps {
  onTranscriptReady: (transcript: string) => void;
  disabled?: boolean;
}

export const VoiceInput: React.FC<VoiceInputProps> = ({
  onTranscriptReady,
  disabled = false,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Start speech recognition
  const startRecording = async () => {
    try {
      // Check if browser supports Web Speech API
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
        return;
      }

      // Request microphone permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      let finalTranscript = "";

      recognition.onresult = (event: any) => {
        let interimTranscript = "";
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          
          if (event.results[i].isFinal) {
            finalTranscript += transcript + " ";
          } else {
            interimTranscript += transcript;
          }
        }
      };

      recognition.onerror = (event: any) => {
        // Only log errors that aren't "aborted" (which happens on manual stop)
        if (event.error !== "aborted") {
          console.error("Speech recognition error:", event.error);
          
          // Handle specific errors
          if (event.error === "no-speech") {
            console.log("No speech detected");
          } else if (event.error === "audio-capture") {
            alert("Microphone access denied or not available");
          } else if (event.error === "not-allowed") {
            alert("Microphone permission denied");
          }
        }
        
        setIsRecording(false);
      };

      recognition.onend = () => {
        if (finalTranscript.trim()) {
          onTranscriptReady(finalTranscript.trim());
        }
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Failed to start recording:", error);
      alert("Microphone access denied. Please check permissions.");
      setIsRecording(false);
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Handle toggle
  const handleToggle = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={disabled}
      className={cn(
        "p-2 rounded-lg transition-all duration-200 flex items-center justify-center",
        isRecording
          ? "bg-red-500/20 text-red-500 hover:bg-red-500/30 animate-pulse"
          : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600",
        disabled ? "opacity-50 cursor-not-allowed" : ""
      )}
      title={
        isRecording
          ? "Stop recording"
          : "Start recording"
      }
      type="button"
    >
      {isRecording ? (
        <MicOff className="w-5 h-5" />
      ) : (
        <Mic className="w-5 h-5" />
      )}
    </button>
  );
};
