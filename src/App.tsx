import { useState } from 'react';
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

export default function App() {
  const [activeView, setActiveView] = useState<ViewType>('attendance');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('emp-001');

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
    </LeaveProvider>
  );
}
