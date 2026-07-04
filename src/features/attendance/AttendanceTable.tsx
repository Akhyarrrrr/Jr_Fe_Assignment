import Badge from '../../components/ui/Badge';
import type { AttendanceRecord, AggregatedAttendance } from '../../types';

const statusBadge: Record<string, 'success' | 'danger' | 'warning'> = {
  present: 'success',
  absent: 'danger',
  late: 'warning',
};

interface DailyTableProps {
  records: (AttendanceRecord & { employeeName: string; department: string })[];
}

function DailyTable({ records }: DailyTableProps) {
  if (!records.length) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        No attendance records found for this date.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-sm">
        <caption className="sr-only">Daily attendance records</caption>
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800">
            <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Employee</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Department</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Status</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Check In</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Check Out</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {records.map((r) => (
            <tr key={r.id} className="transition-colors duration-150 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/20">
              <td className="px-4 py-3 font-semibold text-slate-950 dark:text-white">{r.employeeName}</td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{r.department}</td>
              <td className="px-4 py-3">
                <Badge variant={statusBadge[r.status]}>{r.status}</Badge>
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{r.checkIn || '-'}</td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{r.checkOut || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface MonthlyTableProps {
  records: AggregatedAttendance[];
}

function MonthlyTable({ records }: MonthlyTableProps) {
  if (!records.length) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        No attendance records found for this month.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <caption className="sr-only">Monthly attendance totals</caption>
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800">
            <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Employee</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Department</th>
            <th className="px-4 py-3 text-center font-semibold text-slate-500 dark:text-slate-400">Present</th>
            <th className="px-4 py-3 text-center font-semibold text-slate-500 dark:text-slate-400">Absent</th>
            <th className="px-4 py-3 text-center font-semibold text-slate-500 dark:text-slate-400">Late</th>
            <th className="px-4 py-3 text-center font-semibold text-slate-500 dark:text-slate-400">Rate</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {records.map((r) => (
            <tr key={r.employeeId} className="transition-colors duration-150 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/20">
              <td className="px-4 py-3 font-semibold text-slate-950 dark:text-white">{r.employeeName}</td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{r.department}</td>
              <td className="px-4 py-3 text-center font-semibold text-emerald-700 dark:text-emerald-300">{r.presentDays}</td>
              <td className="px-4 py-3 text-center font-semibold text-rose-700 dark:text-rose-300">{r.absentDays}</td>
              <td className="px-4 py-3 text-center font-semibold text-amber-700 dark:text-amber-300">{r.lateDays}</td>
              <td className="px-4 py-3 text-center">
                <span className={`font-semibold ${r.attendanceRate >= 90 ? 'text-emerald-700 dark:text-emerald-300' : r.attendanceRate >= 75 ? 'text-amber-700 dark:text-amber-300' : 'text-rose-700 dark:text-rose-300'}`}>
                  {r.attendanceRate}%
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface AttendanceTableProps {
  viewMode: 'daily' | 'monthly';
  dailyRecords: (AttendanceRecord & { employeeName: string; department: string })[];
  monthlyRecords: AggregatedAttendance[];
}

export default function AttendanceTable({ viewMode, dailyRecords, monthlyRecords }: AttendanceTableProps) {
  if (viewMode === 'daily') return <DailyTable records={dailyRecords} />;
  return <MonthlyTable records={monthlyRecords} />;
}
