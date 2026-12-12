export const env = {
  apiMode: (import.meta.env.VITE_API_MODE ?? 'mock') as 'mock' | 'rest',
  apiUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api',
} as const;
