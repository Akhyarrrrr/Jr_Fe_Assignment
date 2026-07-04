import { createContext, useReducer, type ReactNode } from 'react';
import type { LeaveBalance, LeaveRequest, LeaveStatus } from '../../types';
import leaveBalancesData from '../../data/leaveBalances.json';
import leaveRequestsData from '../../data/leaveRequests.json';

interface LeaveState {
  balances: LeaveBalance[];
  requests: LeaveRequest[];
}

type LeaveAction =
  | { type: 'ADD_REQUEST'; payload: LeaveRequest }
  | { type: 'UPDATE_REQUEST_STATUS'; payload: { id: string; status: Exclude<LeaveStatus, 'pending'> } };

function leaveReducer(state: LeaveState, action: LeaveAction): LeaveState {
  switch (action.type) {
    case 'ADD_REQUEST':
      return { ...state, requests: [...state.requests, action.payload] };
    case 'UPDATE_REQUEST_STATUS':
      return {
        ...state,
        requests: state.requests.map((request) => (
          request.id === action.payload.id ? { ...request, status: action.payload.status } : request
        )),
      };
    default:
      return state;
  }
}

const initialState: LeaveState = {
  balances: leaveBalancesData as LeaveBalance[],
  requests: leaveRequestsData as LeaveRequest[],
};

interface LeaveContextValue {
  state: LeaveState;
  dispatch: React.Dispatch<LeaveAction>;
}

const LeaveContext = createContext<LeaveContextValue | null>(null);

export function LeaveProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(leaveReducer, initialState);
  return <LeaveContext.Provider value={{ state, dispatch }}>{children}</LeaveContext.Provider>;
}

export { LeaveContext };
