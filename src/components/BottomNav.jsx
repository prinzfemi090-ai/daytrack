import {
  LayoutGrid,
  CheckSquare,
  Flame,
  Wallet,
  StickyNote,
} from 'lucide-react';

const TAB_ITEMS = [
  { id: 'dashboard', label: 'Home', Icon: LayoutGrid },
  { id: 'tasks', label: 'Tasks', Icon: CheckSquare },
  { id: 'habits', label: 'Habits', Icon: Flame },
  { id: 'expenses', label: 'Expenses', Icon: Wallet },
  { id: 'notes', label: 'Notes', Icon: StickyNote },
];

export default function BottomNav({ activeTab, onChange }) {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {TAB_ITEMS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            id={`nav-${id}`}
            type="button"
            className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
            onClick={() => onChange(id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="nav-item__icon-wrap">
              <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
