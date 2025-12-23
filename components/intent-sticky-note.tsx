"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { X } from "lucide-react";

type IntentNotification = {
  id: string;
  text: string;
  category: string;
  confidence: number;
  createdAt: Date;
};

const CATEGORY_COLORS: Record<string, { bg: string; border: string; icon: string }> = {
  shopping: { bg: "bg-blue-100", border: "border-blue-300", icon: "🛒" },
  fitness: { bg: "bg-green-100", border: "border-green-300", icon: "💪" },
  lost_item: { bg: "bg-orange-100", border: "border-orange-300", icon: "🔍" },
  communication: { bg: "bg-purple-100", border: "border-purple-300", icon: "💬" },
  event: { bg: "bg-pink-100", border: "border-pink-300", icon: "🎉" },
  work: { bg: "bg-indigo-100", border: "border-indigo-300", icon: "💼" },
  personal: { bg: "bg-rose-100", border: "border-rose-300", icon: "📝" },
  urgent: { bg: "bg-red-100", border: "border-red-300", icon: "🚨" },
  learning: { bg: "bg-cyan-100", border: "border-cyan-300", icon: "📚" },
  general: { bg: "bg-yellow-100", border: "border-yellow-300", icon: "⭐" },
};

type Props = {
  notification: IntentNotification | null;
  onDismiss: () => void;
  autoHideDelay?: number;
};

export function IntentStickyNote({
  notification,
  onDismiss,
  autoHideDelay = 8000,
}: Props) {
  const [isVisible, setIsVisible] = useState(false);
  const [displayNotif, setDisplayNotif] = useState<IntentNotification | null>(null);

  useEffect(() => {
    if (notification) {
      setDisplayNotif(notification);
      setIsVisible(true);

      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => {
          onDismiss();
          setDisplayNotif(null);
        }, 300); // Animation duration
      }, autoHideDelay);

      return () => clearTimeout(timer);
    }
  }, [notification, autoHideDelay, onDismiss]);

  if (!displayNotif) return null;

  const colorScheme = CATEGORY_COLORS[displayNotif.category] || CATEGORY_COLORS.general;
  const confidenceColor =
    displayNotif.confidence >= 0.8
      ? "text-green-700"
      : displayNotif.confidence >= 0.6
      ? "text-yellow-700"
      : "text-gray-700";

  return (
    <div
      className={clsx(
        "fixed bottom-6 right-6 z-[9999] transition-all duration-300",
        isVisible
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 translate-y-4 scale-95 pointer-events-none"
      )}
    >
      {/* Sticky Note Container */}
      <div
        className={clsx(
          "w-64 p-4 rounded-lg shadow-lg border-2 backdrop-blur-sm",
          colorScheme.bg,
          colorScheme.border
        )}
        style={{
          boxShadow:
            "0 10px 25px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.1)",
          transform: "rotate(-2deg)", // Slight rotation for sticky note effect
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{colorScheme.icon}</span>
            <div>
              <p className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                {displayNotif.category}
              </p>
              <p className={clsx("text-sm font-bold", confidenceColor)}>
                {Math.round(displayNotif.confidence * 100)}% match
              </p>
            </div>
          </div>

          {/* Close Button */}
          <button
            onClick={() => {
              setIsVisible(false);
              setTimeout(() => {
                onDismiss();
                setDisplayNotif(null);
              }, 300);
            }}
            className="text-gray-600 hover:text-gray-800 transition-colors"
            title="Dismiss"
          >
            <X size={18} />
          </button>
        </div>

        {/* Intent Text */}
        <div className="mb-3">
          <p className="text-sm font-semibold text-gray-800 leading-relaxed break-words">
            {displayNotif.text}
          </p>
        </div>

        {/* Timestamp */}
        <div className="text-xs text-gray-600">
          {displayNotif.createdAt.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })}
        </div>

        {/* Decorative Element */}
        <div className="absolute top-2 right-4 text-3xl opacity-30">📌</div>
      </div>

      {/* Floating Animation Layer */}
      <style>{`
        @keyframes float-pop {
          0% {
            transform: rotate(-2deg) scale(0.8) translateY(20px);
            opacity: 0;
          }
          50% {
            transform: rotate(-2deg) scale(1.05) translateY(-5px);
          }
          100% {
            transform: rotate(-2deg) scale(1) translateY(0);
          }
        }

        @keyframes fade-out {
          0% {
            transform: rotate(-2deg) scale(1) translateY(0);
            opacity: 1;
          }
          100% {
            transform: rotate(-2deg) scale(0.9) translateY(10px);
            opacity: 0;
          }
        }

        .sticky-note-enter {
          animation: float-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .sticky-note-exit {
          animation: fade-out 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
