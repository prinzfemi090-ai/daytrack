import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Wallet,
  Utensils,
  Car,
  Smartphone,
  ShoppingBag,
  HeartPulse,
  Film,
  PiggyBank,
  Briefcase,
  Laptop,
  Gift,
  Tag,
  BarChart3,
} from 'lucide-react';
import BottomSheet from '../components/BottomSheet';
import EmptyState from '../components/EmptyState';
import { useDayTrack } from '../store/useDayTrackStore';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/constants';
import {
  formatNaira,
  formatShortDate,
  getCurrentMonthLabel,
  getTodayKey,
  isInCurrentMonth,
} from '../utils/format';

const CATEGORY_ICON_MAP = {
  food: Utensils,
  transport: Car,
  bills: Smartphone,
  shopping: ShoppingBag,
  health: HeartPulse,
  entertainment: Film,
  savings: PiggyBank,
  salary: Briefcase,
  freelance: Laptop,
  business: Briefcase,
  gift: Gift,
  other: Tag,
  other_in: Tag,
};

const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

function getCategoryMeta(id) {
  return ALL_CATEGORIES.find((c) => c.id === id) || { id, label: 'Other', color: '#94a3b8' };
}

const EMPTY_FORM = (defaultType = 'expense') => ({
  type: defaultType,
  title: '',
  amount: '',
  category: defaultType === 'income' ? 'salary' : 'food',
  date: getTodayKey(),
  note: '',
});

export default function ExpensesView({ autoOpenNew = false, onConsumedAction, showToast }) {
  const {
    preferences,
    updatePreferences,
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    restoreTransaction,
  } = useDayTrack();

  const [period, setPeriod] = useState('month'); // 'month' | 'all'
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'expense' | 'income'
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(Boolean(autoOpenNew));
  const [editingTx, setEditingTx] = useState(null);
  const [form, setForm] = useState(() => EMPTY_FORM('expense'));

  useEffect(() => {
    if (autoOpenNew) {
      onConsumedAction?.();
    }
  }, [autoOpenNew, onConsumedAction]);

  const periodTransactions = useMemo(() => {
    return period === 'month'
      ? transactions.filter((tx) => isInCurrentMonth(tx.date))
      : transactions;
  }, [transactions, period]);

  const summary = useMemo(() => {
    const income = periodTransactions
      .filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const expenses = periodTransactions
      .filter((tx) => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);
    return { income, expenses, balance: income - expenses };
  }, [periodTransactions]);

  const filteredTransactions = useMemo(() => {
    return [...periodTransactions]
      .filter((tx) => typeFilter === 'all' || tx.type === typeFilter)
      .sort((a, b) => {
        const dateCmp = (b.date || '').localeCompare(a.date || '');
        if (dateCmp !== 0) return dateCmp;
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });
  }, [periodTransactions, typeFilter]);

  const expenseBreakdown = useMemo(() => {
    const totals = {};
    let maxVal = 0;
    periodTransactions
      .filter((tx) => tx.type === 'expense')
      .forEach((tx) => {
        totals[tx.category] = (totals[tx.category] || 0) + tx.amount;
        if (totals[tx.category] > maxVal) maxVal = totals[tx.category];
      });

    return Object.entries(totals)
      .map(([catId, amount]) => ({
        ...getCategoryMeta(catId),
        amount,
        share: summary.expenses > 0 ? Math.round((amount / summary.expenses) * 100) : 0,
        barWidth: maxVal > 0 ? Math.round((amount / maxVal) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [periodTransactions, summary.expenses]);

  const mask = (value) => (preferences.hideBalance ? '₦•••••' : formatNaira(value));

  const openNewSheet = (defaultType = 'expense') => {
    setEditingTx(null);
    setForm(EMPTY_FORM(defaultType));
    setSheetOpen(true);
  };

  const openEditSheet = (tx) => {
    setEditingTx(tx);
    setForm({
      type: tx.type,
      title: tx.title,
      amount: String(tx.amount),
      category: tx.category,
      date: tx.date || getTodayKey(),
      note: tx.note || '',
    });
    setSheetOpen(true);
  };

  const handleTypeSwitch = (nextType) => {
    const defaultCat = nextType === 'income' ? 'salary' : 'food';
    const validList = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const stillValid = validList.some((c) => c.id === form.category);
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: stillValid ? prev.category : defaultCat,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(String(form.amount).replace(/,/g, ''));
    if (!form.title.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      showToast('Enter a description and valid amount');
      return;
    }

    if (editingTx) {
      updateTransaction(editingTx.id, {
        type: form.type,
        title: form.title.trim(),
        amount: numericAmount,
        category: form.category,
        date: form.date,
        note: form.note.trim(),
      });
      showToast('Transaction updated');
    } else {
      addTransaction({ ...form, amount: numericAmount });
      showToast(form.type === 'income' ? 'Income recorded' : 'Expense recorded');
    }
    setSheetOpen(false);
  };

  const handleDelete = (tx) => {
    const removed = deleteTransaction(tx.id);
    if (removed) {
      showToast('Entry deleted', 'Undo', () => restoreTransaction(removed));
    }
  };

  const activeCategoryOptions =
    form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <section className="view-container" aria-label="Expense Tracker">
      <header className="page-header">
        <div className="page-header__left">
          <h1 className="page-header__title">Expenses</h1>
          <p className="page-header__subtitle">
            {period === 'month' ? getCurrentMonthLabel() : 'All time'} · Nigerian Naira (₦)
          </p>
        </div>
        <div className="page-header__actions">
          <button
            id="btn-toggle-breakdown"
            type="button"
            className={`icon-btn ${showBreakdown ? 'icon-btn--active' : ''}`}
            onClick={() => setShowBreakdown((v) => !v)}
            aria-label="Toggle category breakdown"
          >
            <BarChart3 size={18} />
          </button>
          <button
            id="btn-toggle-balance-eye"
            type="button"
            className="icon-btn"
            onClick={() =>
              updatePreferences({ hideBalance: !preferences.hideBalance })
            }
            aria-label={preferences.hideBalance ? 'Show balance' : 'Hide balance'}
          >
            {preferences.hideBalance ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </header>

      {/* Hero Remaining Balance Card */}
      <article className="card card--hero balance-card">
        <div className="balance-card__top">
          <div>
            <span className="balance-card__label">Remaining Balance</span>
            <div
              className={`balance-card__amount ${
                summary.balance < 0 ? 'balance-card__amount--negative' : ''
              }`}
            >
              {mask(summary.balance)}
            </div>
          </div>
          <div className="chip-row">
            <button
              type="button"
              className={`chip ${period === 'month' ? 'chip--active' : ''}`}
              style={{ padding: '6px 11px' }}
              onClick={() => setPeriod('month')}
            >
              Month
            </button>
            <button
              type="button"
              className={`chip ${period === 'all' ? 'chip--active' : ''}`}
              style={{ padding: '6px 11px' }}
              onClick={() => setPeriod('all')}
            >
              All
            </button>
          </div>
        </div>

        <div className="balance-split">
          <div className="balance-metric">
            <span className="balance-metric__icon balance-metric__icon--in">
              <ArrowDownLeft size={16} />
            </span>
            <div className="balance-metric__text">
              <span className="balance-metric__label">Income</span>
              <span className="balance-metric__val" style={{ color: 'var(--success)' }}>
                {mask(summary.income)}
              </span>
            </div>
          </div>

          <div className="balance-metric">
            <span className="balance-metric__icon balance-metric__icon--out">
              <ArrowUpRight size={16} />
            </span>
            <div className="balance-metric__text">
              <span className="balance-metric__label">Spent</span>
              <span className="balance-metric__val">{mask(summary.expenses)}</span>
            </div>
          </div>
        </div>
      </article>

      {/* Spending Breakdown Card */}
      {showBreakdown && (
        <article className="card">
          <div className="section-header" style={{ padding: 0, marginBottom: '12px' }}>
            <h2 className="section-title">Spending by Category</h2>
            <span className="badge badge--neutral tabular">
              {expenseBreakdown.length} categories
            </span>
          </div>
          {expenseBreakdown.length === 0 ? (
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
              No expenses recorded in this period yet.
            </p>
          ) : (
            <div className="breakdown-list">
              {expenseBreakdown.map((item) => (
                <div key={item.id} className="breakdown-item">
                  <div className="breakdown-item__top">
                    <span className="breakdown-item__name">
                      <span
                        className="habit-dot"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.label}
                    </span>
                    <span className="breakdown-item__val">
                      {mask(item.amount)} ({item.share}%)
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-bar__fill"
                      style={{
                        width: `${item.barWidth}%`,
                        background: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      )}

      {/* Filter Chips */}
      <div className="chip-row" role="tablist" aria-label="Transaction filters">
        {[
          { id: 'all', label: 'All' },
          { id: 'expense', label: 'Expenses' },
          { id: 'income', label: 'Income' },
        ].map((chip) => (
          <button
            key={chip.id}
            id={`tx-filter-${chip.id}`}
            type="button"
            role="tab"
            aria-selected={typeFilter === chip.id}
            className={`chip ${typeFilter === chip.id ? 'chip--active' : ''}`}
            onClick={() => setTypeFilter(chip.id)}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Transactions List */}
      {filteredTransactions.length === 0 ? (
        <EmptyState
          icon={<Wallet size={22} />}
          title="No transactions yet"
          description="Record your income and daily spending in Naira to track your remaining balance."
          action={
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => openNewSheet('expense')}
            >
              <Plus size={15} /> Log Transaction
            </button>
          }
        />
      ) : (
        <div className="item-list">
          {filteredTransactions.map((tx) => {
            const cat = getCategoryMeta(tx.category);
            const Icon = CATEGORY_ICON_MAP[tx.category] || Tag;
            const isIncome = tx.type === 'income';
            return (
              <div
                key={tx.id}
                className="tx-card"
                role="button"
                tabIndex={0}
                onClick={() => openEditSheet(tx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') openEditSheet(tx);
                }}
              >
                <span
                  className="tx-card__icon"
                  style={{
                    color: cat.color,
                    background: `${cat.color}1f`,
                  }}
                >
                  <Icon size={18} />
                </span>
                <div className="tx-card__info">
                  <span className="tx-card__title">{tx.title}</span>
                  <span className="tx-card__meta">
                    {cat.label} · {formatShortDate(tx.date)}
                  </span>
                </div>
                <span
                  className={`tx-card__amount ${
                    isIncome ? 'tx-card__amount--income' : 'tx-card__amount--expense'
                  }`}
                >
                  {preferences.hideBalance
                    ? '••••'
                    : `${isIncome ? '+' : '-'}${formatNaira(tx.amount)}`}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <button
        id="fab-add-transaction"
        type="button"
        className="fab"
        onClick={() => openNewSheet('expense')}
        aria-label="Log income or expense"
      >
        <Plus size={20} strokeWidth={2.4} />
        <span>Add Entry</span>
      </button>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editingTx ? 'Edit Transaction' : 'New Transaction'}
        id="tx-sheet"
      >
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="segmented" role="group" aria-label="Transaction type">
            <button
              id="tx-type-expense"
              type="button"
              className={`segmented__btn segmented__btn--expense ${
                form.type === 'expense' ? 'segmented__btn--active' : ''
              }`}
              onClick={() => handleTypeSwitch('expense')}
            >
              <ArrowUpRight size={16} /> Expense
            </button>
            <button
              id="tx-type-income"
              type="button"
              className={`segmented__btn segmented__btn--income ${
                form.type === 'income' ? 'segmented__btn--active' : ''
              }`}
              onClick={() => handleTypeSwitch('income')}
            >
              <ArrowDownLeft size={16} /> Income
            </button>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="tx-amount">
              Amount (NGN)
            </label>
            <div className="input-prefix-wrap">
              <span className="input-prefix">₦</span>
              <input
                id="tx-amount"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                className="input input--with-prefix"
                placeholder="0"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
                autoFocus
              />
            </div>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="tx-title">
              Title
            </label>
            <input
              id="tx-title"
              type="text"
              className="input"
              placeholder={
                form.type === 'income'
                  ? 'e.g. Monthly salary or freelance gig'
                  : 'e.g. Lunch, Bolt ride, MTN data'
              }
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label className="field__label" htmlFor="tx-category">
                Category
              </label>
              <select
                id="tx-category"
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {activeCategoryOptions.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field__label" htmlFor="tx-date">
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                className="input"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="tx-note">
              Note (optional)
            </label>
            <input
              id="tx-note"
              type="text"
              className="input"
              placeholder="Optional memo..."
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </div>

          <div className="sheet-actions">
            {editingTx && (
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => {
                  handleDelete(editingTx);
                  setSheetOpen(false);
                }}
                aria-label="Delete transaction"
              >
                <Trash2 size={17} />
              </button>
            )}
            <button
              id="btn-save-tx"
              type="submit"
              className="btn btn--primary btn--full"
            >
              {editingTx ? 'Save Changes' : 'Save Transaction'}
            </button>
          </div>
        </form>
      </BottomSheet>
    </section>
  );
}
