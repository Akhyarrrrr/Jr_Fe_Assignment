import { useEffect, useRef, useState, type FormEvent } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import employeesData from '../../data/employees.json';
import type { Employee, LeaveRequest, LeaveType } from '../../types';
import { localDateKey } from '../../utils/date';
import useLeave from './useLeave';

const MAX_REASON_LENGTH = 500;
const employees = employeesData as Employee[];

const employeeOptions = employees.map((e) => ({ value: e.id, label: e.name }));
const leaveTypeOptions: { value: LeaveType; label: string }[] = [
  { value: 'annual', label: 'Annual Leave' },
  { value: 'sick', label: 'Sick Leave' },
  { value: 'personal', label: 'Personal Leave' },
];

interface FormErrors {
  employeeId?: string;
  leaveType?: string;
  startDate?: string;
  endDate?: string;
  reason?: string;
}

export default function LeaveRequestForm() {
  const { dispatch } = useLeave();
  const today = localDateKey();
  const submittedTimeoutRef = useRef<number | null>(null);
  const [employeeId, setEmployeeId] = useState('');
  const [leaveType, setLeaveType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => () => {
    if (submittedTimeoutRef.current) window.clearTimeout(submittedTimeoutRef.current);
  }, []);

  const validate = (): FormErrors => {
    const errs: FormErrors = {};
    if (!employeeId) errs.employeeId = 'Please select an employee';
    if (!leaveType) errs.leaveType = 'Please select a leave type';
    if (!startDate) errs.startDate = 'Start date is required';
    else if (startDate < today) errs.startDate = 'Start date must be today or later';
    if (!endDate) errs.endDate = 'End date is required';
    else if (endDate < startDate) errs.endDate = 'End date must be after start date';
    const trimmedReason = reason.trim();
    if (!trimmedReason || trimmedReason.length < 10) errs.reason = 'Reason must be at least 10 characters';
    else if (trimmedReason.length > MAX_REASON_LENGTH) errs.reason = `Reason must be ${MAX_REASON_LENGTH} characters or less`;
    return errs;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const employee = employees.find((emp) => emp.id === employeeId);
    const newRequest: LeaveRequest = {
      id: `lr-${crypto.randomUUID()}`,
      employeeId,
      employeeName: employee?.name || 'Unknown',
      leaveType: leaveType as LeaveType,
      startDate,
      endDate,
      reason: reason.trim(),
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };

    dispatch({ type: 'ADD_REQUEST', payload: newRequest });
    setSubmitted(true);
    setEmployeeId('');
    setLeaveType('');
    setStartDate('');
    setEndDate('');
    setReason('');
    if (submittedTimeoutRef.current) window.clearTimeout(submittedTimeoutRef.current);
    submittedTimeoutRef.current = window.setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <Card className="h-full">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-950 dark:text-white">Request leave</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Submit a pending request for an employee.</p>
      </div>

      {submitted && (
        <div
          className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          role="status"
          aria-live="polite"
        >
          Leave request submitted.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Select
          label="Employee"
          options={employeeOptions}
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
          error={errors.employeeId}
          placeholder="Select employee"
          required
        />
        <Select
          label="Leave type"
          options={leaveTypeOptions}
          value={leaveType}
          onChange={(e) => setLeaveType(e.target.value)}
          error={errors.leaveType}
          placeholder="Select leave type"
          required
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Start date"
            type="date"
            min={today}
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              if (errors.startDate) setErrors((prev) => ({ ...prev, startDate: undefined }));
            }}
            error={errors.startDate}
            required
          />
          <Input
            label="End date"
            type="date"
            min={startDate || today}
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              if (errors.endDate) setErrors((prev) => ({ ...prev, endDate: undefined }));
            }}
            error={errors.endDate}
            required
          />
        </div>
        <div>
          <label htmlFor="reason" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Reason <span className="text-rose-600 dark:text-rose-300">*</span>
          </label>
          <textarea
            id="reason"
            name="reason"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (errors.reason) setErrors((prev) => ({ ...prev, reason: undefined }));
            }}
            rows={4}
            maxLength={MAX_REASON_LENGTH}
            aria-invalid={Boolean(errors.reason)}
            aria-describedby={errors.reason ? 'reason-error' : undefined}
            className={`w-full resize-none rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 transition-colors duration-200 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600/25 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 ${
              errors.reason
                ? 'border-rose-400 focus:border-rose-500 focus-visible:ring-rose-500/25 dark:border-rose-500'
                : 'border-slate-300 dark:border-slate-700'
            }`}
            placeholder="Project handoff, family event, or medical appointment"
            required
          />
          {errors.reason && (
            <p id="reason-error" className="mt-1.5 text-sm font-medium text-rose-600 dark:text-rose-300">
              {errors.reason}
            </p>
          )}
        </div>
        <Button type="submit" className="w-full sm:w-auto">
          Submit Request
        </Button>
      </form>
    </Card>
  );
}
