const nairaFormatter = new Intl.NumberFormat('en-NG', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatNaira(amount) {
  const num = Number(amount) || 0;
  const abs = Math.abs(num);
  const formatted = nairaFormatter.format(abs);
  return `${num < 0 ? '-' : ''}₦${formatted}`;
}

export function formatDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey() {
  return formatDateKey(new Date());
}

export function getOffsetDateKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return formatDateKey(d);
}

export function parseDateKey(dateKey) {
  if (!dateKey) return null;
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function getLast7Days() {
  const days = [];
  const shortNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      key: formatDateKey(d),
      short: shortNames[d.getDay()],
      dayNum: d.getDate(),
      isToday: i === 0,
    });
  }
  return days;
}

export function getGreeting(hour = new Date().getHours()) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatFullDate(date = new Date()) {
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDueLabel(dateKey, time = '') {
  if (!dateKey) return { text: 'No deadline', status: 'none' };
  const today = getTodayKey();
  const tomorrow = getOffsetDateKey(1);
  const yesterday = getOffsetDateKey(-1);

  const timeSuffix = time ? ` · ${formatTime12h(time)}` : '';

  if (dateKey === today) return { text: `Today${timeSuffix}`, status: 'today' };
  if (dateKey === tomorrow) return { text: `Tomorrow${timeSuffix}`, status: 'upcoming' };
  if (dateKey === yesterday) return { text: `Yesterday${timeSuffix}`, status: 'overdue' };

  const d = parseDateKey(dateKey);
  if (!d) return { text: dateKey, status: 'upcoming' };
  const formatted = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const status = dateKey < today ? 'overdue' : 'upcoming';
  return { text: `${formatted}${timeSuffix}`, status };
}

export function formatTime12h(timeStr) {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return timeStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${mStr || '00'} ${suffix}`;
}

export function formatShortDate(dateKey) {
  const today = getTodayKey();
  const yesterday = getOffsetDateKey(-1);
  if (dateKey === today) return 'Today';
  if (dateKey === yesterday) return 'Yesterday';
  const d = parseDateKey(dateKey);
  if (!d) return dateKey || '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function formatRelativeTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function getHabitStreak(history = {}) {
  let streak = 0;
  const todayKey = getTodayKey();
  // Start from today if done today, otherwise check from yesterday so streak doesn't vanish mid-day
  let offset = history[todayKey] ? 0 : -1;
  while (true) {
    const key = getOffsetDateKey(offset);
    if (history[key]) {
      streak++;
      offset--;
    } else {
      break;
    }
  }
  return streak;
}

export function getWeeklyHabitRate(history = {}, last7Days = getLast7Days()) {
  const doneCount = last7Days.reduce((acc, day) => acc + (history[day.key] ? 1 : 0), 0);
  return {
    doneCount,
    total: last7Days.length,
    percent: Math.round((doneCount / last7Days.length) * 100),
  };
}

export function isInCurrentMonth(dateKey) {
  if (!dateKey) return false;
  const now = new Date();
  const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  return dateKey.startsWith(prefix);
}

export function getCurrentMonthLabel() {
  return new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}
