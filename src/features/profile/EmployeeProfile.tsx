import { ArrowLeft, CalendarDays, Mail, UserRound } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import attendanceData from '../../data/attendance.json';
import employeesData from '../../data/employees.json';
import type { AttendanceRecord, Employee } from '../../types';
import useLeave from '../leave/useLeave';

interface EmployeeProfileProps {
  employeeId: string;
  onBack: () => void;
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const monthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
});

function getInitials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export default function EmployeeProfile({ employeeId, onBack }: EmployeeProfileProps) {
  const { state } = useLeave();
  const employees = employeesData as Employee[];
  const attendance = attendanceData as AttendanceRecord[];
  const employee = employees.find((item) => item.id === employeeId);

  if (!employee) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-base font-semibold text-slate-950 dark:text-white">Employee not found</h2>
        <Button type="button" variant="secondary" className="mt-4" onClick={onBack}>
          Back to Directory
        </Button>
      </Card>
    );
  }

  const employeeAttendance = attendance.filter((record) => record.employeeId === employee.id);
  const latestMonth = [...new Set(employeeAttendance.map((record) => record.date.slice(0, 7)))].sort().at(-1) || '';
  const latestMonthRecords = employeeAttendance.filter((record) => record.date.startsWith(latestMonth));
  const present = latestMonthRecords.filter((record) => record.status === 'present').length;
  const absent = latestMonthRecords.filter((record) => record.status === 'absent').length;
  const late = latestMonthRecords.filter((record) => record.status === 'late').length;
  const rate = latestMonthRecords.length ? Math.round((present / latestMonthRecords.length) * 100) : 0;
  const leaveBalance = state.balances.find((balance) => balance.employeeId === employee.id);
  const leaveRequests = state.requests
    .filter((request) => request.employeeId === employee.id)
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, 4);

  return (
    <div className="space-y-5">
      <Button type="button" variant="ghost" onClick={onBack}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Directory
      </Button>

      <Card className="p-5">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-cyan-700 text-xl font-bold text-white dark:bg-cyan-400 dark:text-slate-950">
              {getInitials(employee.name)}
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-slate-950 dark:text-white">{employee.name}</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{employee.role}</p>
              <div className="mt-3">
                <Badge variant="info">{employee.department}</Badge>
              </div>
            </div>
          </div>

          <div className="grid gap-2 text-sm text-slate-600 dark:text-slate-300">
            <a
              href={`mailto:${employee.email}`}
              className="flex items-center gap-2 font-medium text-cyan-700 hover:text-cyan-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 dark:text-cyan-300 dark:hover:text-cyan-200"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {employee.email}
            </a>
            <p className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Joined {dateFormatter.format(new Date(`${employee.joinDate}T00:00:00`))}
            </p>
            <p className="flex items-center gap-2">
              <UserRound className="h-4 w-4" aria-hidden="true" />
              Employee ID {employee.id}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Attendance Rate', value: `${rate}%`, detail: latestMonth ? monthFormatter.format(new Date(`${latestMonth}-01T00:00:00`)) : 'No records' },
          { label: 'Present', value: present, detail: 'Latest month' },
          { label: 'Absent', value: absent, detail: 'Latest month' },
          { label: 'Late', value: late, detail: 'Latest month' },
        ].map((item) => (
          <Card key={item.label} className="p-4">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-2 text-3xl font-semibold text-cyan-700 dark:text-cyan-300">{item.value}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.detail}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <h3 className="text-base font-semibold text-slate-950 dark:text-white">Leave balance</h3>
          {leaveBalance ? (
            <div className="mt-4 space-y-4">
              {(['annual', 'sick', 'personal'] as const).map((type) => {
                const entry = leaveBalance[type];
                const percent = Math.round((entry.remaining / entry.total) * 100);
                return (
                  <div key={type}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium capitalize text-slate-600 dark:text-slate-300">{type}</span>
                      <span className="font-semibold text-slate-950 dark:text-white">{entry.remaining} / {entry.total}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-cyan-700 dark:bg-cyan-400" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">No leave balance found.</p>
          )}
        </Card>

        <Card>
          <h3 className="text-base font-semibold text-slate-950 dark:text-white">Recent leave requests</h3>
          {leaveRequests.length ? (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {leaveRequests.map((request) => (
                <div key={request.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold capitalize text-slate-950 dark:text-white">{request.leaveType}</p>
                    <Badge variant={request.status === 'approved' ? 'success' : request.status === 'pending' ? 'warning' : 'danger'}>{request.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {dateFormatter.format(new Date(`${request.startDate}T00:00:00`))} to {dateFormatter.format(new Date(`${request.endDate}T00:00:00`))}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">No leave requests yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
