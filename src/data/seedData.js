import { SCHEMA_VERSION } from './constants';
import { getOffsetDateKey, getTodayKey } from '../utils/format';

export function buildSeedData() {
  const today = getTodayKey();
  const nowIso = new Date().toISOString();

  return {
    version: SCHEMA_VERSION,
    preferences: {
      hideBalance: false,
      userName: '',
    },
    tasks: [
      {
        id: 'task_seed_1',
        title: 'Plan priorities for the week',
        description: 'Pick the top three outcomes that matter most before diving into small errands.',
        priority: 'high',
        dueDate: today,
        dueTime: '09:30',
        completed: true,
        completedAt: nowIso,
        createdAt: nowIso,
      },
      {
        id: 'task_seed_2',
        title: 'Review monthly budget in Naira',
        description: 'Check data subscription, transport, and savings transfer target.',
        priority: 'high',
        dueDate: today,
        dueTime: '18:00',
        completed: false,
        completedAt: null,
        createdAt: nowIso,
      },
      {
        id: 'task_seed_3',
        title: 'Reply to pending messages',
        description: 'Clear family and work chats in one focused batch.',
        priority: 'medium',
        dueDate: today,
        dueTime: '14:00',
        completed: false,
        completedAt: null,
        createdAt: nowIso,
      },
      {
        id: 'task_seed_4',
        title: 'Pick up groceries & water',
        description: '',
        priority: 'low',
        dueDate: getOffsetDateKey(1),
        dueTime: '',
        completed: false,
        completedAt: null,
        createdAt: nowIso,
      },
    ],
    habits: [
      {
        id: 'habit_seed_1',
        name: 'Morning Workout',
        goal: '30 mins movement',
        color: '#a78bfa',
        history: {
          [getOffsetDateKey(-6)]: true,
          [getOffsetDateKey(-5)]: true,
          [getOffsetDateKey(-4)]: true,
          [getOffsetDateKey(-2)]: true,
          [getOffsetDateKey(-1)]: true,
          [today]: true,
        },
        createdAt: nowIso,
      },
      {
        id: 'habit_seed_2',
        name: 'Drink 2L Water',
        goal: 'Stay hydrated daily',
        color: '#60a5fa',
        history: {
          [getOffsetDateKey(-5)]: true,
          [getOffsetDateKey(-4)]: true,
          [getOffsetDateKey(-3)]: true,
          [getOffsetDateKey(-2)]: true,
          [getOffsetDateKey(-1)]: true,
        },
        createdAt: nowIso,
      },
      {
        id: 'habit_seed_3',
        name: 'Read 20 Pages',
        goal: 'Before bed',
        color: '#34d399',
        history: {
          [getOffsetDateKey(-6)]: true,
          [getOffsetDateKey(-3)]: true,
          [getOffsetDateKey(-2)]: true,
          [getOffsetDateKey(-1)]: true,
          [today]: true,
        },
        createdAt: nowIso,
      },
      {
        id: 'habit_seed_4',
        name: 'Evening Reflection',
        goal: '5 min check-in',
        color: '#fbbf24',
        history: {
          [getOffsetDateKey(-4)]: true,
          [getOffsetDateKey(-1)]: true,
        },
        createdAt: nowIso,
      },
    ],
    transactions: [
      {
        id: 'tx_seed_1',
        type: 'income',
        title: 'Monthly Salary',
        amount: 185000,
        category: 'salary',
        date: getOffsetDateKey(-5),
        note: 'Main paycheck',
        createdAt: nowIso,
      },
      {
        id: 'tx_seed_2',
        type: 'expense',
        title: 'MTN Data Bundle',
        amount: 8000,
        category: 'bills',
        date: getOffsetDateKey(-3),
        note: 'Monthly plan',
        createdAt: nowIso,
      },
      {
        id: 'tx_seed_3',
        type: 'expense',
        title: 'Bolt Ride & Commute',
        amount: 4500,
        category: 'transport',
        date: getOffsetDateKey(-1),
        note: '',
        createdAt: nowIso,
      },
      {
        id: 'tx_seed_4',
        type: 'expense',
        title: 'Lunch & Drinks',
        amount: 5200,
        category: 'food',
        date: today,
        note: 'Takeout meal',
        createdAt: nowIso,
      },
      {
        id: 'tx_seed_5',
        type: 'expense',
        title: 'Emergency Fund Transfer',
        amount: 30000,
        category: 'savings',
        date: getOffsetDateKey(-4),
        note: 'Monthly target',
        createdAt: nowIso,
      },
    ],
    notes: [
      {
        id: 'note_seed_1',
        title: 'Welcome to DayTrack',
        content:
          'Everything you save — tasks, habits, Naira expenses, and notes — is stored right on your device and stays here when you reopen the app.\n\nTip: Tap the gear icon on Home anytime to install DayTrack to your Android home screen or export a backup.',
        tag: 'Personal',
        pinned: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'note_seed_2',
        title: 'Weekend reset checklist',
        content:
          '- Tidy desk and laundry\n- Check next week deadlines\n- Top up transport & food budget\n- One hour offline reading',
        tag: 'Lists',
        pinned: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'note_seed_3',
        title: 'Ideas to explore',
        content:
          'Start tracking small daily expenses for 30 days to spot patterns and boost monthly savings effortlessly.',
        tag: 'Ideas',
        pinned: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
  };
}

export function buildEmptyData() {
  return {
    version: SCHEMA_VERSION,
    preferences: {
      hideBalance: false,
      userName: '',
    },
    tasks: [],
    habits: [],
    transactions: [],
    notes: [],
  };
}
