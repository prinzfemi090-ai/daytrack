export const STORAGE_KEY = 'daytrack_v1_state';
export const SCHEMA_VERSION = 1;

export const NAV_TABS = [
  { id: 'dashboard', label: 'Home' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'habits', label: 'Habits' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'notes', label: 'Notes' },
];

export const TASK_PRIORITIES = [
  { id: 'high', label: 'High', weight: 3 },
  { id: 'medium', label: 'Medium', weight: 2 },
  { id: 'low', label: 'Low', weight: 1 },
];

export const HABIT_COLORS = [
  '#a78bfa', // violet
  '#34d399', // emerald
  '#60a5fa', // sky
  '#fbbf24', // amber
  '#f472b6', // pink
  '#2dd4bf', // teal
];

export const EXPENSE_CATEGORIES = [
  { id: 'food', label: 'Food & Dining', color: '#f59e0b' },
  { id: 'transport', label: 'Transport', color: '#60a5fa' },
  { id: 'bills', label: 'Bills & Data', color: '#a78bfa' },
  { id: 'shopping', label: 'Shopping', color: '#f472b6' },
  { id: 'health', label: 'Health', color: '#34d399' },
  { id: 'entertainment', label: 'Fun & Media', color: '#c084fc' },
  { id: 'savings', label: 'Savings', color: '#2dd4bf' },
  { id: 'other', label: 'Other', color: '#94a3b8' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', label: 'Salary', color: '#34d399' },
  { id: 'freelance', label: 'Freelance', color: '#a78bfa' },
  { id: 'business', label: 'Business', color: '#60a5fa' },
  { id: 'gift', label: 'Gift / Support', color: '#f472b6' },
  { id: 'other_in', label: 'Other Income', color: '#94a3b8' },
];

export const NOTE_TAGS = [
  'Personal',
  'Ideas',
  'Work',
  'Journal',
  'Lists',
  'Goals',
];
