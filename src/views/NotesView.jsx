import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  X,
  Pin,
  Trash2,
  StickyNote,
  LayoutGrid,
  List,
} from 'lucide-react';
import BottomSheet from '../components/BottomSheet';
import EmptyState from '../components/EmptyState';
import { useDayTrack } from '../store/useDayTrackStore';
import { NOTE_TAGS } from '../data/constants';
import { formatRelativeTimestamp } from '../utils/format';

const EMPTY_FORM = () => ({
  title: '',
  content: '',
  tag: 'Personal',
  pinned: false,
});

export default function NotesView({ autoOpenNew = false, onConsumedAction, showToast }) {
  const { notes, addNote, updateNote, togglePinNote, deleteNote, restoreNote } =
    useDayTrack();

  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState('All');
  const [twoCol, setTwoCol] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(Boolean(autoOpenNew));
  const [editingNote, setEditingNote] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (autoOpenNew) {
      onConsumedAction?.();
    }
  }, [autoOpenNew, onConsumedAction]);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        if (activeTag !== 'All' && n.tag !== activeTag) return false;
        if (q) {
          const hitTitle = (n.title || '').toLowerCase().includes(q);
          const hitBody = (n.content || '').toLowerCase().includes(q);
          const hitTag = (n.tag || '').toLowerCase().includes(q);
          if (!hitTitle && !hitBody && !hitTag) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return (b.updatedAt || '').localeCompare(a.updatedAt || '');
      });
  }, [notes, query, activeTag]);

  const openNewSheet = () => {
    setEditingNote(null);
    setForm({
      ...EMPTY_FORM(),
      tag: activeTag !== 'All' ? activeTag : 'Personal',
    });
    setSheetOpen(true);
  };

  const openEditSheet = (note) => {
    setEditingNote(note);
    setForm({
      title: note.title || '',
      content: note.content || '',
      tag: note.tag || 'Personal',
      pinned: Boolean(note.pinned),
    });
    setSheetOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() && !form.content.trim()) {
      showToast('Write a title or note first');
      return;
    }

    if (editingNote) {
      updateNote(editingNote.id, form);
      showToast('Note saved');
    } else {
      addNote(form);
      showToast('Note created');
    }
    setSheetOpen(false);
  };

  const handleDelete = (note) => {
    const removed = deleteNote(note.id);
    if (removed) {
      showToast('Note deleted', 'Undo', () => restoreNote(removed));
    }
  };

  const wordCount = form.content.trim()
    ? form.content.trim().split(/\s+/).length
    : 0;

  return (
    <section className="view-container" aria-label="Notes">
      <header className="page-header">
        <div className="page-header__left">
          <h1 className="page-header__title">Notes</h1>
          <p className="page-header__subtitle tabular">
            {notes.length} {notes.length === 1 ? 'note' : 'notes'} saved locally
          </p>
        </div>
        <div className="page-header__actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setTwoCol((v) => !v)}
            aria-label={twoCol ? 'Switch to list layout' : 'Switch to grid layout'}
          >
            {twoCol ? <List size={18} /> : <LayoutGrid size={18} />}
          </button>
        </div>
      </header>

      <div className="search-box">
        <Search size={16} className="search-box__icon" />
        <input
          id="notes-search"
          type="text"
          className="input search-box__input"
          placeholder="Search notes and ideas..."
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

      <div className="chip-row" role="tablist" aria-label="Note categories">
        {['All', ...NOTE_TAGS].map((tag) => (
          <button
            key={tag}
            id={`note-tag-${tag.toLowerCase()}`}
            type="button"
            role="tab"
            aria-selected={activeTag === tag}
            className={`chip ${activeTag === tag ? 'chip--active' : ''}`}
            onClick={() => setActiveTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      {filteredNotes.length === 0 ? (
        <EmptyState
          icon={<StickyNote size={22} />}
          title={query ? 'No matching notes' : 'Capture your thoughts'}
          description={
            query
              ? 'Try another search term or switch the category filter.'
              : 'Keep personal ideas, quick lists, plans, and journal notes organised.'
          }
          action={
            !query && (
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={openNewSheet}
              >
                <Plus size={15} /> Write Note
              </button>
            )
          }
        />
      ) : (
        <div className={`notes-grid ${twoCol ? 'notes-grid--two' : ''}`}>
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className={`note-card ${note.pinned ? 'note-card--pinned' : ''}`}
              role="button"
              tabIndex={0}
              onClick={() => openEditSheet(note)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') openEditSheet(note);
              }}
            >
              <div className="note-card__top">
                <h3 className="note-card__title">{note.title}</h3>
                <button
                  type="button"
                  className="icon-btn icon-btn--ghost"
                  style={{ width: '28px', height: '28px' }}
                  aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePinNote(note.id);
                  }}
                >
                  <Pin
                    size={14}
                    color={note.pinned ? 'var(--accent-soft)' : 'var(--text-tertiary)'}
                    fill={note.pinned ? 'var(--accent-soft)' : 'none'}
                  />
                </button>
              </div>
              {note.content && (
                <p className="note-card__excerpt">{note.content}</p>
              )}
              <div className="note-card__footer">
                <span className="badge badge--accent">{note.tag}</span>
                <span className="note-card__date">
                  {formatRelativeTimestamp(note.updatedAt)}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <button
        id="fab-add-note"
        type="button"
        className="fab"
        onClick={openNewSheet}
        aria-label="Write new note"
      >
        <Plus size={20} strokeWidth={2.4} />
        <span>New Note</span>
      </button>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editingNote ? 'Edit Note' : 'New Note'}
        id="note-sheet"
      >
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label className="field__label" htmlFor="note-title">
              Title
            </label>
            <input
              id="note-title"
              type="text"
              className="input"
              placeholder="Give your note a title..."
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              autoFocus
            />
          </div>

          <div className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="field__label">Category</span>
              <button
                type="button"
                className={`chip ${form.pinned ? 'chip--active' : ''}`}
                style={{ padding: '4px 10px' }}
                onClick={() => setForm({ ...form, pinned: !form.pinned })}
              >
                <Pin size={12} fill={form.pinned ? 'currentColor' : 'none'} />
                {form.pinned ? 'Pinned' : 'Pin'}
              </button>
            </div>
            <div className="chip-row">
              {NOTE_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`chip ${form.tag === tag ? 'chip--active' : ''}`}
                  onClick={() => setForm({ ...form, tag })}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="note-content">
              Content
            </label>
            <textarea
              id="note-content"
              className="textarea textarea--tall"
              placeholder="Start writing your thoughts, lists, or ideas..."
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
            <span
              style={{
                fontSize: '0.7rem',
                color: 'var(--text-tertiary)',
                textAlign: 'right',
              }}
            >
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
          </div>

          <div className="sheet-actions">
            {editingNote && (
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => {
                  handleDelete(editingNote);
                  setSheetOpen(false);
                }}
                aria-label="Delete note"
              >
                <Trash2 size={17} />
              </button>
            )}
            <button
              id="btn-save-note"
              type="submit"
              className="btn btn--primary btn--full"
            >
              {editingNote ? 'Save Note' : 'Create Note'}
            </button>
          </div>
        </form>
      </BottomSheet>
    </section>
  );
}
