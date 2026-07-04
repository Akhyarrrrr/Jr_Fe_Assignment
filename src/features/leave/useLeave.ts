import { useContext } from 'react';
import { LeaveContext } from './LeaveContext';

export default function useLeave() {
  const ctx = useContext(LeaveContext);
  if (!ctx) throw new Error('useLeave must be used within LeaveProvider');
  return ctx;
}
