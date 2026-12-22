import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Plus,
  Calendar,
  Pencil,
  Trash2,
  CheckSquare,
  Search,
  X,
} from 'lucide-react';
import BottomSheet from '../components/BottomSheet';
import EmptyState from '../components/EmptyState';
import { useDayTrack } from '../store/useDayTrackStore';
import { TASK_PRIORITIES } from '../data/constants';
import { formatDueLabel, getTodayKey } from '../utils/format';

const EMPTY_FORM = () => ({
  title: '',
  description: '',
  priority: 'medium',
  dueDate: getTodayKey(),
  dueTime: '',
});

export default function TasksView({ initialFilter = 'all', autoOpenNew = false, onConsumedAction, showToast }) {
  const { tasks, addTask, updateTask, toggleTask, deleteTask, restoreTask } =
    useDayTrack();

  const [filter, setFilter] = useState(initialFilter || 'all');
  const [query, setQuery] = useState('');
  const [sheetOpen, setSheetOpen] = useState(Boolean(autoOpenNew));
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (autoOpenNew) {
      onConsumedAction?.();
    }
  }, [autoOpenNew, onConsumedAction]);

  const todayKey = getTodayKey();

  const counts = useMemo(
    () => ({
      all: tasks.length,
      today: tasks.filter((t) => t.dueDate === todayKey).length,
      pending: tasks.filter((t) => !t.completed).length,
      completed: tasks.filter((t) => t.completed).length,
    }),
    [tasks, todayKey]
  );

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const weight = { high: 3, medium: 2, low: 1 };

    return [...tasks]
      .filter((t) => {
        if (filter === 'today' && t.dueDate !== todayKey) return false;
        if (filter === 'pending' && t.completed) return false;
        if (filter === 'completed' && !t.completed) return false;
        if (q) {
          const matchTitle = t.title.toLowerCase().includes(q);
          const matchDesc = (t.description || '').toLowerCase().includes(q);
          if (!matchTitle && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        const da = a.dueDate || '9999-12-31';
        const db = b.dueDate || '9999-12-31';
        if (da !== db) return da.localeCompare(db);
        return (weight[b.priority] || 1) - (weight[a.priority] || 1);
      });
  }, [tasks, filter, query, todayKey]);

  const openNewSheet = () => {
    setEditingTask(null);
    setForm(EMPTY_FORM());
    setSheetOpen(true);
  };

  const openEditSheet = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority || 'medium',
      dueDate: task.dueDate || getTodayKey(),
      dueTime: task.dueTime || '',
    });
    setSheetOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editingTask) {
      updateTask(editingTask.id, {
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        dueDate: form.dueDate,
        dueTime: form.dueTime,
      });
      showToast('Task updated');
    } else {
      addTask(form);
      showToast('Task added');
    }
    setSheetOpen(false);
  };

  const handleDelete = (task) => {
    const removed = deleteTask(task.id);
    if (removed) {
      showToast('Task deleted', 'Undo', () => restoreTask(removed));
    }
  };

  return (
    <section className="view-container" aria-label="Task Manager">
      <header className="page-header">
        <div className="page-header__left">
          <h1 className="page-header__title">Tasks</h1>
          <p className="page-header__subtitle tabular">
            {counts.pending} pending · {counts.completed} completed
          </p>
        </div>
      </header>

      <div className="search-box">
        <Search size={16} className="search-box__icon" />
        <input
          id="tasks-search"
          type="text"
          className="input search-box__input"
          placeholder="Search tasks..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            type="button"
            className="search-box__clear"
            onClick={() => setQuery('')}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="chip-row" role="tablist" aria-label="Task filters">
        {[
          { id: 'all', label: 'All' },
          { id: 'today', label: 'Today' },
          { id: 'pending', label: 'Pending' },
          { id: 'completed', label: 'Done' },
        ].map((chip) => (
          <button
            key={chip.id}
            id={`task-filter-${chip.id}`}
            type="button"
            role="tab"
            aria-selected={filter === chip.id}
            className={`chip ${filter === chip.id ? 'chip--active' : ''}`}
            onClick={() => setFilter(chip.id)}
          >
            {chip.label}
            <span className="chip__count">{counts[chip.id]}</span>
          </button>
        ))}
      </div>

      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare size={22} />}
          title={query ? 'No matching tasks' : 'Nothing here yet'}
          description={
            query
              ? 'Try a different keyword or clear the search filter.'
              : 'Create a task with a priority and deadline to stay on track.'
          }
          action={
            !query && (
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={openNewSheet}
              >
                <Plus size={15} /> New Task
              </button>
            )
          }
        />
      ) : (
        <div className="item-list">
          {filteredTasks.map((task) => {
            const due = formatDueLabel(task.dueDate, task.dueTime);
            return (
              <article
                key={task.id}
                className={`task-card ${task.completed ? 'task-card--done' : ''}`}
              >
                <div className="task-card__check">
                  <button
                    type="button"
                    className={`check-circle ${
                      task.completed
                        ? 'check-circle--done'
                        : `check-circle--${task.priority}`
                    }`}
                    aria-label={
                      task.completed
                        ? `Mark "${task.title}" incomplete`
                        : `Mark "${task.title}" complete`
                    }
                    onClick={() => toggleTask(task.id)}
                  >
                    <Check size={14} strokeWidth={3} />
                  </button>
                </div>

                <div
                  className="task-card__body"
                  onClick={() => openEditSheet(task)}
                >
                  <div className="task-card__title">{task.title}</div>
                  {task.description && (
                    <p className="task-card__desc">{task.description}</p>
                  )}
                  <div className="task-card__meta">
                    <span className={`badge badge--${task.priority}`}>
                      {task.priority}
                    </span>
                    <span
                      className={`due-tag ${
                        !task.completed && due.status === 'overdue'
                          ? 'due-tag--overdue'
                          : !task.completed && due.status === 'today'
                          ? 'due-tag--today'
                          : ''
                      }`}
                    >
                      <Calendar size={11} />
                      {due.text}
                    </span>
                  </div>
                </div>

                <div className="task-card__actions">
                  <button
                    type="button"
                    className="icon-btn icon-btn--ghost"
                    aria-label={`Edit "${task.title}"`}
                    onClick={() => openEditSheet(task)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--ghost icon-btn--danger"
                    aria-label={`Delete "${task.title}"`}
                    onClick={() => handleDelete(task)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <button
        id="fab-add-task"
        type="button"
        className="fab"
        onClick={openNewSheet}
        aria-label="Create new task"
      >
        <Plus size={20} strokeWidth={2.4} />
        <span>New Task</span>
      </button>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editingTask ? 'Edit Task' : 'New Task'}
        id="task-sheet"
      >
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label className="field__label" htmlFor="task-title">
              Task Title
            </label>
            <input
              id="task-title"
              type="text"
              className="input"
              placeholder="e.g. Finish client proposal"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              autoFocus
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="task-desc">
              Details (optional)
            </label>
            <textarea
              id="task-desc"
              className="textarea"
              style={{ minHeight: '84px' }}
              placeholder="Add any quick notes or checklist items..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="field">
            <span className="field__label">Priority</span>
            <div className="priority-picker">
              {TASK_PRIORITIES.map((p) => {
                const active = form.priority === p.id;
                return (
                  <button
                    key={p.id}
                    id={`task-priority-${p.id}`}
                    type="button"
                    className={`priority-option ${
                      active ? `priority-option--active-${p.id}` : ''
                    }`}
                    onClick={() => setForm({ ...form, priority: p.id })}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label className="field__label" htmlFor="task-due-date">
                Deadline Date
              </label>
              <input
                id="task-due-date"
                type="date"
                className="input"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="task-due-time">
                Time (optional)
              </label>
              <input
                id="task-due-time"
                type="time"
                className="input"
                value={form.dueTime}
                onChange={(e) => setForm({ ...form, dueTime: e.target.value })}
              />
            </div>
          </div>

          <div className="sheet-actions">
            {editingTask && (
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => {
                  handleDelete(editingTask);
                  setSheetOpen(false);
                }}
                aria-label="Delete task"
              >
                <Trash2 size={17} />
              </button>
            )}
            <button
              id="btn-save-task"
              type="submit"
              className="btn btn--primary btn--full"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </BottomSheet>
    </section>
  );
}
