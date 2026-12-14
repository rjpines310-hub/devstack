import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppContext, type Route, usePersistentState } from './state';
import { TechModal } from './components/TechChip';
import { Planner } from './components/Planner';
import { Library } from './components/Library';
import { Compare } from './components/Compare';
import { Checklist } from './components/Checklist';
import { Guide } from './components/Guide';
import { NAV_ICONS } from './components/Icons';
import { Layers3 } from 'lucide-react';

const ROUTES: { id: Route; label: string }[] = [
  { id: 'planner', label: 'Planner' },
  { id: 'library', label: 'Tech Library' },
  { id: 'compare', label: 'Compare' },
  { id: 'checklist', label: 'Readiness' },
  { id: 'guide', label: 'Guide' },
];

const readHash = (): Route => {
  const h = window.location.hash.replace('#/', '') as Route;
  return ROUTES.some((r) => r.id === h) ? h : 'planner';
};

export default function App() {
  const [route, setRoute] = useState<Route>(readHash);
  const [detail, setDetail] = useState<string | null>(null);
  const [compare, setCompare] = usePersistentState<string[]>('dsa.compare', []);

  useEffect(() => {
    const onHash = () => setRoute(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((r: Route) => {
    window.location.hash = `#/${r}`;
    window.scrollTo({ top: 0 });
  }, []);

  const ctx = useMemo(() => ({
    openTech: setDetail,
    compare,
    setCompare,
    toggleCompare: (id: string) =>
      setCompare((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(-3))),
    go,
  }), [compare, setCompare, go]);

  return (
    <AppContext.Provider value={ctx}>
      <header className="topbar no-print">
        <a className="brand" href="#/planner">
          <span className="logo" aria-hidden><Layers3 size={18} strokeWidth={2.2} /></span> DevStack <span>Architect</span>
        </a>
        <nav>
          {ROUTES.map((r) => {
            const Icon = NAV_ICONS[r.id];
            return (
            <a key={r.id} href={`#/${r.id}`} className={route === r.id ? 'active' : ''} aria-label={r.label} title={r.label}>
              <Icon size={16} />
              <span className="nav-label">{r.label}</span>
              {r.id === 'compare' && compare.length > 0 && <span className="badge">{compare.length}</span>}
            </a>
            );
          })}
        </nav>
      </header>
      <main className="container">
        {route === 'planner' && <Planner />}
        {route === 'library' && <Library />}
        {route === 'compare' && <Compare />}
        {route === 'checklist' && <Checklist />}
        {route === 'guide' && <Guide />}
      </main>
      <footer className="footer no-print">
        Recommendations are a starting point. Production decisions should also weigh security, compliance, budget, team skills and provider availability.
      </footer>
      {detail && <TechModal id={detail} onClose={() => setDetail(null)} />}
    </AppContext.Provider>
  );
}
