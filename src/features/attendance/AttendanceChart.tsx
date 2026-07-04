import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AggregatedAttendance } from '../../types';

interface AttendanceChartProps {
  data: AggregatedAttendance[];
}

export default function AttendanceChart({ data }: AttendanceChartProps) {
  if (!data.length) return null;

  const chartData = data.map((r) => ({
    name: r.employeeName.split(' ')[0],
    Present: r.presentDays,
    Absent: r.absentDays,
    Late: r.lateDays,
  }));

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'currentColor' }} className="text-slate-500 dark:text-slate-400" />
          <YAxis tick={{ fontSize: 12, fill: 'currentColor' }} className="text-slate-500 dark:text-slate-400" />
          <Tooltip
            cursor={{ fill: 'rgba(8, 145, 178, 0.08)' }}
            contentStyle={{
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '13px',
              color: '#0f172a',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '13px' }} />
          <Bar dataKey="Present" fill="#047857" radius={[5, 5, 0, 0]} />
          <Bar dataKey="Absent" fill="#be123c" radius={[5, 5, 0, 0]} />
          <Bar dataKey="Late" fill="#b45309" radius={[5, 5, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
