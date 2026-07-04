import { useEffect, useState } from 'react';
import type { ViewType } from './types';
import AppLayout from './components/layout/AppLayout';
import ErrorBoundary from './components/ErrorBoundary';
import AttendanceDashboard from './features/attendance/AttendanceDashboard';
import LeavePage from './features/leave/LeavePage';
import TeamDirectory from './features/directory/TeamDirectory';
import AnnouncementFeed from './features/announcements/AnnouncementFeed';
import CompanyCalendar from './features/calendar/CompanyCalendar';
import EmployeeProfile from './features/profile/EmployeeProfile';
import { LeaveProvider } from './features/leave/LeaveContext';

const SPLASH_STORAGE_KEY = 'rps-dashboard-splash-seen';
const SPLASH_DURATION_MS = 900;

function shouldShowSplash() {
  try {
    return window.sessionStorage.getItem(SPLASH_STORAGE_KEY) !== 'true';
  } catch {
    return true;
  }
}

function SplashScreen() {
  return (
    <div
      className="splash-screen fixed inset-0 z-50 flex items-center justify-center bg-cyan-50 px-6 text-slate-950 dark:bg-slate-950 dark:text-white"
      role="status"
      aria-live="polite"
      aria-label="Loading RPS People Ops dashboard"
    >
      <div className="splash-panel w-full max-w-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-cyan-700 text-base font-bold text-white shadow-sm shadow-cyan-950/10 dark:bg-cyan-400 dark:text-slate-950">
          HR
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-slate-950 dark:text-white">RPS People Ops</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Preparing the employee dashboard.</p>
        <div className="mt-6 h-1 overflow-hidden rounded-full bg-cyan-100 dark:bg-slate-800">
          <div className="splash-progress h-full rounded-full bg-cyan-700 dark:bg-cyan-400" />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewType>('attendance');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('emp-001');
  const [showSplash, setShowSplash] = useState(shouldShowSplash);

  useEffect(() => {
    if (!showSplash) return;

    const timeoutId = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(SPLASH_STORAGE_KEY, 'true');
      } catch { /* ponytail: storage failure should not block the dashboard */ }
      setShowSplash(false);
    }, SPLASH_DURATION_MS);

    return () => window.clearTimeout(timeoutId);
  }, [showSplash]);

  const openProfile = (employeeId: string) => {
    setSelectedEmployeeId(employeeId);
    setActiveView('profile');
  };

  return (
    <LeaveProvider>
      <AppLayout activeView={activeView} onNavigate={setActiveView}>
        <ErrorBoundary>
          {activeView === 'attendance' && <AttendanceDashboard />}
          {activeView === 'leave' && <LeavePage />}
          {activeView === 'directory' && <TeamDirectory onOpenProfile={openProfile} />}
          {activeView === 'announcements' && <AnnouncementFeed />}
          {activeView === 'calendar' && <CompanyCalendar />}
          {activeView === 'profile' && (
            <EmployeeProfile
              employeeId={selectedEmployeeId}
              onBack={() => setActiveView('directory')}
            />
          )}
        </ErrorBoundary>
      </AppLayout>
      {showSplash && <SplashScreen />}
    </LeaveProvider>
  );
}
