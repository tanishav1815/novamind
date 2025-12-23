import React from "react";
import { SavedStickyNotesDisplay } from "./saved-sticky-notes-display";
import { useSavedStickyNotes } from "@/lib/contexts/saved-sticky-notes-context";

export const SavedStickyNotesTab: React.FC = () => {
  const { savedNotes } = useSavedStickyNotes();

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-slate-200 dark:border-slate-700">
        <span className="text-2xl">📌</span>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Sticky Notes
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {savedNotes.length} note{savedNotes.length !== 1 ? "s" : ""} saved
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <SavedStickyNotesDisplay />
      </div>
    </div>
  );
};
