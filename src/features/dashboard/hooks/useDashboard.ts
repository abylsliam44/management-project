import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useThunkDispatch } from '@/shared';
import { fetchDashboard, selectDashboard } from '../model/dashboardSlice';

/** Fetches analytics on mount and whenever the data was marked stale by other modules. */
export function useDashboard() {
  const dispatch = useThunkDispatch();
  const state = useSelector(selectDashboard);
  const refresh = useCallback(() => dispatch(fetchDashboard()), [dispatch]);
  useEffect(() => {
    if (state.stale) void refresh();
  }, [state.stale, refresh]);
  return { ...state, refresh };
}
