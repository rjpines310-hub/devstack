import { useEffect } from 'react';
import { tech, categoryLabel } from '../data/technologies';
import { useApp } from '../state';
import { TechIcon } from './Icons';
import { Check, GitCompareArrows, Plus, X } from 'lucide-react';

export function TechChip({ id, muted }: { id: string; muted?: boolean }) {
  const { openTech } = useApp();
  return (
    <button type="button" className={`chip tech-chip ${muted ? 'chip-muted' : ''}`} onClick={() => openTech(id)} title="View details">
      <TechIcon id={id} size={14} tile={false} />
      {tech(id).name}
    </button>
  );
}

export function TechModal({ id, onClose }: { id: string; onClose: () => void }) {
  const { compare, toggleCompare, go } = useApp();
  const t = tech(id);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const inCompare = compare.includes(id);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="tech-title" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="row gap-lg">
            <TechIcon id={id} size={30} />
            <div>
              <div className="eyebrow">{categoryLabel(t.category)}{t.language ? ` · ${t.language}` : ''}</div>
              <h2 id="tech-title">{t.name}</h2>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <p className="lead">{t.purpose}</p>
        <div className="proscons">
          <div>
            <h4 className="ok"><Check size={15} /> Advantages</h4>
            <ul>{t.pros.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
          <div>
            <h4 className="err"><X size={15} /> Disadvantages</h4>
            <ul>{t.cons.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        </div>
        {t.bestFor && <p><strong>Best for:</strong> {t.bestFor}</p>}
        {t.examples && <p><strong>Examples:</strong> {t.examples}</p>}
        <div className="row gap">
          <button className="btn" onClick={() => toggleCompare(id)}>{inCompare ? <><Check size={16} /> In comparison</> : <><Plus size={16} /> Add to comparison</>}</button>
          {compare.length > 0 && <button className="btn btn-ghost" onClick={() => { onClose(); go('compare'); }}><GitCompareArrows size={16} /> Open comparison ({compare.length})</button>}
        </div>
      </div>
    </div>
  );
}
