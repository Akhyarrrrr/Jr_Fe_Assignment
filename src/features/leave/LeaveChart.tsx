import type { LeaveBalance } from '../../types';

const LABELS = {
  annual: 'Annual',
  sick: 'Sick',
  personal: 'Personal',
};

interface LeaveChartProps {
  balances: LeaveBalance[];
}

export default function LeaveChart({ balances }: LeaveChartProps) {
  const totals = {
    annual: { used: 0, remaining: 0 },
    sick: { used: 0, remaining: 0 },
    personal: { used: 0, remaining: 0 },
  };

  for (const bal of balances) {
    totals.annual.used += bal.annual.used;
    totals.annual.remaining += bal.annual.remaining;
    totals.sick.used += bal.sick.used;
    totals.sick.remaining += bal.sick.remaining;
    totals.personal.used += bal.personal.used;
    totals.personal.remaining += bal.personal.remaining;
  }

  const rows = (Object.keys(totals) as Array<keyof typeof totals>).map((key) => {
    const total = totals[key].used + totals[key].remaining;
    return {
      key,
      label: LABELS[key],
      used: totals[key].used,
      remaining: totals[key].remaining,
      usedPercent: total ? Math.round((totals[key].used / total) * 100) : 0,
      remainingPercent: total ? Math.round((totals[key].remaining / total) * 100) : 0,
    };
  });

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Used leave days</h3>
        <div className="mt-4 space-y-4">
          {rows.map((row) => (
            <div key={row.key}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-600 dark:text-slate-300">{row.label}</span>
                <span className="font-semibold text-slate-950 dark:text-white">{row.used}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full rounded-full bg-cyan-700 dark:bg-cyan-400" style={{ width: `${row.usedPercent}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Remaining leave days</h3>
        <div className="mt-4 space-y-4">
          {rows.map((row) => (
            <div key={row.key}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-600 dark:text-slate-300">{row.label}</span>
                <span className="font-semibold text-slate-950 dark:text-white">{row.remaining}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400" style={{ width: `${row.remainingPercent}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
