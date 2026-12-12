import type { HttpClient } from '@/core';
import type { AnalyticsSummary } from '../model/types';

export interface AnalyticsApi {
  summary(): Promise<AnalyticsSummary>;
}

export function createAnalyticsApi(http: HttpClient): AnalyticsApi {
  return { summary: () => http.get('/analytics/summary') };
}
