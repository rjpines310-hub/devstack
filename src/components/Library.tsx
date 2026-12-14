import { useMemo, useState } from 'react';
import { CATEGORIES, TECHNOLOGIES, type Category, categoryLabel } from '../data/technologies';
import { useApp } from '../state';
import { CATEGORY_ICONS, TechIcon } from './Icons';
import { Check, LayoutGrid, Minus, Plus, Search } from 'lucide-react';

export function Library() {
  const { openTech, compare, toggleCompare } = useApp();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return TECHNOLOGIES.filter((t) =>
      (cat === 'all' || t.category === cat) &&
      (!needle || [t.name, t.purpose, t.language, t.bestFor, t.examples, ...t.pros, ...t.cons].join(' ').toLowerCase().includes(needle)));
  }, [q, cat]);

  const counts = useMemo(() => {
    const m = new Map<Category, number>();
    for (const t of TECHNOLOGIES) m.set(t.category, (m.get(t.category) ?? 0) + 1);
    return m;
  }, []);

  return (
    <div>
      <section className="hero">
        <h1>Technology library</h1>
        <p>{TECHNOLOGIES.length} languages, frameworks, databases, APIs, tools and services — what each does, its advantages and disadvantages, and when to choose it.</p>
      </section>
      <div className="lib-controls">
        <div className="search-box">
          <Search size={18} />
          <input className="search big" placeholder="Search — try “realtime”, “PHP”, “Philippines”, “offline”…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
        </div>
        <div className="pills">
          <button className={cat === 'all' ? 'active' : ''} onClick={() => setCat('all')}><LayoutGrid size={14} /> All <span>{TECHNOLOGIES.length}</span></button>
          {CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICONS[c.id];
            return <button key={c.id} className={cat === c.id ? 'active' : ''} onClick={() => setCat(c.id)}><Icon size={14} /> {c.label} <span>{counts.get(c.id)}</span></button>;
          })}
        </div>
      </div>
      {cat !== 'all' && <p className="muted">{CATEGORIES.find((c) => c.id === cat)?.blurb}</p>}
      <div className="lib-grid">
        {results.map((t) => (
          <div key={t.id} className="lib-card">
            <button className="lib-card-main" onClick={() => openTech(t.id)}>
              <div className="lib-card-head">
                <TechIcon id={t.id} size={24} />
                <div>
                  <strong>{t.name}</strong>
                  <div className="eyebrow">{categoryLabel(t.category)}{t.language ? ` · ${t.language}` : ''}</div>
                </div>
              </div>
              <p>{t.purpose}</p>
              <div className="pc">
                <span className="ok"><Check size={14} /> {t.pros[0]}</span>
                <span className="err"><Minus size={14} /> {t.cons[0]}</span>
              </div>
            </button>
            <button className={`compare-toggle ${compare.includes(t.id) ? 'on' : ''}`} onClick={() => toggleCompare(t.id)}>
              {compare.includes(t.id) ? <><Check size={14} /> Comparing</> : <><Plus size={14} /> Compare</>}
            </button>
          </div>
        ))}
      </div>
      {results.length === 0 && <p className="muted center">No technologies match “{q}”.</p>}
    </div>
  );
}
