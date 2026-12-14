import { CATEGORIES, TECHNOLOGIES, tech, categoryLabel } from '../data/technologies';
import { HEAD_TO_HEAD } from '../data/guide';
import { useApp } from '../state';
import { TechIcon } from './Icons';
import { Scale } from 'lucide-react';

export function Compare() {
  const { compare, setCompare } = useApp();
  const items = compare.map(tech);
  const pairVerdicts = HEAD_TO_HEAD.filter((h) => compare.includes(h.a) && compare.includes(h.b));
  const slots = [0, 1, 2];

  const setSlot = (k: number, id: string) => {
    const next = [...compare];
    if (id) next[k] = id; else next.splice(k, 1);
    setCompare([...new Set(next.filter(Boolean))].slice(0, 3));
  };

  return (
    <div>
      <section className="hero">
        <h1>Compare technologies</h1>
        <p>Put up to three technologies side by side. Common head-to-heads include a verdict on when to choose each.</p>
      </section>

      <h3>Popular comparisons</h3>
      <div className="pills">
        {HEAD_TO_HEAD.map((h) => (
          <button key={h.a + h.b} className={compare.includes(h.a) && compare.includes(h.b) && compare.length === 2 ? 'active' : ''} onClick={() => setCompare([h.a, h.b])}>
            <TechIcon id={h.a} size={14} tile={false} /> {tech(h.a).name} <span className="vs">vs</span> <TechIcon id={h.b} size={14} tile={false} /> {tech(h.b).name}
          </button>
        ))}
      </div>

      <div className="compare-pickers">
        {slots.map((k) => (
          <select key={k} value={compare[k] ?? ''} onChange={(e) => setSlot(k, e.target.value)} disabled={k > compare.length}>
            <option value="">{k < compare.length ? '— remove —' : `Choose technology ${k + 1}…`}</option>
            {CATEGORIES.map((c) => (
              <optgroup key={c.id} label={c.label}>
                {TECHNOLOGIES.filter((t) => t.category === c.id).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </optgroup>
            ))}
          </select>
        ))}
      </div>

      {pairVerdicts.map((v) => (
        <div key={v.a + v.b} className="verdict">
          <div className="eyebrow row gap-sm"><Scale size={14} /> Verdict · {tech(v.a).name} vs {tech(v.b).name}</div>
          <p>{v.verdict}</p>
        </div>
      ))}

      {items.length > 0 ? (
        <div className="table-wrap">
          <table className="data compare-table">
            <thead>
              <tr><th></th>{items.map((t) => <th key={t.id}><div className="compare-head"><TechIcon id={t.id} size={22} /><span>{t.name}</span></div></th>)}</tr>
            </thead>
            <tbody>
              <tr><th>Category</th>{items.map((t) => <td key={t.id}>{categoryLabel(t.category)}</td>)}</tr>
              <tr><th>Language</th>{items.map((t) => <td key={t.id}>{t.language ?? '—'}</td>)}</tr>
              <tr><th>Purpose</th>{items.map((t) => <td key={t.id}>{t.purpose}</td>)}</tr>
              <tr><th>Advantages</th>{items.map((t) => <td key={t.id}><ul className="ok-list">{t.pros.map((p) => <li key={p}>{p}</li>)}</ul></td>)}</tr>
              <tr><th>Disadvantages</th>{items.map((t) => <td key={t.id}><ul className="err-list">{t.cons.map((p) => <li key={p}>{p}</li>)}</ul></td>)}</tr>
              <tr><th>Best for</th>{items.map((t) => <td key={t.id}>{t.bestFor ?? '—'}</td>)}</tr>
              <tr><th>Examples</th>{items.map((t) => <td key={t.id}>{t.examples ?? '—'}</td>)}</tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted center">Pick a popular comparison above, or add technologies from the Tech Library.</p>
      )}
      {items.length > 0 && <button className="btn btn-ghost" onClick={() => setCompare([])}>Clear comparison</button>}
    </div>
  );
}
