import { Check, X } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import type { LeaveStatus } from '../../types';
import useLeave from './useLeave';

const statusBadge: Record<LeaveStatus, 'success' | 'warning' | 'danger'> = {
  approved: 'success',
  pending: 'warning',
  rejected: 'danger',
};

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

function formatDate(value: string) {
  return dateFormatter.format(new Date(`${value}T00:00:00`));
}

export default function LeaveRequestList() {
  const { state, dispatch } = useLeave();
  const sorted = [...state.requests].sort(
    (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
  );

  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-950 dark:text-white">Recent requests</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Approve or reject pending leave requests.</p>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          No leave requests yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <caption className="sr-only">Recent leave requests</caption>
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="px-3 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Employee</th>
                <th className="px-3 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Type</th>
                <th className="px-3 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Dates</th>
                <th className="px-3 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Status</th>
                <th className="px-3 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Reason</th>
                <th className="px-3 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {sorted.map((req) => (
                <tr key={req.id} className="transition-colors duration-150 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/20">
                  <td className="px-3 py-3 font-semibold text-slate-950 dark:text-white">{req.employeeName}</td>
                  <td className="px-3 py-3 capitalize text-slate-600 dark:text-slate-400">{req.leaveType}</td>
                  <td className="px-3 py-3 text-xs font-medium text-slate-600 dark:text-slate-400">
                    {formatDate(req.startDate)} to {formatDate(req.endDate)}
                  </td>
                  <td className="px-3 py-3">
                    <Badge variant={statusBadge[req.status]}>{req.status}</Badge>
                  </td>
                  <td className="max-w-[240px] truncate px-3 py-3 text-slate-600 dark:text-slate-400" title={req.reason}>
                    {req.reason}
                  </td>
                  <td className="px-3 py-3">
                    {req.status === 'pending' ? (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                          onClick={() => dispatch({ type: 'UPDATE_REQUEST_STATUS', payload: { id: req.id, status: 'approved' } })}
                          aria-label={`Approve ${req.employeeName} leave request`}
                        >
                          <Check className="h-4 w-4" aria-hidden="true" />
                          Approve
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-rose-700 hover:bg-rose-50 focus-visible:ring-rose-500 dark:text-rose-300 dark:hover:bg-rose-950/40"
                          onClick={() => dispatch({ type: 'UPDATE_REQUEST_STATUS', payload: { id: req.id, status: 'rejected' } })}
                          aria-label={`Reject ${req.employeeName} leave request`}
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-slate-400 dark:text-slate-500">Resolved</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
