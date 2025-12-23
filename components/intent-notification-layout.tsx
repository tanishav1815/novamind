"use client";

import { IntentNotificationProvider, useIntentNotification } from "@/lib/contexts/intent-notification-context";
import { IntentStickyNote } from "./intent-sticky-note";

/**
 * Inner component that uses the notification context
 */
function IntentStickyNoteContainer() {
  const { currentNotification, dismissNotification } = useIntentNotification();

  return (
    <IntentStickyNote
      notification={currentNotification}
      onDismiss={dismissNotification}
      autoHideDelay={8000}
    />
  );
}

/**
 * Wrapper component to be placed at app root
 * Provides context and displays sticky notes globally
 */
export function IntentNotificationLayout({ children }: { children: React.ReactNode }) {
  return (
    <IntentNotificationProvider>
      {children}
      <IntentStickyNoteContainer />
    </IntentNotificationProvider>
  );
}
