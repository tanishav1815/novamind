'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

export interface SavedStickyNote {
  id: string;
  text: string;
  summary?: string;
  category: string;
  confidence: number;
  createdAt: Date;
  sourceType: 'manual' | 'intent-detected' | 'voice';
  status: 'open' | 'completed';
  reminderAt?: string;
  metadata?: {
    meetingType?: 'zoom' | 'teams' | 'in-class' | 'casual' | 'lecture';
    duration?: number;
    participants?: string[];
    tags?: string[];
  };
  color?: string;
}

interface SavedStickyNotesContextType {
  savedNotes: SavedStickyNote[];
  addStickyNote: (
    note: Omit<SavedStickyNote, 'id' | 'createdAt' | 'status'>,
  ) => void;
  deleteStickyNote: (id: string) => void;
  updateStickyNote: (id: string, note: Partial<SavedStickyNote>) => void;
  getStickyNotesByCategory: (category: string) => SavedStickyNote[];
  searchStickyNotes: (query: string) => SavedStickyNote[];
}

const SavedStickyNotesContext = createContext<
  SavedStickyNotesContextType | undefined
>(undefined);

// Tiny, deterministic summarizer to keep notes concise without an API call.
const summarizeNote = (text: string): string => {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 180) return cleaned;
  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  const topTwo = sentences.slice(0, 2).join(' ');
  return (topTwo.length > 30 ? topTwo : cleaned.slice(0, 180)).trim();
};

export const SavedStickyNotesProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [savedNotes, setSavedNotes] = useState<SavedStickyNote[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('sticky-notes-storage');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Convert createdAt strings back to Date objects
        const notes = parsed.map((note: any) => ({
          ...note,
          createdAt: new Date(note.createdAt),
          status: note.status ?? 'open',
        }));
        setSavedNotes(notes);
      }
    } catch (error) {
      console.error('Failed to load sticky notes from storage:', error);
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage whenever notes change
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('sticky-notes-storage', JSON.stringify(savedNotes));
    } catch (error) {
      console.error('Failed to save sticky notes to storage:', error);
    }
  }, [savedNotes, isLoaded]);

  const addStickyNote = (
    note: Omit<SavedStickyNote, 'id' | 'createdAt' | 'status'>,
  ) => {
    const newNote: SavedStickyNote = {
      ...note,
      id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      status: 'open',
      // Auto-generate a succinct summary for meetings/lectures/conversations
      summary: note.summary ?? summarizeNote(note.text),
    };
    setSavedNotes((prev) => [newNote, ...prev]);
  };

  const deleteStickyNote = (id: string) => {
    setSavedNotes((prev) => prev.filter((note) => note.id !== id));
  };

  const updateStickyNote = (
    id: string,
    updatedData: Partial<SavedStickyNote>,
  ) => {
    setSavedNotes((prev) =>
      prev.map((note) => (note.id === id ? { ...note, ...updatedData } : note)),
    );
  };

  const getStickyNotesByCategory = (category: string) => {
    return savedNotes.filter((note) => note.category === category);
  };

  const searchStickyNotes = (query: string) => {
    const lowercaseQuery = query.toLowerCase();
    return savedNotes.filter(
      (note) =>
        note.text.toLowerCase().includes(lowercaseQuery) ||
        note.summary?.toLowerCase().includes(lowercaseQuery) ||
        note.category.toLowerCase().includes(lowercaseQuery) ||
        note.metadata?.tags?.some((tag) =>
          tag.toLowerCase().includes(lowercaseQuery),
        ),
    );
  };

  return (
    <SavedStickyNotesContext.Provider
      value={{
        savedNotes,
        addStickyNote,
        deleteStickyNote,
        updateStickyNote,
        getStickyNotesByCategory,
        searchStickyNotes,
      }}
    >
      {children}
    </SavedStickyNotesContext.Provider>
  );
};

export const useSavedStickyNotes = () => {
  const context = useContext(SavedStickyNotesContext);
  if (!context) {
    throw new Error(
      'useSavedStickyNotes must be used within SavedStickyNotesProvider',
    );
  }
  return context;
};
