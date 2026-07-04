import { useMemo, useState } from 'react';
import type { AttendanceRecord, AggregatedAttendance, Employee } from '../../types';
import attendanceData from '../../data/attendance.json';
import employeesData from '../../data/employees.json';
import { localDateKey } from '../../utils/date';

const attendance = attendanceData as AttendanceRecord[];
const employees = employeesData as Employee[];

function getLatestDate(): string {
  const dates = [...new Set(attendance.map((r) => r.date))].sort();
  return dates[dates.length - 1] || localDateKey();
}

export default function useAttendance() {
  const [viewMode, setViewMode] = useState<'daily' | 'monthly'>('daily');
  const [selectedDate, setSelectedDate] = useState(getLatestDate);
  const [selectedMonth, setSelectedMonth] = useState(
    () => getLatestDate().slice(0, 7),
  );

  const dailyRecords = useMemo(() => {
    return attendance
      .filter((r) => r.date === selectedDate)
      .map((r) => {
        const emp = employees.find((e) => e.id === r.employeeId);
        return { ...r, employeeName: emp?.name || 'Unknown', department: emp?.department || 'Other' as const };
      });
  }, [selectedDate]);

  const monthlyRecords = useMemo((): AggregatedAttendance[] => {
    const monthRecords = attendance.filter((r) => r.date.startsWith(selectedMonth));
    return employees.map((emp) => {
      const empRecords = monthRecords.filter((r) => r.employeeId === emp.id);
      const present = empRecords.filter((r) => r.status === 'present').length;
      const absent = empRecords.filter((r) => r.status === 'absent').length;
      const late = empRecords.filter((r) => r.status === 'late').length;
      const total = empRecords.length;
      return {
        employeeId: emp.id,
        employeeName: emp.name,
        department: emp.department,
        totalDays: total,
        presentDays: present,
        absentDays: absent,
        lateDays: late,
        attendanceRate: total > 0 ? Math.round((present / total) * 100) : 0,
      };
    });
  }, [selectedMonth]);

  const availableDates = useMemo(() => {
    return [...new Set(attendance.map((r) => r.date))].sort().reverse();
  }, []);

  const availableMonths = useMemo(() => {
    return [...new Set(attendance.map((r) => r.date.slice(0, 7)))].sort().reverse();
  }, []);

  return {
    viewMode,
    setViewMode,
    selectedDate,
    setSelectedDate,
    selectedMonth,
    setSelectedMonth,
    dailyRecords,
    monthlyRecords,
    availableDates,
    availableMonths,
  };
}
