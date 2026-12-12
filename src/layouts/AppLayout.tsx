import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { NotificationBellContainer, ToastContainer } from '@/features/notifications';
import { useThemeSync } from '@/features/settings';
import { Avatar } from '@/shared';

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'M3 13h8V3H3zm10 8h8V11h-8zM3 21h8v-6H3zm10-18v6h8V3z', end: true },
  { to: '/projects', label: 'Projects', icon: 'M3 7h18M3 12h18M3 17h12' },
  { to: '/notifications', label: 'Notifications', icon: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9' },
  { to: '/settings', label: 'Settings', icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z' },
];

/** Application shell. Composes widgets from several features without them knowing each other. */
export function AppLayout() {
  useThemeSync();
  const { user, logout } = useAuth();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand__logo">✓</span> Project Management
        </div>
        <nav className="nav">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => (isActive ? 'nav__link is-active' : 'nav__link')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={n.icon} />
              </svg>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__footer muted small">Astana IT University · Assignment 1</div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div />
          <div className="topbar__right">
            <NotificationBellContainer />
            {user && (
              <NavLink to="/profile" className="user-chip">
                <Avatar name={user.name} color={user.avatarColor} size={30} />
                <span>{user.name}</span>
              </NavLink>
            )}
            <button className="btn btn--ghost btn--sm" onClick={() => void logout()}>
              Log out
            </button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
