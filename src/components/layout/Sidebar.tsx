import { CalendarDays, ClipboardCheck, Megaphone, Users, X, type LucideIcon } from 'lucide-react';
import type { ViewType } from '../../types';

const navItems: { view: Exclude<ViewType, 'profile'>; label: string; icon: LucideIcon }[] = [
  { view: 'attendance', label: 'Attendance', icon: ClipboardCheck },
  { view: 'leave', label: 'Leave', icon: CalendarDays },
  { view: 'directory', label: 'Directory', icon: Users },
  { view: 'calendar', label: 'Calendar', icon: CalendarDays },
  { view: 'announcements', label: 'Announcements', icon: Megaphone },
];

interface SidebarProps {
  activeView: ViewType;
  onNavigate: (view: ViewType) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({ activeView, onNavigate, isMobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      {isMobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 cursor-default bg-slate-950/45 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 transform flex-col border-r border-slate-200 bg-white shadow-xl shadow-slate-950/10 transition-transform duration-200 lg:static lg:z-auto lg:w-64 lg:translate-x-0 lg:shadow-none dark:border-slate-800 dark:bg-slate-950 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex min-h-16 items-center justify-between gap-3 border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-700 text-sm font-bold text-white dark:bg-cyan-400 dark:text-slate-950">
              HR
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">RPS People Ops</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">Employee dashboard</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors duration-200 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="space-y-1 p-3" aria-label="Primary navigation">
          {navItems.map(({ view, label, icon: Icon }) => (
            <button
              key={view}
              type="button"
              onClick={() => {
                onNavigate(view);
                onCloseMobile();
              }}
              aria-current={activeView === view || (activeView === 'profile' && view === 'directory') ? 'page' : undefined}
              className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 ${
                activeView === view || (activeView === 'profile' && view === 'directory')
                  ? 'bg-cyan-700 text-white shadow-sm shadow-cyan-950/10 dark:bg-cyan-400 dark:text-slate-950'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-auto border-t border-slate-200 p-4 text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Local JSON data. Leave submissions stay in memory for this demo.
        </div>
      </aside>
    </>
  );
}
