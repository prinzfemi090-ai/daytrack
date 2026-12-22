import { useCallback, useEffect, useRef, useState } from 'react';
import { DayTrackProvider } from './store/useDayTrackStore';
import BottomNav from './components/BottomNav';
import SettingsSheet from './components/SettingsSheet';
import Toast from './components/Toast';
import DashboardView from './views/DashboardView';
import TasksView from './views/TasksView';
import HabitsView from './views/HabitsView';
import ExpensesView from './views/ExpensesView';
import NotesView from './views/NotesView';

const VALID_TABS = new Set(['dashboard', 'tasks', 'habits', 'expenses', 'notes']);

function getInitialRoute() {
  try {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    const actionParam = params.get('action');
    if (tabParam && VALID_TABS.has(tabParam)) {
      return {
        tab: tabParam,
        openNew: actionParam === 'new',
      };
    }
  } catch {
    // ignore URL parsing errors
  }
  return { tab: 'dashboard', openNew: false };
}

function DayTrackApp() {
  const initialRoute = getInitialRoute();
  const [activeTab, setActiveTab] = useState(initialRoute.tab);
  const [taskInitialFilter, setTaskInitialFilter] = useState('all');
  const [pendingQuickAdd, setPendingQuickAdd] = useState(
    initialRoute.openNew ? initialRoute.tab : null
  );
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Toast state
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const showToast = useCallback((message, actionLabel, onAction) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, actionLabel, onAction });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  // PWA install prompt handling
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  });

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setIsStandalone(true);
      showToast('DayTrack installed to home screen');
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [showToast]);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const handleNavigate = useCallback((tab, options = {}) => {
    if (!VALID_TABS.has(tab)) return;
    if (tab === 'tasks' && options.filter) {
      setTaskInitialFilter(options.filter);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleQuickAdd = useCallback((tab) => {
    setActiveTab(tab);
    setPendingQuickAdd(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const clearPendingQuickAdd = useCallback(() => {
    setPendingQuickAdd(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  return (
    <div className="app-shell">
      <main className="app-main">
        {activeTab === 'dashboard' && (
          <DashboardView
            onNavigate={handleNavigate}
            onOpenSettings={() => setSettingsOpen(true)}
            onQuickAdd={handleQuickAdd}
            showToast={showToast}
          />
        )}
        {activeTab === 'tasks' && (
          <TasksView
            initialFilter={taskInitialFilter}
            autoOpenNew={pendingQuickAdd === 'tasks'}
            onConsumedAction={clearPendingQuickAdd}
            showToast={showToast}
          />
        )}
        {activeTab === 'habits' && <HabitsView showToast={showToast} />}
        {activeTab === 'expenses' && (
          <ExpensesView
            autoOpenNew={pendingQuickAdd === 'expenses'}
            onConsumedAction={clearPendingQuickAdd}
            showToast={showToast}
          />
        )}
        {activeTab === 'notes' && (
          <NotesView
            autoOpenNew={pendingQuickAdd === 'notes'}
            onConsumedAction={clearPendingQuickAdd}
            showToast={showToast}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChange={(tab) => {
          if (tab === 'tasks') setTaskInitialFilter('all');
          handleNavigate(tab);
        }}
      />

      <SettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        installPrompt={installPrompt}
        isStandalone={isStandalone}
        onInstallApp={handleInstallApp}
        showToast={showToast}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <DayTrackProvider>
      <DayTrackApp />
    </DayTrackProvider>
  );
}
