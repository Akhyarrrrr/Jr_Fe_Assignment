import { CalendarDays, Mail, UserRound } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import type { Employee } from '../../types';

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
});

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

interface EmployeeCardProps {
  employee: Employee;
  onOpenProfile: (employeeId: string) => void;
}

export default function EmployeeCard({ employee, onOpenProfile }: EmployeeCardProps) {
  return (
    <Card className="flex min-h-56 flex-col p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-cyan-700 text-base font-bold text-white dark:bg-cyan-400 dark:text-slate-950">
          {getInitials(employee.name)}
        </div>
        <div className="min-w-0">
          <h2 className="truncate font-semibold text-slate-950 dark:text-white">{employee.name}</h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{employee.role}</p>
        </div>
      </div>

      <div className="mt-4">
        <Badge variant="info">{employee.department}</Badge>
      </div>

      <div className="mt-auto space-y-2 pt-5 text-sm text-slate-500 dark:text-slate-400">
        <a
          href={`mailto:${employee.email}`}
          className="flex min-w-0 items-center gap-2 break-all font-medium text-cyan-700 hover:text-cyan-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 dark:text-cyan-300 dark:hover:text-cyan-200"
        >
          <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{employee.email}</span>
        </a>
        <p className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
          Joined {dateFormatter.format(new Date(`${employee.joinDate}T00:00:00`))}
        </p>
        <Button type="button" variant="secondary" size="sm" className="mt-4 w-full" onClick={() => onOpenProfile(employee.id)}>
          <UserRound className="h-4 w-4" aria-hidden="true" />
          View Profile
        </Button>
      </div>
    </Card>
  );
}
