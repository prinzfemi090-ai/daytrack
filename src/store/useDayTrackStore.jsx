import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SCHEMA_VERSION, STORAGE_KEY } from '../data/constants';
import { buildEmptyData, buildSeedData } from '../data/seedData';
import { createId } from '../utils/id';
import { getTodayKey } from '../utils/format';

const DayTrackContext = createContext(null);

function loadInitialState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildSeedData();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return buildSeedData();
    return {
      version: SCHEMA_VERSION,
      preferences: {
        hideBalance: false,
        userName: '',
        ...(parsed.preferences || {}),
      },
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    };
  } catch {
    return buildSeedData();
  }
}

export function DayTrackProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota exceeded or unavailable; ignore gracefully
    }
  }, [state]);

  /* ===== Preferences ===== */
  const updatePreferences = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  /* ===== Tasks ===== */
  const addTask = useCallback((taskInput) => {
    const newTask = {
      id: createId('task'),
      title: taskInput.title.trim(),
      description: (taskInput.description || '').trim(),
      priority: taskInput.priority || 'medium',
      dueDate: taskInput.dueDate || getTodayKey(),
      dueTime: taskInput.dueTime || '',
      completed: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    return newTask;
  }, []);

  const updateTask = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const toggleTask = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== id) return t;
        const completed = !t.completed;
        return {
          ...t,
          completed,
          completedAt: completed ? new Date().toISOString() : null,
        };
      }),
    }));
  }, []);

  const deleteTask = useCallback((id) => {
    let removed = null;
    setState((prev) => {
      removed = prev.tasks.find((t) => t.id === id) || null;
      return { ...prev, tasks: prev.tasks.filter((t) => t.id !== id) };
    });
    return removed;
  }, []);

  const restoreTask = useCallback((task) => {
    if (!task) return;
    setState((prev) => {
      if (prev.tasks.some((t) => t.id === task.id)) return prev;
      return { ...prev, tasks: [task, ...prev.tasks] };
    });
  }, []);

  /* ===== Habits ===== */
  const addHabit = useCallback((habitInput) => {
    const newHabit = {
      id: createId('habit'),
      name: habitInput.name.trim(),
      goal: (habitInput.goal || '').trim(),
      color: habitInput.color || '#a78bfa',
      history: {},
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
    return newHabit;
  }, []);

  const updateHabit = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)),
    }));
  }, []);

  const toggleHabitDay = useCallback((id, dateKey = getTodayKey()) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h;
        const nextHistory = { ...(h.history || {}) };
        if (nextHistory[dateKey]) {
          delete nextHistory[dateKey];
        } else {
          nextHistory[dateKey] = true;
        }
        return { ...h, history: nextHistory };
      }),
    }));
  }, []);

  const deleteHabit = useCallback((id) => {
    let removed = null;
    setState((prev) => {
      removed = prev.habits.find((h) => h.id === id) || null;
      return { ...prev, habits: prev.habits.filter((h) => h.id !== id) };
    });
    return removed;
  }, []);

  const restoreHabit = useCallback((habit) => {
    if (!habit) return;
    setState((prev) => {
      if (prev.habits.some((h) => h.id === habit.id)) return prev;
      return { ...prev, habits: [...prev.habits, habit] };
    });
  }, []);

  /* ===== Transactions (Expenses & Income) ===== */
  const addTransaction = useCallback((txInput) => {
    const newTx = {
      id: createId('tx'),
      type: txInput.type === 'income' ? 'income' : 'expense',
      title: txInput.title.trim(),
      amount: Math.max(0, Number(txInput.amount) || 0),
      category: txInput.category || (txInput.type === 'income' ? 'salary' : 'food'),
      date: txInput.date || getTodayKey(),
      note: (txInput.note || '').trim(),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
    }));
    return newTx;
  }, []);

  const updateTransaction = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.id === id
          ? {
              ...tx,
              ...patch,
              amount:
                patch.amount !== undefined
                  ? Math.max(0, Number(patch.amount) || 0)
                  : tx.amount,
            }
          : tx
      ),
    }));
  }, []);

  const deleteTransaction = useCallback((id) => {
    let removed = null;
    setState((prev) => {
      removed = prev.transactions.find((tx) => tx.id === id) || null;
      return {
        ...prev,
        transactions: prev.transactions.filter((tx) => tx.id !== id),
      };
    });
    return removed;
  }, []);

  const restoreTransaction = useCallback((tx) => {
    if (!tx) return;
    setState((prev) => {
      if (prev.transactions.some((item) => item.id === tx.id)) return prev;
      return { ...prev, transactions: [tx, ...prev.transactions] };
    });
  }, []);

  /* ===== Notes ===== */
  const addNote = useCallback((noteInput) => {
    const nowIso = new Date().toISOString();
    const newNote = {
      id: createId('note'),
      title: (noteInput.title || '').trim() || 'Untitled Note',
      content: (noteInput.content || '').trim(),
      tag: noteInput.tag || 'Personal',
      pinned: Boolean(noteInput.pinned),
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setState((prev) => ({ ...prev, notes: [newNote, ...prev.notes] }));
    return newNote;
  }, []);

  const updateNote = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id
          ? {
              ...n,
              ...patch,
              title:
                patch.title !== undefined
                  ? patch.title.trim() || 'Untitled Note'
                  : n.title,
              updatedAt: new Date().toISOString(),
            }
          : n
      ),
    }));
  }, []);

  const togglePinNote = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id ? { ...n, pinned: !n.pinned } : n
      ),
    }));
  }, []);

  const deleteNote = useCallback((id) => {
    let removed = null;
    setState((prev) => {
      removed = prev.notes.find((n) => n.id === id) || null;
      return { ...prev, notes: prev.notes.filter((n) => n.id !== id) };
    });
    return removed;
  }, []);

  const restoreNote = useCallback((note) => {
    if (!note) return;
    setState((prev) => {
      if (prev.notes.some((n) => n.id === note.id)) return prev;
      return { ...prev, notes: [note, ...prev.notes] };
    });
  }, []);

  /* ===== Data Management ===== */
  const exportData = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importData = useCallback((jsonString) => {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid backup file.');
    }
    setState({
      version: SCHEMA_VERSION,
      preferences: {
        hideBalance: false,
        userName: '',
        ...(parsed.preferences || {}),
      },
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    });
  }, []);

  const clearAllData = useCallback(() => {
    setState(buildEmptyData());
  }, []);

  const loadSampleData = useCallback(() => {
    setState(buildSeedData());
  }, []);

  const value = {
    state,
    preferences: state.preferences,
    tasks: state.tasks,
    habits: state.habits,
    transactions: state.transactions,
    notes: state.notes,
    updatePreferences,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    restoreTask,
    addHabit,
    updateHabit,
    toggleHabitDay,
    deleteHabit,
    restoreHabit,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    restoreTransaction,
    addNote,
    updateNote,
    togglePinNote,
    deleteNote,
    restoreNote,
    exportData,
    importData,
    clearAllData,
    loadSampleData,
  };

  return (
    <DayTrackContext.Provider value={value}>
      {children}
    </DayTrackContext.Provider>
  );
}

export function useDayTrack() {
  const ctx = useContext(DayTrackContext);
  if (!ctx) {
    throw new Error('useDayTrack must be used inside DayTrackProvider');
  }
  return ctx;
}
