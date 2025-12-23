"use client";

import { createContext, useContext, useState, useCallback } from "react";

type IntentNotification = {
  id: string;
  text: string;
  category: string;
  confidence: number;
  createdAt: Date;
};

type IntentNotificationContextType = {
  currentNotification: IntentNotification | null;
  showIntentNotification: (intent: Omit<IntentNotification, "id" | "createdAt">) => void;
  dismissNotification: () => void;
};

const IntentNotificationContext = createContext<IntentNotificationContextType | undefined>(
  undefined
);

export function IntentNotificationProvider({ children }: { children: React.ReactNode }) {
  const [currentNotification, setCurrentNotification] = useState<IntentNotification | null>(null);

  const showIntentNotification = useCallback(
    (intent: Omit<IntentNotification, "id" | "createdAt">) => {
      setCurrentNotification({
        ...intent,
        id: `${intent.text}-${Date.now()}`,
        createdAt: new Date(),
      });
    },
    []
  );

  const dismissNotification = useCallback(() => {
    setCurrentNotification(null);
  }, []);

  return (
    <IntentNotificationContext.Provider
      value={{
        currentNotification,
        showIntentNotification,
        dismissNotification,
      }}
    >
      {children}
    </IntentNotificationContext.Provider>
  );
}

export function useIntentNotification() {
  const context = useContext(IntentNotificationContext);
  if (!context) {
    throw new Error(
      "useIntentNotification must be used within IntentNotificationProvider"
    );
  }
  return context;
}
