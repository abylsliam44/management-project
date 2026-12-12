import { useEffect, type RefObject } from 'react';

/** Calls `handler` when a pointer event happens outside `ref` (used by dropdowns). */
export function useClickOutside(ref: RefObject<HTMLElement>, handler: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const listener = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) handler();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && handler();
    document.addEventListener('mousedown', listener);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, handler, enabled]);
}
