import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import announcementsData from '../../data/announcements.json';
import attendanceData from '../../data/attendance.json';
import employeesData from '../../data/employees.json';
import type { Announcement, AttendanceRecord, Employee } from '../../types';
import { localDateKey } from '../../utils/date';
import useLeave from '../leave/useLeave';

type CalendarEventType = 'announcement' | 'leave' | 'attendance';

interface CalendarEvent {
  id: string;
  date: string;
  title: string;
  detail: string;
  type: CalendarEventType;
}

const eventBadge: Record<CalendarEventType, 'info' | 'warning' | 'danger'> = {
  announcement: 'info',
  leave: 'warning',
  attendance: 'danger',
};

const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const dayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });

function toDate(value: string) {
  return new Date(`${value}T00:00:00`);
}

function pad(value: number) {
  return value.toString().padStart(2, '0');
}

function toKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addMonths(month: string, delta: number) {
  const date = toDate(`${month}-01`);
  date.setMonth(date.getMonth() + delta);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

function getMonthDays(month: string) {
  const first = toDate(`${month}-01`);
  const startOffset = first.getDay();
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells: Array<{ key: string; date?: string; day?: number }> = [];

  for (let i = 0; i < startOffset; i += 1) {
    cells.push({ key: `blank-${i}` });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(first.getFullYear(), first.getMonth(), day);
    cells.push({ key: toKey(date), date: toKey(date), day });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ key: `blank-end-${cells.length}` });
  }

  return cells;
}


export default function CompanyCalendar() {
  const { state } = useLeave();
  const employees = employeesData as Employee[];
  const attendance = attendanceData as AttendanceRecord[];
  const announcements = announcementsData as Announcement[];
  const latestAttendanceDate = [...new Set(attendance.map((record) => record.date))].sort().at(-1) || localDateKey();
  const [month, setMonth] = useState(latestAttendanceDate.slice(0, 7));
  const [selectedDate, setSelectedDate] = useState(latestAttendanceDate);

  const events = useMemo<CalendarEvent[]>(() => {
    const employeeById = new Map(employees.map((employee) => [employee.id, employee]));
    const announcementEvents = announcements.map((announcement) => ({
      id: `announcement-${announcement.id}`,
      date: announcement.date,
      title: announcement.title,
      detail: announcement.author,
      type: 'announcement' as const,
    }));
    const leaveEvents = state.requests.flatMap((request) => {
      const events: CalendarEvent[] = [];
      const start = toDate(request.startDate);
      const end = toDate(request.endDate);
      const cursor = new Date(start);
      while (cursor <= end) {
        const dateKey = toKey(cursor);
        events.push({
          id: `leave-${request.id}-${dateKey}`,
          date: dateKey,
          title: `${request.employeeName} ${request.leaveType} leave`,
          detail: request.startDate === request.endDate ? request.status : `${request.startDate} to ${request.endDate} (${request.status})`,
          type: 'leave' as const,
        });
        cursor.setDate(cursor.getDate() + 1);
      }
      return events;
    });
    const attendanceEvents = attendance
      .filter((record) => record.status !== 'present')
      .map((record) => {
        const employee = employeeById.get(record.employeeId);
        return {
          id: `attendance-${record.id}`,
          date: record.date,
          title: `${employee?.name || 'Unknown'} ${record.status}`,
          detail: employee?.department || 'Attendance exception',
          type: 'attendance' as const,
        };
      });

    return [...announcementEvents, ...leaveEvents, ...attendanceEvents].sort((a, b) => a.date.localeCompare(b.date));
  }, [announcements, attendance, employees, state.requests]);

  const monthDays = getMonthDays(month);
  const selectedEvents = events.filter((event) => event.date === selectedDate);
  const monthEvents = events.filter((event) => event.date.startsWith(month));

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Card>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">{monthFormatter.format(toDate(`${month}-01`))}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{monthEvents.length} local-data events this month.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setMonth((current) => addMonths(current, -1))}>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setMonth((current) => addMonths(current, 1))}>
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="py-2">{day}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {monthDays.map((cell) => {
            const dayEvents = cell.date ? events.filter((event) => event.date === cell.date) : [];
            const isSelected = cell.date === selectedDate;

            if (!cell.date) {
              return <div key={cell.key} className="min-h-20 rounded-lg border border-transparent sm:min-h-24" aria-hidden="true" />;
            }

            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => setSelectedDate(cell.date as string)}
                className={`min-h-20 rounded-lg border p-2 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 sm:min-h-24 ${
                  isSelected
                    ? 'border-cyan-700 bg-cyan-50 dark:border-cyan-400 dark:bg-cyan-950/40'
                    : 'border-slate-200 bg-white hover:border-cyan-200 hover:bg-cyan-50/50 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-cyan-900 dark:hover:bg-cyan-950/20'
                }`}
              >
                <span className="text-sm font-semibold text-slate-950 dark:text-white">{cell.day}</span>
                <div className="mt-2 flex flex-wrap gap-1">
                  {dayEvents.slice(0, 3).map((event) => (
                    <span
                      key={event.id}
                      className={`h-1.5 w-1.5 rounded-full ${
                        event.type === 'announcement' ? 'bg-cyan-600' : event.type === 'leave' ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                    />
                  ))}
                  {dayEvents.length > 3 && <span className="text-[10px] font-semibold text-slate-500">+{dayEvents.length - 3}</span>}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      <Card>
        <h2 className="text-base font-semibold text-slate-950 dark:text-white">{dayFormatter.format(toDate(selectedDate))}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{selectedEvents.length || 'No'} events selected.</p>

        <div className="mt-5 space-y-3">
          {selectedEvents.length ? selectedEvents.map((event) => (
            <div key={event.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold text-slate-950 dark:text-white">{event.title}</p>
                <Badge variant={eventBadge[event.type]}>{event.type}</Badge>
              </div>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{event.detail}</p>
            </div>
          )) : (
            <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No local events for this day.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
