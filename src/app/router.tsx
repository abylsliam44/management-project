import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import { RequireAuth } from '@/features/auth';
import { AppLayout } from '@/layouts/AppLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

/**
 * Route-level code splitting: each feature page is a separate chunk that is
 * downloaded only when the route is visited (e.g. Recharts ships with the dashboard only).
 */
const lazyPage = <K extends string>(loader: () => Promise<Record<K, React.ComponentType>>, name: K) => async () => ({
  Component: (await loader())[name],
});

export const routes: RouteObject[] = [
  {
    element: <AuthLayout />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, lazy: lazyPage(() => import('@/pages/DashboardPage'), 'DashboardPage') },
      { path: 'projects', lazy: lazyPage(() => import('@/pages/ProjectsPage'), 'ProjectsPage') },
      { path: 'projects/:projectId', lazy: lazyPage(() => import('@/pages/ProjectBoardPage'), 'ProjectBoardPage') },
      { path: 'notifications', lazy: lazyPage(() => import('@/pages/NotificationsPage'), 'NotificationsPage') },
      { path: 'settings', lazy: lazyPage(() => import('@/pages/SettingsPage'), 'SettingsPage') },
      { path: 'profile', lazy: lazyPage(() => import('@/pages/ProfilePage'), 'ProfilePage') },
      { path: 'dashboard', element: <Navigate to="/" replace /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes);
