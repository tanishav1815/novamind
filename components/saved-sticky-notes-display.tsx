import React, { useState } from 'react';
import {
  Trash2,
  Copy,
  Pencil,
  X,
  Save,
  Tag,
  Clock,
  Check,
  Bell,
  RotateCcw,
} from 'lucide-react';
import type { SavedStickyNote } from '@/lib/contexts/saved-sticky-notes-context';
import { useSavedStickyNotes } from '@/lib/contexts/saved-sticky-notes-context';
import { cn } from '@/lib/utils';

const categoryColors: Record<
  string,
  { bg: string; text: string; icon: string }
> = {
  shopping: {
    bg: 'bg-blue-50 dark:bg-blue-950',
    text: 'text-blue-700 dark:text-blue-300',
    icon: '🛒',
  },
  fitness: {
    bg: 'bg-green-50 dark:bg-green-950',
    text: 'text-green-700 dark:text-green-300',
    icon: '💪',
  },
  communication: {
    bg: 'bg-purple-50 dark:bg-purple-950',
    text: 'text-purple-700 dark:text-purple-300',
    icon: '💬',
  },
  work: {
    bg: 'bg-indigo-50 dark:bg-indigo-950',
    text: 'text-indigo-700 dark:text-indigo-300',
    icon: '💼',
  },
  personal: {
    bg: 'bg-rose-50 dark:bg-rose-950',
    text: 'text-rose-700 dark:text-rose-300',
    icon: '📝',
  },
  urgent: {
    bg: 'bg-red-50 dark:bg-red-950',
    text: 'text-red-700 dark:text-red-300',
    icon: '🚨',
  },
  event: {
    bg: 'bg-pink-50 dark:bg-pink-950',
    text: 'text-pink-700 dark:text-pink-300',
    icon: '🎉',
  },
  learning: {
    bg: 'bg-cyan-50 dark:bg-cyan-950',
    text: 'text-cyan-700 dark:text-cyan-300',
    icon: '📚',
  },
  lost: {
    bg: 'bg-orange-50 dark:bg-orange-950',
    text: 'text-orange-700 dark:text-orange-300',
    icon: '🔍',
  },
  general: {
    bg: 'bg-yellow-50 dark:bg-yellow-950',
    text: 'text-yellow-700 dark:text-yellow-300',
    icon: '⭐',
  },
};

interface SavedStickyNotesDisplayProps {
  compact?: boolean;
  limit?: number;
}

export const SavedStickyNotesDisplay: React.FC<
  SavedStickyNotesDisplayProps
> = ({ compact = false, limit }) => {
  const { savedNotes, deleteStickyNote, updateStickyNote } =
    useSavedStickyNotes();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());

  const toggleExpand = (noteId: string) => {
    setExpandedNotes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(noteId)) {
        newSet.delete(noteId);
      } else {
        newSet.add(noteId);
      }
      return newSet;
    });
  };

  // Filter notes
  const filteredNotes = savedNotes
    .filter((note) => {
      const matchesSearch =
        !searchQuery ||
        note.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.summary?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        !filterCategory || note.category === filterCategory;
      return matchesSearch && matchesCategory;
    })
    .slice(0, limit);

  const startEdit = (note: SavedStickyNote) => {
    setEditingId(note.id);
    setEditText(note.text);
    setEditSummary(note.summary || '');
  };

  const saveEdit = (id: string) => {
    updateStickyNote(id, {
      text: editText,
      summary: editSummary || undefined,
    });
    setEditingId(null);
  };

  const toggleComplete = (id: string, current: SavedStickyNote['status']) => {
    updateStickyNote(id, {
      status: current === 'completed' ? 'open' : 'completed',
    });
  };

  const setReminder = (
    id: string,
    preset: 'none' | '1h' | 'today' | 'tomorrow',
  ) => {
    if (preset === 'none') {
      updateStickyNote(id, { reminderAt: undefined });
      return;
    }

    const now = new Date();
    const reminderDate = new Date(now);

    if (preset === '1h') {
      reminderDate.setHours(reminderDate.getHours() + 1);
    } else if (preset === 'today') {
      reminderDate.setHours(17, 0, 0, 0);
    } else if (preset === 'tomorrow') {
      reminderDate.setDate(reminderDate.getDate() + 1);
      reminderDate.setHours(9, 0, 0, 0);
    }

    updateStickyNote(id, { reminderAt: reminderDate.toISOString() });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600 dark:text-green-400';
    if (confidence >= 0.6) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-gray-600 dark:text-gray-400';
  };

  const getMeetingTypeIcon = (type?: string) => {
    const icons: Record<string, string> = {
      zoom: '📹',
      teams: '👥',
      'in-class': '🎓',
      lecture: '📚',
      casual: '💬',
    };
    return icons[type || ''] || '📌';
  };

  if (!compact && filteredNotes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="text-4xl mb-3">📌</div>
        <p className="text-slate-500 dark:text-slate-400 text-center">
          No sticky notes saved yet.
          <br />
          Start recording voice memos or detecting intents!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filter */}
      {!compact && (
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Search sticky notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400"
          />

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilterCategory(null)}
              className={cn(
                'px-3 py-1 rounded-full text-sm font-medium transition-colors',
                !filterCategory
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600',
              )}
            >
              All
            </button>
            {Object.entries(categoryColors).map(([category]) => (
              <button
                type="button"
                key={category}
                onClick={() =>
                  setFilterCategory(
                    filterCategory === category ? null : category,
                  )
                }
                className={cn(
                  'px-3 py-1 rounded-full text-sm font-medium transition-colors capitalize',
                  filterCategory === category
                    ? `${categoryColors[category].bg} ${categoryColors[category].text}`
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600',
                )}
              >
                {categoryColors[category].icon} {category}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Notes Grid */}
      <div
        className={cn(
          'grid gap-4',
          compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2',
        )}
      >
        {filteredNotes.map((note) => {
          const isEditing = editingId === note.id;
          const colors =
            categoryColors[note.category] || categoryColors.general;

          return (
            <div
              key={note.id}
              className={cn(
                'rounded-xl p-4 border-2 transition-all duration-200 hover:shadow-md',
                colors.bg,
                'border-slate-200 dark:border-slate-700',
              )}
              style={{ transform: 'rotate(-2deg)' }}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-2xl">{colors.icon}</span>
                  <div>
                    <h3 className={cn('font-semibold capitalize', colors.text)}>
                      {note.category}
                    </h3>
                    <p
                      className={cn(
                        'text-xs font-medium',
                        getConfidenceColor(note.confidence),
                      )}
                    >
                      {Math.round(note.confidence * 100)}% match
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide',
                          note.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700',
                        )}
                      >
                        {note.status === 'completed' ? 'Done' : 'Open'}
                      </span>
                      {note.reminderAt && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-yellow-100 text-yellow-800">
                          <Bell className="w-3 h-3" />
                          {new Date(note.reminderAt).toLocaleDateString(
                            undefined,
                            {
                              month: 'short',
                              day: 'numeric',
                            },
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {note.metadata?.meetingType && (
                    <span title={note.metadata.meetingType} className="text-lg">
                      {getMeetingTypeIcon(note.metadata.meetingType)}
                    </span>
                  )}
                </div>
              </div>

              {/* Content */}
              {isEditing ? (
                <div className="space-y-3">
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                    rows={3}
                  />
                  <textarea
                    value={editSummary}
                    onChange={(e) => setEditSummary(e.target.value)}
                    placeholder="Add summary (optional)..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                    rows={2}
                  />
                  <button
                    type="button"
                    onClick={() => saveEdit(note.id)}
                    className="w-full px-3 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg font-medium flex items-center justify-center gap-2 hover:opacity-90"
                  >
                    <Save className="w-4 h-4" /> Save
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <p
                      className={cn('text-sm mb-2 leading-relaxed', colors.text)}
                    >
                      {expandedNotes.has(note.id) 
                        ? note.text 
                        : note.text.length > 100 
                          ? `${note.text.slice(0, 100)}...` 
                          : note.text
                      }
                    </p>
                    {note.text.length > 100 && (
                      <button
                        onClick={() => toggleExpand(note.id)}
                        className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline mb-2"
                      >
                        {expandedNotes.has(note.id) ? 'Show less' : 'Show more'}
                      </button>
                    )}
                  </div>
                  {note.summary && (
                    <div className="mb-3 p-2 bg-white/50 dark:bg-slate-800/50 rounded-lg border-l-2 border-slate-400">
                      <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Summary:
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        {note.summary}
                      </p>
                    </div>
                  )}
                  {note.metadata?.tags && note.metadata.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {note.metadata.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-2 py-1 bg-white/70 dark:bg-slate-800/70 rounded text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          <Tag className="w-3 h-3" /> {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-300/50 dark:border-slate-600/50">
                <div className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(note.createdAt).toLocaleDateString()} at{' '}
                    {new Date(note.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                  {note.reminderAt && (
                    <div className="flex items-center gap-1 text-amber-700">
                      <Bell className="w-3 h-3" />
                      Reminder:{' '}
                      {new Date(note.reminderAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {!isEditing && (
                    <>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(note.text)}
                        className="p-1.5 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded transition-colors"
                        title="Copy to clipboard"
                      >
                        <Copy className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setReminder(note.id, '1h')}
                        className="p-1.5 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded transition-colors"
                        title="Set reminder for 1 hour from now"
                      >
                        <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleComplete(note.id, note.status)}
                        className="p-1.5 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded transition-colors"
                        title={
                          note.status === 'completed'
                            ? 'Mark as open'
                            : 'Mark complete'
                        }
                      >
                        {note.status === 'completed' ? (
                          <RotateCcw className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                        ) : (
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(note)}
                        className="p-1.5 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded transition-colors"
                        title="Edit note"
                      >
                        <Pencil className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteStickyNote(note.id)}
                    className="p-1.5 hover:bg-red-100/50 dark:hover:bg-red-900/30 rounded transition-colors"
                    title="Delete note"
                  >
                    <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                  </button>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="p-1.5 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded transition-colors"
                    >
                      <X className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                    </button>
                  )}
                </div>
              </div>

              {/* Source Badge */}
              <div className="mt-2 inline-block">
                <span className="text-xs font-medium px-2 py-1 bg-white/70 dark:bg-slate-800/70 rounded capitalize text-slate-700 dark:text-slate-300">
                  {note.sourceType === 'intent-detected' && '🎯 Auto-detected'}
                  {note.sourceType === 'voice' && '🎤 Voice memo'}
                  {note.sourceType === 'manual' && '✍️ Manual'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Show more indicator */}
      {limit && savedNotes.length > limit && (
        <div className="text-center pt-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {savedNotes.length - limit} more sticky notes available
          </p>
        </div>
      )}
    </div>
  );
};
