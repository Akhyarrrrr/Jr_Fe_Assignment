export type Department = 'Engineering' | 'Design' | 'Marketing' | 'Sales' | 'HR' | 'Finance';
export type AttendanceStatus = 'present' | 'absent' | 'late';
export type LeaveType = 'annual' | 'sick' | 'personal';
export type LeaveStatus = 'pending' | 'approved' | 'rejected';
export type ViewType = 'attendance' | 'leave' | 'directory' | 'announcements' | 'calendar' | 'profile';

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: Department;
  role: string;
  avatarUrl?: string;
  joinDate: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  status: AttendanceStatus;
  checkIn?: string;
  checkOut?: string;
}

export interface LeaveBalanceEntry {
  total: number;
  used: number;
  remaining: number;
}

export interface LeaveBalance {
  employeeId: string;
  employeeName: string;
  annual: LeaveBalanceEntry;
  sick: LeaveBalanceEntry;
  personal: LeaveBalanceEntry;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  submittedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  summary?: string;
  summarizing?: boolean;
  summaryError?: string;
}

export interface AggregatedAttendance {
  employeeId: string;
  employeeName: string;
  department: Department;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  attendanceRate: number;
}
