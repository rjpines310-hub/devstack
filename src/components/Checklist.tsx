import { CHECKLIST } from '../data/guide';
import { usePersistentState } from '../state';
import { Progress } from './BlueprintView';

export function Checklist() {
  const [done, setDone] = usePersistentState<string[]>('dsa.checklist', []);
  const total = CHECKLIST.reduce((a, s) => a + s.items.length, 0);
  const toggle = (k: string) => setDone((d) => (d.includes(k) ? d.filter((x) => x !== k) : [...d, k]));

  return (
    <div>
      <section className="hero">
        <h1>Project readiness checklist</h1>
        <p>What you must know before starting a project — from requirements to QA. Progress is saved in this browser.</p>
      </section>
      <div className="row between wrap gap">
        <Progress value={done.length} total={total} label="completed" />
        <button className="btn btn-ghost" onClick={() => confirm('Reset the checklist?') && setDone([])}>Reset checklist</button>
      </div>
      <div className="sec-grid">
        {CHECKLIST.map((s, si) => {
          const n = s.items.filter((_, k) => done.includes(`${si}.${k}`)).length;
          return (
            <div key={s.section} className="panel tight">
              <div className="row between"><h3 className="mt0">{si + 1}. {s.section}</h3><span className="muted small">{n}/{s.items.length}</span></div>
              {s.items.map((item, k) => {
                const key = `${si}.${k}`;
                return (
                  <label key={key} className="todo">
                    <input type="checkbox" checked={done.includes(key)} onChange={() => toggle(key)} />
                    <span>{item}</span>
                  </label>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
