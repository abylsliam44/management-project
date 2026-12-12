import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { selectTheme } from '../model/settingsSlice';

/** Applies the selected theme to <html data-theme>, following the OS when "system". */
export function useThemeSync() {
  const theme = useSelector(selectTheme);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolved = theme === 'system' ? (mq?.matches ? 'dark' : 'light') : theme;
      document.documentElement.dataset.theme = resolved;
    };
    apply();
    if (theme !== 'system' || !mq) return;
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
}
