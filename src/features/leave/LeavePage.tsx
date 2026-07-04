import LeaveSummary from './LeaveSummary';
import LeaveRequestForm from './LeaveRequestForm';
import LeaveRequestList from './LeaveRequestList';
import LeaveChart from './LeaveChart';
import Card from '../../components/ui/Card';
import useLeave from './useLeave';

export default function LeavePage() {
  const { state } = useLeave();

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)]">
        <LeaveSummary />
        <LeaveRequestForm />
      </div>
      <Card>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-950 dark:text-white">Leave distribution</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Used and remaining days grouped by leave type.</p>
        </div>
        <LeaveChart balances={state.balances} />
      </Card>
      <LeaveRequestList />
    </div>
  );
}
