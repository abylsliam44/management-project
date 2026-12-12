// Public API of the dashboard (analytics & data visualisation) feature.
export { createAnalyticsApi, type AnalyticsApi } from './api/analyticsApi';
export { dashboardReducer, dashboardInvalidated, fetchDashboard, type DashboardState, type DashboardDeps } from './model/dashboardSlice';
export { DashboardContainer } from './containers/DashboardContainer';
