import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { toErrorMessage } from '@/core';
import { failWith, initialAsyncState, startLoading, succeed, type AsyncState } from '@/shared';
import type { AnalyticsApi } from '../api/analyticsApi';
import type { AnalyticsSummary } from './types';

export interface DashboardDeps {
  analyticsApi: AnalyticsApi;
}

export interface DashboardState extends AsyncState {
  summary: AnalyticsSummary | null;
  /** Set by other modules (via app listeners) when underlying data changed. */
  stale: boolean;
  lastUpdated: string | null;
}

const initialState: DashboardState = { ...initialAsyncState, summary: null, stale: true, lastUpdated: null };

type Root = { dashboard: DashboardState };
const createThunk = createAsyncThunk.withTypes<{ extra: DashboardDeps; state: Root; rejectValue: string }>();

export const fetchDashboard = createThunk(
  'dashboard/fetch',
  async (_: void, { extra, rejectWithValue }) => {
    try {
      return await extra.analyticsApi.summary();
    } catch (e) {
      return rejectWithValue(toErrorMessage(e));
    }
  },
  { condition: (_, { getState }) => getState().dashboard.status !== 'loading' },
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    /** Public "event" other modules can trigger without knowing dashboard internals. */
    dashboardInvalidated(state) {
      state.stale = true;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchDashboard.pending, (s) => startLoading(s))
      .addCase(fetchDashboard.fulfilled, (s, a) => {
        succeed(s);
        s.summary = a.payload;
        s.stale = false;
        s.lastUpdated = a.payload.generatedAt;
      })
      .addCase(fetchDashboard.rejected, (s, a) => {
        if (!a.meta.condition) failWith(s, a.payload);
        s.stale = false; // avoid refetch loops; user can retry manually
      });
  },
});

export const { dashboardInvalidated } = dashboardSlice.actions;
export const dashboardReducer = dashboardSlice.reducer;
export const selectDashboard = (s: Root) => s.dashboard;
