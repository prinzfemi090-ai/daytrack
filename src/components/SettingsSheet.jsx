import { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Smartphone,
  Trash2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import BottomSheet from './BottomSheet';
import { useDayTrack } from '../store/useDayTrackStore';

export default function SettingsSheet({
  open,
  onClose,
  installPrompt,
  isStandalone,
  onInstallApp,
  showToast,
}) {
  const {
    preferences,
    updatePreferences,
    exportData,
    importData,
    clearAllData,
    loadSampleData,
    tasks,
    habits,
    transactions,
    notes,
  } = useDayTrack();

  const fileInputRef = useRef(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleExport = () => {
    try {
      const json = exportData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `daytrack-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Backup exported as JSON');
    } catch {
      showToast('Could not export backup');
    }
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importData(String(reader.result || ''));
        showToast('Backup restored successfully');
        onClose();
      } catch {
        showToast('Invalid backup file');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearAllData();
    setConfirmClear(false);
    showToast('All data cleared');
    onClose();
  };

  const handleClose = () => {
    setConfirmClear(false);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      title="Settings & Data"
      id="settings-sheet"
    >
      <div className="form-stack">
        <div className="field">
          <label className="field__label" htmlFor="setting-username">
            Your Name (optional greeting)
          </label>
          <input
            id="setting-username"
            type="text"
            className="input"
            placeholder="e.g. Tobi"
            value={preferences.userName || ''}
            onChange={(e) => updatePreferences({ userName: e.target.value })}
          />
        </div>

        <hr className="divider" />

        <div className="settings-group">
          <span className="field__label">Install on Phone</span>
          {isStandalone ? (
            <div className="install-guide">
              <strong style={{ color: 'var(--success)' }}>Installed!</strong>{' '}
              DayTrack is running in standalone app mode.
            </div>
          ) : installPrompt ? (
            <button
              id="btn-install-pwa"
              type="button"
              className="btn btn--primary btn--full"
              onClick={onInstallApp}
            >
              <Smartphone size={18} />
              Install DayTrack to Home Screen
            </button>
          ) : (
            <div className="install-guide">
              <strong>Add to Home Screen (Android Chrome):</strong> Tap the{' '}
              <strong>⋮</strong> menu in the top corner and select{' '}
              <strong>&ldquo;Add to Home screen&rdquo;</strong> or{' '}
              <strong>&ldquo;Install app&rdquo;</strong>. It opens full-screen
              and works offline.
            </div>
          )}
        </div>

        <hr className="divider" />

        <div className="settings-group">
          <span className="field__label">Local Storage & Backup</span>
          <div className="settings-row">
            <div className="settings-row__info">
              <span className="settings-row__title">
                <ShieldCheck
                  size={14}
                  style={{
                    display: 'inline',
                    verticalAlign: '-2px',
                    marginRight: '6px',
                    color: 'var(--success)',
                  }}
                />
                Saved on this device
              </span>
              <span className="settings-row__desc tabular">
                {tasks.length} tasks · {habits.length} habits ·{' '}
                {transactions.length} entries · {notes.length} notes
              </span>
            </div>
          </div>

          <div className="form-row">
            <button
              id="btn-export-data"
              type="button"
              className="btn btn--secondary"
              onClick={handleExport}
            >
              <Download size={16} />
              Export
            </button>
            <button
              id="btn-import-data"
              type="button"
              className="btn btn--secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={16} />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
          </div>
        </div>

        <hr className="divider" />

        <div className="settings-group">
          <span className="field__label">Workspace Reset</span>
          <div className="form-row">
            <button
              id="btn-load-sample"
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => {
                loadSampleData();
                showToast('Sample data restored');
                handleClose();
              }}
            >
              <RotateCcw size={15} />
              Sample Data
            </button>
            <button
              id="btn-clear-data"
              type="button"
              className="btn btn--danger btn--sm"
              onClick={handleClear}
            >
              <Trash2 size={15} />
              {confirmClear ? 'Tap again to clear' : 'Clear All'}
            </button>
          </div>
        </div>
      </div>
    </BottomSheet>
  );
}
