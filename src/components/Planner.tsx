import { useMemo, useRef, useState } from 'react';
import { usePersistentState } from '../state';
import { generateBlueprint } from '../engine/recommend';
import {
  BUDGETS, DEFAULT_INPUT, DEFAULT_ROLES, ECOSYSTEMS, FEATURES, HOSTINGS, PLATFORMS, PROJECT_TYPES,
  REGIONS, SCALES, TEAMS, TRAFFIC, type Feature, type PlannerInput,
} from '../engine/types';
import { BlueprintView } from './BlueprintView';
import { TechChip } from './TechChip';
import type { LucideIcon } from 'lucide-react';
import { ArrowLeft, ArrowRight, Check, Gauge, CircleCheck, FileUp, RotateCcw, Sparkles, UserPlus, X } from 'lucide-react';
import {
  ALERT_ICONS, FEATURE_ICONS, HOSTING_ICONS, PLATFORM_ICONS, PROJECT_ICONS, SCALE_ICONS, STEP_ICONS, TechIcon,
} from './Icons';

const ECO_TECH: Record<PlannerInput['ecosystem'], string> = { ts: 'typescript', php: 'php', python: 'python', csharp: 'csharp', java: 'java', go: 'go' };

const STEPS = ['Project', 'Features', 'Users & traffic', 'Environment', 'Blueprint'];

export function Planner() {
  const [stored, setInput] = usePersistentState<PlannerInput>('dsa.input', DEFAULT_INPUT);
  const input: PlannerInput = { ...DEFAULT_INPUT, ...stored };
  const [step, setStepRaw] = usePersistentState<number>('dsa.step', 0);
  const setStep = (s: number) => { setStepRaw(s); window.scrollTo({ top: 0 }); };
  const blueprint = useMemo(() => generateBlueprint(input), [JSON.stringify(input)]);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof PlannerInput>(k: K, v: PlannerInput[K]) => setInput((p) => ({ ...DEFAULT_INPUT, ...p, [k]: v }));
  const setType = (t: PlannerInput['projectType']) =>
    setInput((p) => {
      const prev = { ...DEFAULT_INPUT, ...p };
      const rolesWereDefault = JSON.stringify(prev.roles) === JSON.stringify(DEFAULT_ROLES[prev.projectType]);
      return { ...prev, projectType: t, roles: rolesWereDefault ? DEFAULT_ROLES[t] : prev.roles };
    });
  const toggleFeature = (f: Feature) =>
    set('features', input.features.includes(f) ? input.features.filter((x) => x !== f) : [...input.features, f]);

  const importJson = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      setInput({ ...DEFAULT_INPUT, ...(parsed.input ?? parsed) });
      setStep(4);
    } catch {
      alert('That file is not a DevStack Architect plan.');
    }
  };

  return (
    <div>
      {step < 4 && (
        <section className="hero no-print">
          <h1>Plan the stack before you write the code</h1>
          <p>Describe what you're building and get recommended languages, frameworks, databases, APIs, architecture, security, deployment, costs and a development roadmap — with the reasons behind every choice.</p>
        </section>
      )}

      <ol className="stepper no-print">
        {STEPS.map((s, k) => {
          const Icon = STEP_ICONS[k];
          return (
            <li key={s}>
              <button className={k === step ? 'current' : k < step ? 'done' : ''} onClick={() => setStep(k)}>
                <span className="num">{k < step ? <Check size={14} strokeWidth={3} /> : <Icon size={14} />}</span> {s}
              </button>
            </li>
          );
        })}
      </ol>

      {step < 4 ? (
        <div className="planner-grid">
          <div className="panel">
            {step === 0 && (
              <>
                <h2>Describe the software you're planning</h2>
                <div className="form-row two">
                  <label>Project name<input value={input.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Glow Cosmetics Store" /></label>
                  <label>Short description<input value={input.description} onChange={(e) => set('description', e.target.value)} placeholder="Optional — appears in the exported blueprint" /></label>
                </div>
                <h3>What are you building?</h3>
                <div className="cards">
                  {PROJECT_TYPES.map((o) => (
                    <Choice key={o.id} icon={PROJECT_ICONS[o.id]} active={input.projectType === o.id} onClick={() => setType(o.id)} title={o.label} hint={o.hint} />
                  ))}
                </div>
                <h3>Where will it run?</h3>
                <div className="cards">
                  {PLATFORMS.map((o) => <Choice key={o.id} icon={PLATFORM_ICONS[o.id]} active={input.platform === o.id} onClick={() => set('platform', o.id)} title={o.label} hint={o.hint} />)}
                </div>
                <h3>Expected project scale</h3>
                <div className="cards three">
                  {SCALES.map((o) => <Choice key={o.id} icon={SCALE_ICONS[o.id]} active={input.scale === o.id} onClick={() => set('scale', o.id)} title={o.label} hint={o.hint} />)}
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h2>Which features will the system need?</h2>
                <p className="muted">Select all that apply. Each feature adds technologies, tables, endpoints, security items and cost lines.</p>
                <div className="checks">
                  {FEATURES.map((f) => {
                    const Icon = FEATURE_ICONS[f.id];
                    const on = input.features.includes(f.id);
                    return (
                      <label key={f.id} className={`check ${on ? 'on' : ''}`}>
                        <input type="checkbox" className="sr-only" checked={on} onChange={() => toggleFeature(f.id)} />
                        <span className="check-icon"><Icon size={18} /></span>
                        <span className="check-label">{f.label}</span>
                        <span className="check-box">{on && <Check size={13} strokeWidth={3} />}</span>
                      </label>
                    );
                  })}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2>Who will use it?</h2>
                <h3>User roles</h3>
                <p className="muted">These drive the RBAC permission matrix, database seed roles and API access rules. The first role is treated as the administrator.</p>
                <RoleEditor roles={input.roles} onChange={(r) => set('roles', r)} onReset={() => set('roles', DEFAULT_ROLES[input.projectType])} />
                <h3>Expected concurrent users at peak</h3>
                <div className="cards four">
                  {TRAFFIC.map((o) => <Choice key={o.id} icon={Gauge} active={input.traffic === o.id} onClick={() => set('traffic', o.id)} title={o.label} hint={o.hint} />)}
                </div>
                <h3>Where are your users?</h3>
                <p className="muted">Affects payment gateways, compliance notes and cost estimates.</p>
                <Segmented value={input.region} options={REGIONS} onChange={(v) => set('region', v)} />
              </>
            )}

            {step === 3 && (
              <>
                <h2>Development environment & constraints</h2>
                <h3>Preferred programming ecosystem</h3>
                <div className="cards six">
                  {ECOSYSTEMS.map((o) => (
                    <button key={o.id} type="button" className={`choice eco ${input.ecosystem === o.id ? 'active' : ''}`} aria-pressed={input.ecosystem === o.id} onClick={() => set('ecosystem', o.id)}>
                      <TechIcon id={ECO_TECH[o.id]} size={22} />
                      <strong>{o.label}</strong>
                    </button>
                  ))}
                </div>
                <h3>Hosting preference</h3>
                <div className="cards">
                  {HOSTINGS.map((o) => <Choice key={o.id} icon={HOSTING_ICONS[o.id]} active={input.hosting === o.id} onClick={() => set('hosting', o.id)} title={o.label} hint={o.hint} />)}
                </div>
                <div className="form-row two">
                  <div><h3>Team size</h3><Segmented value={input.team} options={TEAMS} onChange={(v) => set('team', v)} /></div>
                  <div><h3>Budget</h3><Segmented value={input.budget} options={BUDGETS} onChange={(v) => set('budget', v)} /></div>
                </div>
              </>
            )}

            <div className="step-nav">
              <button className="btn btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={16} /> Back</button>
              <div className="row gap">
                <button className="btn btn-ghost" onClick={() => fileRef.current?.click()}><FileUp size={16} /> Import plan</button>
                <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
                {step < 3 ? (
                  <button className="btn btn-primary" onClick={() => setStep(step + 1)}>Next <ArrowRight size={16} /></button>
                ) : (
                  <button className="btn btn-primary" onClick={() => setStep(4)}><Sparkles size={16} /> Generate blueprint</button>
                )}
              </div>
            </div>
          </div>

          <aside className="panel preview">
            <div className="eyebrow row gap-sm"><span className="live-dot" /> Live recommendation</div>
            <h3 className="mt0">{blueprint.architecture.style}</h3>
            {blueprint.picks
              .filter((p) => ['Web UI framework', 'Mobile app', 'Desktop shell', 'Backend framework', 'AI microservice', 'Primary database', 'ORM / data access', 'Cache, sessions & queues', 'Authentication', 'Payments', 'Server', 'Platform', 'Cloud', 'Hosting'].includes(p.layer))
              .map((p) => (
                <div key={p.layer} className="preview-row">
                  <span className="muted small">{p.layer}</span>
                  <div className="chips">{p.techIds.map((id) => <TechChip key={id} id={id} />)}</div>
                </div>
              ))}
            <WarningSummary warnings={blueprint.warnings} />
            <button className="btn btn-primary full" onClick={() => setStep(4)}>See full blueprint <ArrowRight size={16} /></button>
          </aside>
        </div>
      ) : (
        <BlueprintView blueprint={blueprint} onEdit={() => setStep(0)} />
      )}
    </div>
  );
}

function WarningSummary({ warnings }: { warnings: { level: string; title: string }[] }) {
  const issues = warnings.filter((w) => w.level !== 'info');
  if (!issues.length) return <p className="small ok row gap-sm"><CircleCheck size={16} /> No compatibility issues</p>;
  return (
    <ul className="warn-mini">
      {issues.map((w) => {
        const Icon = ALERT_ICONS[w.level as 'error' | 'warn'];
        return <li key={w.title} className={w.level}><Icon size={15} /> {w.title}</li>;
      })}
    </ul>
  );
}

function Choice({ active, onClick, title, hint, icon: Icon }: { active: boolean; onClick: () => void; title: string; hint?: string; icon?: LucideIcon }) {
  return (
    <button type="button" className={`choice ${Icon ? 'has-icon' : ''} ${active ? 'active' : ''}`} onClick={onClick} aria-pressed={active}>
      {Icon && <span className="choice-icon"><Icon size={20} /></span>}
      <span className="choice-text">
        <strong>{title}</strong>
        {hint && <span>{hint}</span>}
      </span>
      {active && <span className="choice-check"><Check size={12} strokeWidth={3} /></span>}
    </button>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="segmented" role="radiogroup">
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} className={value === o.id ? 'active' : ''} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function RoleEditor({ roles, onChange, onReset }: { roles: string[]; onChange: (r: string[]) => void; onReset: () => void }) {
  const [draft, setDraft] = useState('');
  const add = () => {
    const name = draft.trim();
    if (name && !roles.includes(name)) onChange([...roles, name]);
    setDraft('');
  };
  return (
    <div>
      <div className="chips roles">
        {roles.map((r, k) => (
          <span key={r} className={`chip static ${k === 0 ? 'chip-accent' : ''}`}>
            {r}
            <button aria-label={`Remove ${r}`} onClick={() => onChange(roles.filter((x) => x !== r))}><X size={13} /></button>
          </span>
        ))}
      </div>
      <div className="row gap">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="Add a role, e.g. Auditor" />
        <button className="btn" onClick={add}><UserPlus size={16} /> Add</button>
        <button className="btn btn-ghost" onClick={onReset}><RotateCcw size={15} /> Reset</button>
      </div>
    </div>
  );
}
