/** Key-value persistence abstraction (localStorage in the browser, in-memory in tests). */
export interface StorageService {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
}

const PREFIX = 'taskflow:';

export function createLocalStorage(): StorageService {
  return {
    get<T>(key: string) {
      try {
        const raw = window.localStorage.getItem(PREFIX + key);
        return raw ? (JSON.parse(raw) as T) : null;
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
      } catch {
        /* storage full or unavailable — persistence is best-effort */
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(PREFIX + key);
      } catch {
        /* ignore */
      }
    },
  };
}

export function createMemoryStorage(initial: Record<string, unknown> = {}): StorageService {
  const map = new Map(Object.entries(initial));
  return {
    get: <T,>(k: string) => (map.has(k) ? (map.get(k) as T) : null),
    set: (k, v) => void map.set(k, v),
    remove: (k) => void map.delete(k),
  };
}
