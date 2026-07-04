import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import useLeave from './useLeave';
import type { LeaveType } from '../../types';

const typeLabels: Record<LeaveType, string> = {
  annual: 'Annual',
  sick: 'Sick',
  personal: 'Personal',
};

const typeBadge: Record<LeaveType, 'info' | 'warning' | 'default'> = {
  annual: 'info',
  sick: 'warning',
  personal: 'default',
};

export default function LeaveSummary() {
  const { state } = useLeave();

  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-950 dark:text-white">Leave balances</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Remaining allowance by employee and leave type.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-sm">
          <caption className="sr-only">Employee leave balances</caption>
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800">
              <th className="px-3 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Employee</th>
              {(['annual', 'sick', 'personal'] as LeaveType[]).map((type) => (
                <th key={type} className="px-3 py-3 text-center font-semibold text-slate-500 dark:text-slate-400">
                  <Badge variant={typeBadge[type]}>{typeLabels[type]}</Badge>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {state.balances.map((bal) => (
              <tr key={bal.employeeId} className="transition-colors duration-150 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/20">
                <td className="px-3 py-3 font-semibold text-slate-950 dark:text-white">{bal.employeeName}</td>
                {(['annual', 'sick', 'personal'] as LeaveType[]).map((type) => {
                  const entry = bal[type];
                  const percent = Math.round((entry.remaining / entry.total) * 100);

                  return (
                    <td key={type} className="px-3 py-3 text-center">
                      <div className="mx-auto max-w-28">
                        <div className="font-semibold text-slate-950 dark:text-white">
                          {entry.remaining}
                          <span className="font-normal text-slate-400 dark:text-slate-500"> / {entry.total}</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div className="h-full rounded-full bg-cyan-700 dark:bg-cyan-400" style={{ width: `${percent}%` }} />
                        </div>
                        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{entry.used} used</p>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
