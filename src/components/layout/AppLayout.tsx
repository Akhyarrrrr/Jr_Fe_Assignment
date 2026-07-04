import { useState, type ReactNode } from 'react';
import type { ViewType } from '../../types';
import Sidebar from './Sidebar';
import Header from './Header';
import { useTheme } from '../../context/ThemeContext';

const pageMeta: Record<ViewType, { title: string; subtitle: string }> = {
  attendance:   { title: 'Attendance',       subtitle: 'Daily status and monthly trends for every employee.' },
  leave:        { title: 'Leave Management', subtitle: 'Balances, requests, and leave distribution in one workflow.' },
  directory:    { title: 'Team Directory',   subtitle: 'Search the team by name, department, or role.' },
  announcements:{ title: 'Announcements',    subtitle: 'Company updates with optional Groq summaries.' },
  calendar:     { title: 'Company Calendar', subtitle: 'Leave windows, announcements, and attendance exceptions by day.' },
  profile:      { title: 'Employee Profile', subtitle: 'Employee detail, leave balances, and attendance snapshot.' },
};

interface AppLayoutProps {
  activeView: ViewType;
  onNavigate: (view: ViewType) => void;
  children: ReactNode;
}

export default function AppLayout({ activeView, onNavigate, children }: AppLayoutProps) {
  const { isDark, toggle } = useTheme();
  const [isMobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-[100dvh] overflow-hidden bg-cyan-50/40 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-cyan-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <Sidebar
        activeView={activeView}
        onNavigate={onNavigate}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={pageMeta[activeView].title}
          subtitle={pageMeta[activeView].subtitle}
          isDark={isDark}
          onToggleDark={toggle}
          onOpenMobile={() => setMobileOpen(true)}
        />
        <main id="main-content" className="min-h-0 flex-1 overflow-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <div className="view-panel mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
