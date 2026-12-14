import { createContext, useContext, useEffect, useState } from 'react';

/** localStorage-backed state that survives private windows / blocked storage. */
export function usePersistentState<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable — keep in memory */
    }
  }, [key, value]);
  return [value, setValue];
}

interface AppCtx {
  openTech: (id: string) => void;
  compare: string[];
  toggleCompare: (id: string) => void;
  setCompare: (ids: string[]) => void;
  go: (route: Route) => void;
}

export type Route = 'planner' | 'library' | 'compare' | 'checklist' | 'guide';

export const AppContext = createContext<AppCtx>(null!);
export const useApp = () => useContext(AppContext);
