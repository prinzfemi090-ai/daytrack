import { useMemo, useState } from 'react';
import { Check, Flame, Plus, Pencil, Trash2 } from 'lucide-react';
import BottomSheet from '../components/BottomSheet';
import EmptyState from '../components/EmptyState';
import { useDayTrack } from '../store/useDayTrackStore';
import { HABIT_COLORS } from '../data/constants';
import {
  getHabitStreak,
  getLast7Days,
  getTodayKey,
  getWeeklyHabitRate,
} from '../utils/format';

const EMPTY_FORM = () => ({
  name: '',
  goal: '',
  color: HABIT_COLORS[0],
});

export default function HabitsView({ showToast }) {
  const { habits, addHabit, updateHabit, toggleHabitDay, deleteHabit, restoreHabit } =
    useDayTrack();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const todayKey = getTodayKey();
  const last7Days = useMemo(() => getLast7Days(), []);

  const doneTodayCount = habits.filter((h) => h.history?.[todayKey]).length;

  const overallWeekly = useMemo(() => {
    if (habits.length === 0) return { percent: 0, totalDone: 0, totalPossible: 0 };
    const totalPossible = habits.length * last7Days.length;
    const totalDone = habits.reduce(
      (sum, h) => sum + getWeeklyHabitRate(h.history, last7Days).doneCount,
      0
    );
    return {
      percent: Math.round((totalDone / totalPossible) * 100),
      totalDone,
      totalPossible,
    };
  }, [habits, last7Days]);

  const openNewSheet = () => {
    setEditingHabit(null);
    setForm(EMPTY_FORM());
    setSheetOpen(true);
  };

  const openEditSheet = (habit) => {
    setEditingHabit(habit);
    setForm({
      name: habit.name,
      goal: habit.goal || '',
      color: habit.color || HABIT_COLORS[0],
    });
    setSheetOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingHabit) {
      updateHabit(editingHabit.id, {
        name: form.name.trim(),
        goal: form.goal.trim(),
        color: form.color,
      });
      showToast('Habit updated');
    } else {
      addHabit(form);
      showToast('Habit created');
    }
    setSheetOpen(false);
  };

  const handleDelete = (habit) => {
    const removed = deleteHabit(habit.id);
    if (removed) {
      showToast('Habit deleted', 'Undo', () => restoreHabit(removed));
    }
  };

  return (
    <section className="view-container" aria-label="Habit Tracker">
      <header className="page-header">
        <div className="page-header__left">
          <h1 className="page-header__title">Habits</h1>
          <p className="page-header__subtitle tabular">
            {doneTodayCount} of {habits.length} completed today
          </p>
        </div>
      </header>

      {/* Weekly Consistency Summary */}
      <article className="card card--hero habit-summary">
        <div className="habit-summary__top">
          <div>
            <span className="hero-progress__kicker">Weekly Consistency</span>
            <div className="habit-summary__rate tabular">
              {overallWeekly.percent}%
            </div>
          </div>
          <span className="badge badge--accent tabular">
            {overallWeekly.totalDone}/{overallWeekly.totalPossible} check-ins
          </span>
        </div>
        <div className="progress-bar" aria-hidden="true">
          <div
            className="progress-bar__fill"
            style={{ width: `${overallWeekly.percent}%` }}
          />
        </div>
        <p className="habit-summary__label">
          Tap any day below to mark it complete or update your last 7 days.
        </p>
      </article>

      {habits.length === 0 ? (
        <EmptyState
          icon={<Flame size={22} />}
          title="Start your first habit"
          description="Track simple daily routines like reading, hydration, workouts, or reflection."
          action={
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={openNewSheet}
            >
              <Plus size={15} /> Create Habit
            </button>
          }
        />
      ) : (
        <div className="item-list">
          {habits.map((habit) => {
            const doneToday = Boolean(habit.history?.[todayKey]);
            const streak = getHabitStreak(habit.history);
            const weekly = getWeeklyHabitRate(habit.history, last7Days);

            return (
              <article key={habit.id} className="card habit-card">
                <div className="habit-card__header">
                  <div className="habit-card__info">
                    <button
                      type="button"
                      className={`check-circle ${doneToday ? 'check-circle--done' : ''}`}
                      style={
                        !doneToday
                          ? { borderColor: habit.color || 'var(--border-strong)' }
                          : undefined
                      }
                      aria-label={
                        doneToday
                          ? `Unmark ${habit.name} for today`
                          : `Complete ${habit.name} for today`
                      }
                      onClick={() => toggleHabitDay(habit.id, todayKey)}
                    >
                      <Check size={14} strokeWidth={3} />
                    </button>
                    <div className="habit-card__titles">
                      <span className="habit-card__name">{habit.name}</span>
                      {habit.goal && (
                        <span className="habit-card__goal">{habit.goal}</span>
                      )}
                      <span className="habit-card__sub tabular">
                        <span className="streak-chip">
                          <Flame size={12} /> {streak}d streak
                        </span>
                        <span>· {weekly.percent}% this week</span>
                      </span>
                    </div>
                  </div>
                  <div className="task-card__actions">
                    <button
                      type="button"
                      className="icon-btn icon-btn--ghost"
                      aria-label={`Edit ${habit.name}`}
                      onClick={() => openEditSheet(habit)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--ghost icon-btn--danger"
                      aria-label={`Delete ${habit.name}`}
                      onClick={() => handleDelete(habit)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="week-grid" aria-label={`${habit.name} last 7 days`}>
                  {last7Days.map((day) => {
                    const checked = Boolean(habit.history?.[day.key]);
                    return (
                      <button
                        key={day.key}
                        type="button"
                        className={`week-day ${checked ? 'week-day--done' : ''} ${
                          day.isToday ? 'week-day--today' : ''
                        }`}
                        aria-label={`${habit.name} on ${day.short} ${day.dayNum}: ${
                          checked ? 'completed' : 'not completed'
                        }`}
                        onClick={() => toggleHabitDay(habit.id, day.key)}
                      >
                        <span className="week-day__name">{day.short}</span>
                        <span
                          className="week-day__dot"
                          style={
                            checked && habit.color
                              ? { background: habit.color, color: '#0c0c11' }
                              : undefined
                          }
                        >
                          {checked ? (
                            <Check size={13} strokeWidth={3} />
                          ) : (
                            day.dayNum
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <button
        id="fab-add-habit"
        type="button"
        className="fab"
        onClick={openNewSheet}
        aria-label="Create new habit"
      >
        <Plus size={20} strokeWidth={2.4} />
        <span>New Habit</span>
      </button>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editingHabit ? 'Edit Habit' : 'New Habit'}
        id="habit-sheet"
      >
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label className="field__label" htmlFor="habit-name">
              Habit Name
            </label>
            <input
              id="habit-name"
              type="text"
              className="input"
              placeholder="e.g. Morning Walk"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              autoFocus
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="habit-goal">
              Daily Target (optional)
            </label>
            <input
              id="habit-goal"
              type="text"
              className="input"
              placeholder="e.g. 20 minutes or 2 litres"
              value={form.goal}
              onChange={(e) => setForm({ ...form, goal: e.target.value })}
            />
          </div>

          <div className="field">
            <span className="field__label">Accent Colour</span>
            <div className="swatch-row">
              {HABIT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`swatch ${form.color === color ? 'swatch--active' : ''}`}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                  onClick={() => setForm({ ...form, color })}
                />
              ))}
            </div>
          </div>

          <div className="sheet-actions">
            {editingHabit && (
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => {
                  handleDelete(editingHabit);
                  setSheetOpen(false);
                }}
                aria-label="Delete habit"
              >
                <Trash2 size={17} />
              </button>
            )}
            <button
              id="btn-save-habit"
              type="submit"
              className="btn btn--primary btn--full"
            >
              {editingHabit ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </BottomSheet>
    </section>
  );
}
