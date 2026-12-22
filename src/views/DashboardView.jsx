import {
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Wallet,
  ChevronRight,
  Settings,
  Pin,
  Plus,
} from 'lucide-react';
import ProgressRing from '../components/ProgressRing';
import { useDayTrack } from '../store/useDayTrackStore';
import {
  formatDueLabel,
  formatFullDate,
  formatNaira,
  formatRelativeTimestamp,
  getGreeting,
  getHabitStreak,
  getLast7Days,
  getTodayKey,
  getWeeklyHabitRate,
} from '../utils/format';

export default function DashboardView({
  onNavigate,
  onOpenSettings,
  onQuickAdd,
  showToast,
}) {
  const {
    preferences,
    tasks,
    habits,
    transactions,
    notes,
    toggleTask,
    toggleHabitDay,
  } = useDayTrack();

  const todayKey = getTodayKey();
  const last7Days = getLast7Days();

  const completedTasks = tasks.filter((t) => t.completed);
  const pendingTasks = tasks.filter((t) => !t.completed);
  const todayTasks = tasks.filter((t) => t.dueDate === todayKey);
  const todayCompletedTasks = todayTasks.filter((t) => t.completed).length;

  const habitsDoneToday = habits.filter((h) => h.history?.[todayKey]).length;

  // Overall progress combines today's tasks (fallback to all tasks if none due today) + today's habits
  const taskPoolTotal = todayTasks.length > 0 ? todayTasks.length : tasks.length;
  const taskPoolDone =
    todayTasks.length > 0 ? todayCompletedTasks : completedTasks.length;
  const combinedTotal = taskPoolTotal + habits.length;
  const combinedDone = taskPoolDone + habitsDoneToday;
  const overallPercent =
    combinedTotal > 0 ? Math.round((combinedDone / combinedTotal) * 100) : 0;

  const weeklyAvg =
    habits.length > 0
      ? Math.round(
          habits.reduce(
            (sum, h) => sum + getWeeklyHabitRate(h.history, last7Days).percent,
            0
          ) / habits.length
        )
      : 0;

  const totalIncome = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalExpenses = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const balance = totalIncome - totalExpenses;

  const priorityWeight = { high: 3, medium: 2, low: 1 };
  const focusTasks = [...pendingTasks]
    .sort((a, b) => {
      const aToday = a.dueDate <= todayKey ? 1 : 0;
      const bToday = b.dueDate <= todayKey ? 1 : 0;
      if (aToday !== bToday) return bToday - aToday;
      return (priorityWeight[b.priority] || 1) - (priorityWeight[a.priority] || 1);
    })
    .slice(0, 3);

  const featuredNote =
    notes.find((n) => n.pinned) ||
    [...notes].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))[0];

  const greetingName = preferences.userName?.trim()
    ? `, ${preferences.userName.trim()}`
    : '';

  let statusHeadline = 'Ready to plan your day';
  let statusCopy = 'Add your top tasks or habits to start tracking progress.';
  if (combinedTotal > 0) {
    if (overallPercent === 100) {
      statusHeadline = 'All caught up today';
      statusCopy = 'You finished every scheduled task and daily habit.';
    } else if (overallPercent >= 65) {
      statusHeadline = 'Strong momentum';
      statusCopy = `${combinedTotal - combinedDone} item${
        combinedTotal - combinedDone === 1 ? '' : 's'
      } left to wrap up today.`;
    } else if (overallPercent >= 30) {
      statusHeadline = 'Making steady progress';
      statusCopy = `Keep going — ${combinedDone} of ${combinedTotal} done so far.`;
    } else {
      statusHeadline = 'A fresh start awaits';
      statusCopy = `${pendingTasks.length} pending task${
        pendingTasks.length === 1 ? '' : 's'
      } and ${habits.length - habitsDoneToday} habit${
        habits.length - habitsDoneToday === 1 ? '' : 's'
      } remaining.`;
    }
  }

  return (
    <section className="view-container" aria-label="Dashboard">
      <header className="page-header">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '11px',
            minWidth: 0,
          }}
        >
          <div className="brand-mark">
            <img src="./icons/icon-192.png" alt="DayTrack logo" />
          </div>
          <div className="page-header__left">
            <span className="page-header__eyebrow">
              {getGreeting()}
              {greetingName}
            </span>
            <h1 className="page-header__title">DayTrack</h1>
          </div>
        </div>
        <div className="page-header__actions">
          <button
            id="btn-open-settings"
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label="Open settings and data backup"
          >
            <Settings size={19} />
          </button>
        </div>
      </header>

      <p
        style={{
          fontSize: 'var(--text-sm)',
          color: 'var(--text-secondary)',
          marginTop: '-10px',
          paddingLeft: '2px',
        }}
      >
        {formatFullDate()}
      </p>

      {/* Hero Daily Progress Card */}
      <article className="card card--hero">
        <div className="hero-progress">
          <div className="hero-progress__info">
            <span className="hero-progress__kicker">Daily Overview</span>
            <h2 className="hero-progress__title">{statusHeadline}</h2>
            <p className="hero-progress__desc">{statusCopy}</p>
            <div className="hero-progress__meta">
              <span className="meta-pill tabular">
                <CheckCircle2 size={13} color="#a78bfa" />
                {completedTasks.length}/{tasks.length} Tasks
              </span>
              <span className="meta-pill tabular">
                <Flame size={13} color="#fbbf24" />
                {habitsDoneToday}/{habits.length} Habits
              </span>
            </div>
          </div>
          <ProgressRing
            percent={overallPercent}
            size={102}
            strokeWidth={9}
            label="Today"
            gradientId="dashRingGrad"
          />
        </div>
      </article>

      {/* Quick Overview Metrics */}
      <div className="stats-grid">
        <button
          id="stat-completed-tasks"
          type="button"
          className="stat-card"
          onClick={() => onNavigate('tasks', { filter: 'completed' })}
        >
          <div className="stat-card__top">
            <span className="stat-card__icon stat-card__icon--green">
              <CheckCircle2 size={17} />
            </span>
            <ChevronRight size={15} color="var(--text-tertiary)" />
          </div>
          <div>
            <div className="stat-card__value">{completedTasks.length}</div>
            <div className="stat-card__label">Completed Tasks</div>
          </div>
        </button>

        <button
          id="stat-pending-tasks"
          type="button"
          className="stat-card"
          onClick={() => onNavigate('tasks', { filter: 'pending' })}
        >
          <div className="stat-card__top">
            <span className="stat-card__icon stat-card__icon--amber">
              <Clock size={17} />
            </span>
            <ChevronRight size={15} color="var(--text-tertiary)" />
          </div>
          <div>
            <div className="stat-card__value">{pendingTasks.length}</div>
            <div className="stat-card__label">Pending Tasks</div>
          </div>
        </button>

        <button
          id="stat-habit-consistency"
          type="button"
          className="stat-card"
          onClick={() => onNavigate('habits')}
        >
          <div className="stat-card__top">
            <span className="stat-card__icon stat-card__icon--purple">
              <Flame size={17} />
            </span>
            <ChevronRight size={15} color="var(--text-tertiary)" />
          </div>
          <div>
            <div className="stat-card__value">{weeklyAvg}%</div>
            <div className="stat-card__label">Weekly Habits</div>
          </div>
        </button>

        <button
          id="stat-balance"
          type="button"
          className="stat-card"
          onClick={() => onNavigate('expenses')}
        >
          <div className="stat-card__top">
            <span className="stat-card__icon stat-card__icon--blue">
              <Wallet size={17} />
            </span>
            <ChevronRight size={15} color="var(--text-tertiary)" />
          </div>
          <div>
            <div className="stat-card__value">
              {preferences.hideBalance ? '₦••••' : formatNaira(balance)}
            </div>
            <div className="stat-card__label">Balance</div>
          </div>
        </button>
      </div>

      {/* Priority Tasks Snapshot */}
      <div className="section-header">
        <h2 className="section-title">Up Next</h2>
        <button
          type="button"
          className="section-link"
          onClick={() => onNavigate('tasks')}
        >
          All tasks <ChevronRight size={14} />
        </button>
      </div>

      {focusTasks.length > 0 ? (
        <div className="item-list">
          {focusTasks.map((task) => {
            const due = formatDueLabel(task.dueDate, task.dueTime);
            return (
              <div key={task.id} className="task-card">
                <div className="task-card__check">
                  <button
                    type="button"
                    className={`check-circle check-circle--${task.priority}`}
                    aria-label={`Mark "${task.title}" completed`}
                    onClick={() => {
                      toggleTask(task.id);
                      showToast('Task completed!');
                    }}
                  >
                    <Check size={14} strokeWidth={3} />
                  </button>
                </div>
                <div
                  className="task-card__body"
                  onClick={() => onNavigate('tasks')}
                >
                  <div className="task-card__title">{task.title}</div>
                  <div className="task-card__meta">
                    <span className={`badge badge--${task.priority}`}>
                      {task.priority}
                    </span>
                    <span
                      className={`due-tag ${
                        due.status === 'overdue'
                          ? 'due-tag--overdue'
                          : due.status === 'today'
                          ? 'due-tag--today'
                          : ''
                      }`}
                    >
                      {due.text}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card card--compact" style={{ textAlign: 'center', padding: '20px' }}>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: '10px' }}>
            {tasks.length === 0
              ? 'No tasks added yet.'
              : 'Every pending task is done for now.'}
          </p>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => onQuickAdd('tasks')}
          >
            <Plus size={14} /> Add a task
          </button>
        </div>
      )}

      {/* Today's Habits Quick Check-in */}
      {habits.length > 0 && (
        <>
          <div className="section-header">
            <h2 className="section-title">Today&rsquo;s Habits</h2>
            <button
              type="button"
              className="section-link"
              onClick={() => onNavigate('habits')}
            >
              View week <ChevronRight size={14} />
            </button>
          </div>
          <div className="habit-pills">
            {habits.slice(0, 4).map((habit) => {
              const done = Boolean(habit.history?.[todayKey]);
              const streak = getHabitStreak(habit.history);
              return (
                <button
                  key={habit.id}
                  type="button"
                  className={`habit-pill ${done ? 'habit-pill--done' : ''}`}
                  onClick={() => toggleHabitDay(habit.id, todayKey)}
                >
                  <span className="habit-pill__left">
                    <span
                      className={`check-circle ${done ? 'check-circle--done' : ''}`}
                      style={
                        !done ? { borderColor: habit.color || 'var(--border-strong)' } : undefined
                      }
                    >
                      <Check size={14} strokeWidth={3} />
                    </span>
                    <span
                      className="habit-pill__name"
                      style={{
                        textDecoration: done ? 'line-through' : 'none',
                        color: done ? 'var(--text-secondary)' : 'var(--text-primary)',
                      }}
                    >
                      {habit.name}
                    </span>
                  </span>
                  <span className="habit-pill__streak tabular">
                    <Flame size={13} color={streak > 0 ? '#fbbf24' : 'var(--text-tertiary)'} />
                    {streak}d
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Featured / Pinned Note */}
      {featuredNote && (
        <>
          <div className="section-header">
            <h2 className="section-title">
              {featuredNote.pinned ? 'Pinned Note' : 'Latest Note'}
            </h2>
            <button
              type="button"
              className="section-link"
              onClick={() => onNavigate('notes')}
            >
              All notes <ChevronRight size={14} />
            </button>
          </div>
          <button
            type="button"
            className={`note-card ${featuredNote.pinned ? 'note-card--pinned' : ''}`}
            onClick={() => onNavigate('notes')}
          >
            <div className="note-card__top">
              <span className="note-card__title">{featuredNote.title}</span>
              {featuredNote.pinned && <Pin size={14} color="var(--accent-soft)" />}
            </div>
            {featuredNote.content && (
              <p className="note-card__excerpt" style={{ WebkitLineClamp: 2 }}>
                {featuredNote.content}
              </p>
            )}
            <div className="note-card__footer">
              <span className="badge badge--accent">{featuredNote.tag}</span>
              <span className="note-card__date">
                {formatRelativeTimestamp(featuredNote.updatedAt)}
              </span>
            </div>
          </button>
        </>
      )}
    </section>
  );
}
