import { useEffect, useMemo, useState } from 'react';
import type { Blueprint, Table } from '../engine/types';
import { groupedPicks, toMarkdown, markdownToHtml, toWordHtml, download, fmtCost } from '../engine/export';
import { costTotals } from '../engine/costs';
import { toDDL, toMermaidER } from '../engine/schema';
import { tech } from '../data/technologies';
import { TechChip } from './TechChip';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { Segmented } from './Planner';
import { ALERT_ICONS, GROUP_ICONS, TAB_ICONS, TechIcon } from './Icons';
import { Copy, Download, FileText, FileType, Pencil, Printer, Save } from 'lucide-react';

const TABS = ['Stack', 'Architecture', 'Database', 'API', 'Security', 'Costs', 'Roadmap'] as const;
type Tab = (typeof TABS)[number];

export function BlueprintView({ blueprint: b, onEdit }: { blueprint: Blueprint; onEdit: () => void }) {
  const [tab, setTab] = useState<Tab>('Stack');
  const [printing, setPrinting] = useState(false);
  const slug = (b.input.name || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-');

  useEffect(() => {
    if (!printing) return;
    const done = () => setPrinting(false);
    window.addEventListener('afterprint', done);
    const t = setTimeout(() => window.print(), 50);
    return () => { clearTimeout(t); window.removeEventListener('afterprint', done); };
  }, [printing]);

  const md = () => toMarkdown(b);
  const copyMd = async () => {
    try { await navigator.clipboard.writeText(md()); alert('Blueprint copied as Markdown.'); } catch { download(`${slug}-blueprint.md`, md(), 'text/markdown'); }
  };

  const sections = printing ? [...TABS] : [tab];

  return (
    <div className="blueprint">
      <div className="bp-head">
        <div>
          <div className="eyebrow">Technical blueprint</div>
          <h1 className="mt0">{b.input.name || 'Untitled project'}</h1>
          {b.input.description && <p className="muted">{b.input.description}</p>}
          <p className="lead">{b.summary}</p>
        </div>
        <div className="export no-print">
          <button className="btn btn-ghost" onClick={onEdit}><Pencil size={15} /> Edit inputs</button>
          <button className="btn" onClick={() => download(`${slug}-blueprint.md`, md(), 'text/markdown')}><FileText size={15} /> Markdown</button>
          <button className="btn" onClick={() => download(`${slug}-blueprint.doc`, toWordHtml(b, markdownToHtml(md())), 'application/msword')}><FileType size={15} /> Word</button>
          <button className="btn" onClick={() => setPrinting(true)}><Printer size={15} /> PDF / Print</button>
          <button className="btn" onClick={copyMd}><Copy size={15} /> Copy</button>
          <button className="btn btn-ghost" onClick={() => download(`${slug}-plan.json`, JSON.stringify({ input: b.input }, null, 2), 'application/json')}><Save size={15} /> Save plan</button>
        </div>
      </div>

      <div className="tabs no-print" role="tablist">
        {TABS.map((t) => {
          const Icon = TAB_ICONS[t];
          return <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}><Icon size={16} /> {t}</button>;
        })}
      </div>

      {sections.map((s) => (
        <section key={s} className="bp-section">
          {printing && <h2>{s}</h2>}
          {s === 'Stack' && <StackTab b={b} />}
          {s === 'Architecture' && <ArchitectureTab b={b} />}
          {s === 'Database' && <DatabaseTab b={b} />}
          {s === 'API' && <ApiTab b={b} />}
          {s === 'Security' && <SecurityTab b={b} />}
          {s === 'Costs' && <CostsTab b={b} />}
          {s === 'Roadmap' && <RoadmapTab b={b} />}
        </section>
      ))}
    </div>
  );
}

function Warnings({ b }: { b: Blueprint }) {
  return (
    <div className="warnings">
      {b.warnings.map((w) => {
        const Icon = ALERT_ICONS[w.level];
        return (
          <div key={w.title} className={`alert ${w.level}`}>
            <Icon size={18} className="alert-icon" />
            <div><strong>{w.title}</strong><span>{w.detail}</span></div>
          </div>
        );
      })}
    </div>
  );
}

function StackTab({ b }: { b: Blueprint }) {
  return (
    <>
      <h3>Compatibility review</h3>
      <Warnings b={b} />
      {groupedPicks(b).map(({ group, picks }) => {
        const GIcon = GROUP_ICONS[group];
        return (
        <div key={group} className="stack-group">
          <h3 className="group-title"><span className="group-icon"><GIcon size={16} /></span>{group}</h3>
          <div className="pick-grid">
            {picks.map((p) => (
              <div key={p.layer} className="pick">
                <div className="pick-head">
                  <div className="pick-icons">{p.techIds.slice(0, 4).map((id) => <TechIcon key={id} id={id} size={18} />)}</div>
                  <div className="eyebrow">{p.layer}</div>
                </div>
                <div className="chips">{p.techIds.map((id) => <TechChip key={id} id={id} />)}</div>
                <p>{p.reason}</p>
                {p.alternatives && p.alternatives.length > 0 && (
                  <div className="alts"><span className="muted small">Alternatives</span>{p.alternatives.map((id) => <TechChip key={id} id={id} muted />)}</div>
                )}
              </div>
            ))}
          </div>
        </div>
        );
      })}
    </>
  );
}

function ArchitectureTab({ b }: { b: Blueprint }) {
  return (
    <>
      <div className="arch-intro">
        <div>
          <div className="eyebrow">Architecture style</div>
          <h3 className="mt0">{b.architecture.style}</h3>
          <p>{b.architecture.description}</p>
        </div>
        <div>
          <div className="eyebrow">Patterns</div>
          <div className="chips">{b.architecture.patterns.map((p) => <span key={p} className="chip static">{p}</span>)}</div>
        </div>
      </div>
      <ArchitectureDiagram b={b} />
    </>
  );
}

function DatabaseTab({ b }: { b: Blueprint }) {
  const [engine, setEngine] = useState(b.dbEngine);
  useEffect(() => setEngine(b.dbEngine), [b.dbEngine]);
  const [view, setView] = useState<'tables' | 'sql' | 'mermaid'>('tables');
  const ddl = useMemo(() => toDDL(b.tables, engine), [b.tables, engine]);
  const modules = useMemo(() => {
    const m = new Map<string, Table[]>();
    for (const t of b.tables) m.set(t.module, [...(m.get(t.module) ?? []), t]);
    return [...m.entries()];
  }, [b.tables]);
  const copy = (s: string) => navigator.clipboard?.writeText(s).catch(() => undefined);

  return (
    <>
      <div className="row between wrap gap no-print">
        <p className="muted mt0">
          {b.tables.length} tables for <strong>{tech(b.dbEngine).name}</strong>. Click a reference to jump to its table.
        </p>
        <div className="row gap wrap">
          <Segmented value={view} options={[{ id: 'tables', label: 'Tables' }, { id: 'sql', label: 'SQL DDL' }, { id: 'mermaid', label: 'Mermaid ERD' }]} onChange={setView} />
        </div>
      </div>
      {view === 'tables' && modules.map(([mod, tables]) => (
        <div key={mod}>
          <h3>{mod}</h3>
          <div className="table-grid">
            {tables.map((t) => (
              <div key={t.name} className="db-table" id={`tbl-${t.name}`}>
                <div className="db-table-name">{t.name}</div>
                <ul>
                  {t.columns.map((c) => (
                    <li key={c.name}>
                      <span className={c.pk ? 'pk' : ''}>{c.name}</span>
                      <span className="muted">
                        {c.pk ? 'PK' : c.fk ? <a href={`#tbl-${c.fk}`} onClick={(e) => { e.preventDefault(); document.getElementById(`tbl-${c.fk}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>→ {c.fk}</a> : c.type.startsWith('enum') ? 'enum' : c.type}
                        {c.unique && ' · unique'}{c.nullable && ' · null'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ))}
      {view === 'sql' && (
        <>
          <div className="row gap wrap">
            <Segmented value={engine} options={[{ id: 'postgresql', label: 'PostgreSQL' }, { id: 'mysql', label: 'MySQL' }, { id: 'sqlserver', label: 'SQL Server' }, { id: 'sqlite', label: 'SQLite' }]} onChange={setEngine} />
            <button className="btn" onClick={() => copy(ddl)}><Copy size={15} /> Copy SQL</button>
            <button className="btn btn-ghost" onClick={() => download('schema.sql', ddl, 'text/plain')}><Download size={15} /> Download .sql</button>
          </div>
          <pre className="code">{ddl}</pre>
        </>
      )}
      {view === 'mermaid' && (
        <>
          <p className="muted">Paste into GitHub, Notion, or mermaid.live to render the ER diagram.</p>
          <button className="btn" onClick={() => copy(toMermaidER(b.tables))}><Copy size={15} /> Copy Mermaid</button>
          <pre className="code">{toMermaidER(b.tables)}</pre>
        </>
      )}
    </>
  );
}

function ApiTab({ b }: { b: Blueprint }) {
  const [q, setQ] = useState('');
  const rows = b.endpoints.filter((e) => `${e.method} ${e.path} ${e.purpose} ${e.access}`.toLowerCase().includes(q.toLowerCase()));
  const integrations = b.picks.filter((p) => p.group === 'APIs & Integrations');
  return (
    <>
      <div className="row between wrap gap">
        <p className="muted mt0">{b.endpoints.length} REST endpoints. All return JSON; validate input and check permissions on every one.</p>
        <input className="search" placeholder="Filter endpoints…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Method</th><th>Path</th><th>Purpose</th><th>Access</th></tr></thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.method + e.path}>
                <td><span className={`method m-${e.method}`}>{e.method}</span></td>
                <td><code>{e.path}</code></td>
                <td>{e.purpose}</td>
                <td className="muted">{e.access}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>Third-party integrations</h3>
      <div className="pick-grid">
        {integrations.map((p) => (
          <div key={p.layer} className="pick">
            <div className="pick-head">
              <div className="pick-icons">{p.techIds.slice(0, 4).map((id) => <TechIcon key={id} id={id} size={18} />)}</div>
              <div className="eyebrow">{p.layer}</div>
            </div>
            <div className="chips">{p.techIds.map((id) => <TechChip key={id} id={id} />)}</div>
            <p>{p.reason}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function SecurityTab({ b }: { b: Blueprint }) {
  const [done, setDone] = useState<Set<string>>(new Set());
  const total = b.security.reduce((a, s) => a + s.items.length, 0);
  const toggle = (k: string) => setDone((d) => { const n = new Set(d); n.has(k) ? n.delete(k) : n.add(k); return n; });
  return (
    <>
      <Progress value={done.size} total={total} label="security items addressed" />
      <div className="sec-grid">
        {b.security.map((s) => (
          <div key={s.area} className="panel tight">
            <h3 className="mt0">{s.area}</h3>
            {s.items.map((item) => (
              <label key={item} className="todo">
                <input type="checkbox" checked={done.has(item)} onChange={() => toggle(item)} />
                <span>{item}</span>
              </label>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

function CostsTab({ b }: { b: Blueprint }) {
  const t = costTotals(b.costs);
  const max = Math.max(1, ...b.costs.filter((c) => (c.period ?? 'month') === 'month').map((c) => c.max));
  const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
  return (
    <>
      <div className="stat-row">
        <div className="stat"><span className="muted small">Estimated monthly</span><strong>{money(t.monthlyMin)} – {money(t.monthlyMax)}</strong></div>
        {t.onceMax > 0 && <div className="stat"><span className="muted small">One-time</span><strong>{money(t.onceMin)} – {money(t.onceMax)}</strong></div>}
        <div className="stat"><span className="muted small">First year (approx.)</span><strong>{money(t.monthlyMin * 12 + t.onceMin)} – {money(t.monthlyMax * 12 + t.onceMax)}</strong></div>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Item</th><th>Estimate (USD)</th><th className="hide-sm">Range</th><th>Note</th></tr></thead>
          <tbody>
            {b.costs.map((c) => (
              <tr key={c.item}>
                <td>{c.item}</td>
                <td className="nowrap">{fmtCost(c)}</td>
                <td className="hide-sm">
                  {(c.period ?? 'month') === 'month' && c.max > 0 && (
                    <div className="bar"><span style={{ left: `${(c.min / max) * 100}%`, width: `${Math.max(2, ((c.max - c.min) / max) * 100)}%` }} /></div>
                  )}
                </td>
                <td className="muted small">{c.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">Rough planning estimates based on typical public pricing — not quotes. Development labor is not included. Verify current provider pricing before presenting to a client.</p>
    </>
  );
}

function RoadmapTab({ b }: { b: Blueprint }) {
  const total = b.roadmap.reduce((a, p) => a + p.weeks, 0);
  let start = 0;
  return (
    <>
      <div className="stat-row">
        <div className="stat"><span className="muted small">Estimated duration</span><strong>~{total} weeks</strong></div>
        <div className="stat"><span className="muted small">Phases</span><strong>{b.roadmap.length}</strong></div>
        <div className="stat"><span className="muted small">Team</span><strong>{b.input.team}</strong></div>
      </div>
      <div className="gantt">
        {b.roadmap.map((p) => {
          const s = start;
          start += p.weeks;
          return (
            <div key={p.name} className="gantt-row">
              <div className="gantt-label">
                <strong>{p.name}</strong>
                <span className="muted small">Week {s + 1}{p.weeks > 1 ? `–${s + p.weeks}` : ''}</span>
              </div>
              <div className="gantt-track"><span style={{ left: `${(s / total) * 100}%`, width: `${(p.weeks / total) * 100}%` }} /></div>
              <ul className="gantt-tasks">{p.tasks.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          );
        })}
      </div>
      <p className="muted small">Durations scale with project size, feature count and team size. Treat them as a starting point for your own estimate.</p>
    </>
  );
}

export function Progress({ value, total, label }: { value: number; total: number; label: string }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="progress">
      <div className="progress-bar"><span style={{ width: `${pct}%` }} /></div>
      <span className="small"><strong>{pct}%</strong> · {value}/{total} {label}</span>
    </div>
  );
}
