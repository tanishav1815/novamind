'use client';

import { useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';

type IntentItem = {
  id: string;
  text: string;
  category: string;
  confidence: number;
  createdAt: string;
  status?: 'open' | 'done' | 'deleted';
  dueAt?: string | null;
  pinned?: boolean;
};

type Props = {
  containerTag: string;
  minConfidence?: number;
  onIntentClick?: (intent: IntentItem) => void;
};

const CATEGORY_ICONS: Record<string, string> = {
  shopping: '🛒',
  fitness: '💪',
  lost_item: '🔍',
  communication: '💬',
  event: '🎉',
  general: '⭐',
  work: '💼',
  personal: '📝',
  urgent: '🚨',
};

const CATEGORY_COLORS: Record<string, string> = {
  shopping: 'bg-blue-50 border-blue-200',
  fitness: 'bg-green-50 border-green-200',
  lost_item: 'bg-orange-50 border-orange-200',
  communication: 'bg-purple-50 border-purple-200',
  event: 'bg-pink-50 border-pink-200',
  general: 'bg-zinc-50 border-zinc-200',
  work: 'bg-indigo-50 border-indigo-200',
  personal: 'bg-rose-50 border-rose-200',
  urgent: 'bg-red-50 border-red-200',
};

export function IntentInbox({
  containerTag,
  minConfidence = 0.4,
  onIntentClick,
}: Props) {
  const [intents, setIntents] = useState<IntentItem[]>([]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const quickReminder = (preset: '1h' | 'today' | 'tomorrow') => {
    const now = new Date();
    const reminderDate = new Date(now);
    if (preset === '1h') reminderDate.setHours(reminderDate.getHours() + 1);
    if (preset === 'today') reminderDate.setHours(17, 0, 0, 0);
    if (preset === 'tomorrow') {
      reminderDate.setDate(reminderDate.getDate() + 1);
      reminderDate.setHours(9, 0, 0, 0);
    }
    return reminderDate.toISOString();
  };

  /* ---------------- Fetch intents (with auto-refresh) */
  const fetchIntents = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/intents?containerTag=${encodeURIComponent(containerTag)}`,
      );
      const d = await res.json();
      setIntents(d.intents ?? []);
    } catch (error) {
      console.error('Failed to fetch intents:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntents();
    // Refresh intents every 10s (door effect prevention)
    const interval = setInterval(fetchIntents, 10000);
    return () => clearInterval(interval);
  }, [containerTag]);

  /* ---------------- Mark intent as done */
  const completeIntent = async (id: string) => {
    try {
      await fetch('/api/intents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'done' }),
      });
      setIntents((prev) =>
        prev.map((i) => (i.id === id ? { ...i, status: 'done' } : i)),
      );
      setSelected((p) => {
        const next = new Set(p);
        next.delete(id);
        return next;
      });
    } catch (error) {
      console.error('Failed to complete intent:', error);
    }
  };

  /* ---------------- Set reminder (due date) */
  const setReminder = async (id: string, iso: string | null) => {
    try {
      await fetch('/api/intents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, dueAt: iso }),
      });
      setIntents((prev) =>
        prev.map((i) => (i.id === id ? { ...i, dueAt: iso || undefined } : i)),
      );
    } catch (error) {
      console.error('Failed to set reminder:', error);
    }
  };

  /* ---------------- Delete intent (mark as deleted) */
  const deleteIntent = async (id: string) => {
    try {
      await fetch('/api/intents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'deleted' }),
      });
      setIntents((prev) => prev.filter((i) => i.id !== id));
      setSelected((p) => {
        const next = new Set(p);
        next.delete(id);
        return next;
      });
    } catch (error) {
      console.error('Failed to delete intent:', error);
    }
  };

  /* ---------------- Pin/unpin intent */
  const togglePin = async (id: string) => {
    const intent = intents.find((i) => i.id === id);
    const newPinned = !intent?.pinned;
    try {
      await fetch('/api/intents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, pinned: newPinned }),
      });
      setIntents((prev) =>
        prev.map((i) => (i.id === id ? { ...i, pinned: newPinned } : i)),
      );
    } catch (error) {
      console.error('Failed to update intent:', error);
    }
  };

  /* ---------------- Batch complete selected */
  const completeSelected = async () => {
    for (const id of selected) {
      await completeIntent(id);
    }
    setSelected(new Set());
  };

  /* ---------------- Deduplicate ---------------- */
  const deduped = useMemo(() => {
    const seen = new Map<string, IntentItem>();
    for (const i of intents.filter((intent) => intent.status !== 'deleted')) {
      const key = `${i.category}:${i.text}`;
      if (!seen.has(key)) seen.set(key, i);
    }
    return Array.from(seen.values());
  }, [intents]);

  /* ---------------- Filter + group */
  const grouped = useMemo(() => {
    const openIntents = showDone
      ? deduped
      : deduped.filter((i) => i.status !== 'done');

    // Separate pinned and non-pinned, sort by confidence
    const pinned = openIntents.filter((i) => i.pinned);
    const regular = openIntents.filter((i) => !i.pinned);

    const sorted = [
      ...pinned.sort((a, b) => b.confidence - a.confidence),
      ...regular.sort((a, b) => b.confidence - a.confidence),
    ];

    return sorted.reduce<Record<string, IntentItem[]>>((acc, i) => {
      acc[i.category] ||= [];
      acc[i.category].push(i);
      return acc;
    }, {});
  }, [deduped, minConfidence, showDone]);

  const openCount = Object.values(grouped).reduce(
    (sum, items) => sum + items.length,
    0,
  );
  const doneCount = intents.filter((i) => i.status === 'done').length;

  if (openCount === 0 && doneCount === 0) {
    return (
      <div className="px-3 py-2 text-xs text-zinc-400">
        No intents yet. Start a conversation to capture your goals!
      </div>
    );
  }

  /* ======== HEADER ======== */
  return (
    <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white shadow-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="flex items-center gap-2">
          <span className="text-lg">🎯</span>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-zinc-900">
              Intent Inbox
            </span>
            <span className="text-xs text-zinc-500">Solve doorway effect</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {selected.size > 0 && (
            <button
              type="button"
              onClick={completeSelected}
              className="text-xs px-2 py-1 rounded bg-green-100 text-green-700 hover:bg-green-200 font-medium"
            >
              Done ({selected.size})
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowDone(!showDone)}
            className={clsx(
              'text-xs px-2 py-1 rounded font-medium transition-colors',
              showDone
                ? 'bg-blue-100 text-blue-700'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200',
            )}
            title={`${doneCount} completed`}
          >
            ✓ {doneCount}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-h-[60vh] overflow-y-auto">
        {openCount === 0 ? (
          <div className="px-4 py-8 text-center">
            <div className="text-3xl mb-2">🎊</div>
            <p className="text-sm text-zinc-600 font-medium">All done!</p>
            <p className="text-xs text-zinc-500">You have no active intents.</p>
          </div>
        ) : (
          <div className="space-y-0">
            {Object.entries(grouped).map(([category, items]) => {
              const isCollapsed = collapsed[category];
              const icon = CATEGORY_ICONS[category] || '⭐';
              const colorClass =
                CATEGORY_COLORS[category] || 'bg-zinc-50 border-zinc-200';

              return (
                <div key={category} className="border-t first:border-t-0">
                  {/* Category Header */}
                  <button
                    type="button"
                    className={clsx(
                      'w-full flex items-center justify-between px-4 py-2.5 text-sm font-semibold hover:bg-zinc-50 transition-colors',
                      colorClass,
                    )}
                    onClick={() =>
                      setCollapsed((c) => ({
                        ...c,
                        [category]: !c[category],
                      }))
                    }
                  >
                    <span className="flex items-center gap-2">
                      <span>{icon}</span>
                      <span className="capitalize">{category}</span>
                      <span className="text-xs font-normal text-zinc-500">
                        ({items.length})
                      </span>
                    </span>
                    <span className="text-xs text-zinc-400">
                      {isCollapsed ? '▸' : '▾'}
                    </span>
                  </button>

                  {/* Items */}
                  {!isCollapsed && (
                    <div className="divide-y">
                      {items.map((intent) => {
                        const isSelected = selected.has(intent.id);
                        const isDone = intent.status === 'done';

                        return (
                          <div
                            key={intent.id}
                            className={clsx(
                              'px-4 py-3 flex items-start gap-3 hover:bg-zinc-50 transition-colors group cursor-pointer',
                              isSelected && 'bg-blue-50',
                              isDone && 'opacity-60 bg-gray-50',
                            )}
                            onClick={() => {
                              setSelected((p) => {
                                const next = new Set(p);
                                next.has(intent.id)
                                  ? next.delete(intent.id)
                                  : next.add(intent.id);
                                return next;
                              });
                              onIntentClick?.(intent);
                            }}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelected((p) => {
                                  const next = new Set(p);
                                  next.has(intent.id)
                                    ? next.delete(intent.id)
                                    : next.add(intent.id);
                                  return next;
                                });
                                onIntentClick?.(intent);
                              }
                            }}
                          >
                            {/* Checkbox */}
                            <div className="mt-1 flex-shrink-0">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  setSelected((p) => {
                                    const next = new Set(p);
                                    next.has(intent.id)
                                      ? next.delete(intent.id)
                                      : next.add(intent.id);
                                    return next;
                                  });
                                }}
                                className="w-4 h-4 rounded border-zinc-300 cursor-pointer"
                              />
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <p
                                className={clsx(
                                  'text-sm font-medium text-zinc-900 line-clamp-2',
                                  isDone && 'line-through text-zinc-500',
                                )}
                              >
                                {intent.text || 'Untitled'}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                {/* Confidence badge */}
                                <span
                                  className={clsx(
                                    'text-xs px-1.5 py-0.5 rounded-full font-medium',
                                    intent.confidence >= 0.8
                                      ? 'bg-green-100 text-green-700'
                                      : intent.confidence >= 0.6
                                        ? 'bg-yellow-100 text-yellow-700'
                                        : 'bg-gray-100 text-gray-700',
                                  )}
                                >
                                  {Math.round(intent.confidence * 100)}%
                                </span>
                                {/* Created date */}
                                <span className="text-xs text-zinc-400">
                                  {new Date(
                                    intent.createdAt,
                                  ).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </span>
                                {intent.dueAt && (
                                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">
                                    ⏰{' '}
                                    {new Date(intent.dueAt).toLocaleString([], {
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Action buttons */}
                            <div className="flex-shrink-0 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {!isDone && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    completeIntent(intent.id);
                                  }}
                                  className="p-1.5 rounded hover:bg-green-100 text-green-600 transition-colors"
                                  title="Mark as done"
                                >
                                  ✓
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setReminder(intent.id, quickReminder('1h'));
                                }}
                                className="p-1.5 rounded hover:bg-amber-100 text-amber-600 transition-colors"
                                title="Remind in 1 hour"
                              >
                                ⏰
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteIntent(intent.id);
                                }}
                                className="p-1.5 rounded hover:bg-red-100 text-red-600 transition-colors"
                                title="Delete intent"
                              >
                                ✕
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  togglePin(intent.id);
                                }}
                                className={clsx(
                                  'p-1.5 rounded transition-colors',
                                  intent.pinned
                                    ? 'text-amber-600 bg-amber-100'
                                    : 'text-zinc-400 hover:bg-zinc-100',
                                )}
                                title={intent.pinned ? 'Unpin' : 'Pin'}
                              >
                                📌
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t bg-zinc-50 text-xs text-zinc-500 flex items-center justify-between">
        <span>💡 Tip: Pin important intents to keep them visible</span>
        <button
          type="button"
          onClick={fetchIntents}
          disabled={loading}
          className="text-blue-600 hover:text-blue-700 disabled:opacity-50"
        >
          {loading ? '...' : '↻'}
        </button>
      </div>
    </div>
  );
}
