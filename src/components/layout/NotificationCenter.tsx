import { Bell, Check, Clock, Megaphone, TriangleAlert, Umbrella } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import announcementsData from '../../data/announcements.json';
import attendanceData from '../../data/attendance.json';
import employeesData from '../../data/employees.json';
import useLocalStorage from '../../hooks/useLocalStorage';
import type { Announcement, AttendanceRecord, Employee } from '../../types';
import useLeave from '../../features/leave/useLeave';
import { localDateKey } from '../../utils/date';

interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  tone: 'info' | 'warning' | 'danger';
  icon: typeof Bell;
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
});

function todayKey() {
  return localDateKey();
}

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useLocalStorage<string[]>('notification-read-ids', []);
  const { state } = useLeave();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const closeOnOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const notifications = useMemo<NotificationItem[]>(() => {
    const employees = employeesData as Employee[];
    const attendance = attendanceData as AttendanceRecord[];
    const announcements = announcementsData as Announcement[];
    const employeeById = new Map(employees.map((employee) => [employee.id, employee]));
    const latestAttendanceDate = [...new Set(attendance.map((record) => record.date))].sort().at(-1) || '';
    const latestAnnouncement = [...announcements].sort((a, b) => b.date.localeCompare(a.date))[0];
    const pendingLeave = state.requests
      .filter((request) => request.status === 'pending')
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
      .slice(0, 3)
      .map((request) => ({
        id: `leave-${request.id}`,
        title: `${request.employeeName} requested ${request.leaveType} leave`,
        detail: `${dateFormatter.format(new Date(`${request.startDate}T00:00:00`))} to ${dateFormatter.format(new Date(`${request.endDate}T00:00:00`))}`,
        tone: 'warning' as const,
        icon: Umbrella,
      }));
    const attendanceAlerts = attendance
      .filter((record) => record.date === latestAttendanceDate && record.status !== 'present')
      .slice(0, 3)
      .map((record) => {
        const employee = employeeById.get(record.employeeId);
        return {
          id: `attendance-${record.id}`,
          title: `${employee?.name || 'Unknown'} marked ${record.status}`,
          detail: latestAttendanceDate ? dateFormatter.format(new Date(`${latestAttendanceDate}T00:00:00`)) : 'Latest attendance',
          tone: record.status === 'absent' ? 'danger' as const : 'warning' as const,
          icon: TriangleAlert,
        };
      });
    const upcomingLeave = state.requests
      .filter((request) => request.startDate >= todayKey())
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .slice(0, 2)
      .map((request) => ({
        id: `upcoming-${request.id}`,
        title: `${request.employeeName} leave starts soon`,
        detail: dateFormatter.format(new Date(`${request.startDate}T00:00:00`)),
        tone: 'info' as const,
        icon: Clock,
      }));
    const announcementItem = latestAnnouncement ? [{
      id: `announcement-${latestAnnouncement.id}`,
      title: latestAnnouncement.title,
      detail: `${latestAnnouncement.author} on ${dateFormatter.format(new Date(`${latestAnnouncement.date}T00:00:00`))}`,
      tone: 'info' as const,
      icon: Megaphone,
    }] : [];

    return [...pendingLeave, ...announcementItem, ...attendanceAlerts, ...upcomingLeave];
  }, [state.requests]);

  const unreadCount = notifications.filter((item) => !readIds.includes(item.id)).length;

  const markAllRead = () => {
    setReadIds(notifications.map((item) => item.id));
  };

  const markRead = (id: string) => {
    setReadIds((current) => (current.includes(id) ? current : [...current, id]));
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors duration-200 hover:border-cyan-200 hover:bg-cyan-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-800 dark:hover:bg-cyan-950/40"
        aria-label="Open notifications"
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-lg border border-slate-200 bg-white p-3 shadow-xl shadow-slate-950/10 dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-950 dark:text-white">Notifications</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{unreadCount} unread</p>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={markAllRead} disabled={!notifications.length}>
              <Check className="h-4 w-4" aria-hidden="true" />
              Mark all read
            </Button>
          </div>

          <div className="max-h-[70dvh] space-y-2 overflow-auto">
            {notifications.length ? notifications.map(({ id, title, detail, tone, icon: Icon }) => {
              const read = readIds.includes(id);
              return (
                <div key={id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-cyan-700 dark:bg-slate-950 dark:text-cyan-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-950 dark:text-white">{title}</p>
                        {!read && (
                          <div className="flex shrink-0 items-center gap-1">
                            <Badge variant={tone}>New</Badge>
                            <button
                              type="button"
                              onClick={() => markRead(id)}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-500 transition-colors duration-200 hover:bg-white hover:text-cyan-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 dark:text-slate-400 dark:hover:bg-slate-950 dark:hover:text-cyan-300"
                              aria-label={`Mark "${title}" as read`}
                            >
                              <Check className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{detail}</p>
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                No notifications.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
