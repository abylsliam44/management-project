import { Outlet } from 'react-router-dom';
import { useThemeSync } from '@/features/settings';

export function AuthLayout() {
  useThemeSync();
  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="brand brand--center">
          <span className="brand__logo">✓</span> Project Management
        </div>
        <p className="muted center">Project management &amp; analytics workspace</p>
        <Outlet />
      </div>
    </div>
  );
}
