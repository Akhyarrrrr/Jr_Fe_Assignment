import { lazy, Suspense } from 'react';
import Card from '../../components/ui/Card';
import Skeleton from '../../components/ui/Skeleton';
import useAttendance from './useAttendance';
import AttendanceTable from './AttendanceTable';

const AttendanceChart = lazy(() => import('./AttendanceChart'));

const metricTone = {
  present: 'text-emerald-700 dark:text-emerald-300',
  absent: 'text-rose-700 dark:text-rose-300',
  late: 'text-amber-700 dark:text-amber-300',
  neutral: 'text-cyan-700 dark:text-cyan-300',
};

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

function formatDate(value: string) {
  return dateFormatter.format(new Date(`${value}T00:00:00`));
}

function formatMonth(value: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date(`${value}-01T00:00:00`));
}

export default function AttendanceDashboard() {
  const {
    viewMode, setViewMode,
    selectedDate, setSelectedDate,
    selectedMonth, setSelectedMonth,
    dailyRecords, monthlyRecords,
    availableDates, availableMonths,
  } = useAttendance();

  const stats = [
    {
      label: 'Present',
      value: viewMode === 'daily'
        ? dailyRecords.filter((r) => r.status === 'present').length
        : monthlyRecords.reduce((s, r) => s + r.presentDays, 0),
      tone: metricTone.present,
      detail: viewMode === 'daily' ? 'Checked in today' : 'Total present days',
    },
    {
      label: 'Absent',
      value: viewMode === 'daily'
        ? dailyRecords.filter((r) => r.status === 'absent').length
        : monthlyRecords.reduce((s, r) => s + r.absentDays, 0),
      tone: metricTone.absent,
      detail: viewMode === 'daily' ? 'Needs follow-up' : 'Total absences',
    },
    {
      label: 'Late',
      value: viewMode === 'daily'
        ? dailyRecords.filter((r) => r.status === 'late').length
        : monthlyRecords.reduce((s, r) => s + r.lateDays, 0),
      tone: metricTone.late,
      detail: viewMode === 'daily' ? 'Arrived after schedule' : 'Late check-ins',
    },
    {
      label: 'Employees',
      value: viewMode === 'daily'
        ? dailyRecords.length
        : monthlyRecords.filter((r) => r.totalDays > 0).length,
      tone: metricTone.neutral,
      detail: viewMode === 'daily' ? formatDate(selectedDate) : formatMonth(selectedMonth),
    },
  ];

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white/80 p-4 shadow-sm shadow-cyan-950/5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/70">
        <div>
          <p className="text-sm font-semibold text-slate-950 dark:text-white">Attendance view</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Switch between daily check-ins and monthly employee totals.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="grid grid-cols-2 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950">
            {(['daily', 'monthly'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={viewMode === mode}
                onClick={() => setViewMode(mode)}
                className={`min-h-9 cursor-pointer rounded-md px-4 text-sm font-semibold capitalize transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 ${
                  viewMode === mode
                    ? 'bg-cyan-700 text-white shadow-sm dark:bg-cyan-400 dark:text-slate-950'
                    : 'text-slate-600 hover:bg-white hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {viewMode === 'daily' ? (
            <label className="sr-only" htmlFor="attendance-date">Attendance date</label>
          ) : (
            <label className="sr-only" htmlFor="attendance-month">Attendance month</label>
          )}
          {viewMode === 'daily' ? (
            <select
              id="attendance-date"
              name="attendance-date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition-colors duration-200 focus:border-cyan-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600/25 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {availableDates.map((d) => (
                <option key={d} value={d}>{formatDate(d)}</option>
              ))}
            </select>
          ) : (
            <select
              id="attendance-month"
              name="attendance-month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition-colors duration-200 focus:border-cyan-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600/25 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {availableMonths.map((m) => (
                <option key={m} value={m}>{formatMonth(m)}</option>
              ))}
            </select>
          )}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
            <p className={`mt-2 text-3xl font-semibold ${stat.tone}`}>{stat.value}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{stat.detail}</p>
          </Card>
        ))}
      </div>

      {viewMode === 'monthly' && monthlyRecords.length > 0 && (
        <Card>
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Monthly breakdown</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Present, absent, and late days by employee.</p>
          </div>
          <Suspense fallback={<Skeleton className="h-72 w-full" />}>
            <AttendanceChart data={monthlyRecords} />
          </Suspense>
        </Card>
      )}

      <Card>
        <AttendanceTable
          viewMode={viewMode}
          dailyRecords={dailyRecords}
          monthlyRecords={monthlyRecords}
        />
      </Card>
    </div>
  );
}
