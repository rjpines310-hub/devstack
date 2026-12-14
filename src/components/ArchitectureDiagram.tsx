import type { Blueprint } from '../engine/types';
import { tech } from '../data/technologies';
import { moduleNames } from '../engine/plan';
import { TechIcon } from './Icons';

interface Node { title: string; sub: string; kind: string; ids?: string[] }

export function ArchitectureDiagram({ b }: { b: Blueprint }) {
  const find = (layer: string) => b.picks.find((p) => p.layer === layer);
  const ids = (layer: string) => find(layer)?.techIds ?? [];
  const label = (layer: string) => find(layer)?.techIds.map((id) => tech(id).name).join(' + ');

  const clients: Node[] = [];
  if (find('Web UI framework')) clients.push({ title: 'Web browser', sub: label('Web UI framework')! + (label('Styling & components') ? ` · ${label('Styling & components')}` : ''), kind: 'client', ids: [...ids('Web UI framework'), ...ids('Styling & components')] });
  if (find('Mobile app')) clients.push({ title: 'Mobile app', sub: label('Mobile app')!, kind: 'client', ids: ids('Mobile app') });
  if (find('Desktop shell')) clients.push({ title: 'Desktop app', sub: label('Desktop shell')! + (find('Local database') ? ' · local SQLite' : ''), kind: 'client', ids: ids('Desktop shell') });

  const edge = find('DNS, CDN & TLS');
  const proxy = b.picks.find((p) => p.group === 'Hosting & Deployment' && p.techIds.some((id) => ['nginx', 'iis', 'apache', 'vercel'].includes(id)));

  const backend = label('Backend framework') ?? '';
  const extras: Node[] = [];
  if (find('Realtime')) extras.push({ title: 'Realtime', sub: label('Realtime')!, kind: 'svc', ids: ids('Realtime') });
  if (find('Background jobs')) extras.push({ title: 'Job workers', sub: label('Background jobs')!, kind: 'svc', ids: ids('Background jobs') });
  if (find('AI microservice')) extras.push({ title: 'AI service', sub: 'FastAPI + InsightFace + ONNX', kind: 'ai', ids: ['python', 'fastapi', 'onnx'] });

  const data: Node[] = [{ title: 'Primary database', sub: `${label('Primary database')} via ${label('ORM / data access')}`, kind: 'data', ids: [...ids('Primary database'), ...ids('ORM / data access')] }];
  if (find('Cache, sessions & queues')) data.push({ title: 'Cache & queue', sub: 'Redis', kind: 'data', ids: ['redis'] });
  if (find('File storage')) data.push({ title: 'Object storage', sub: label('File storage')!, kind: 'data', ids: ids('File storage') });
  if (find('Search engine')) data.push({ title: 'Search', sub: label('Search engine')!, kind: 'data', ids: ids('Search engine') });

  const external = b.picks.filter((p) => p.group === 'APIs & Integrations' && !['API style', 'Realtime', 'Face recognition', 'AI orchestration'].includes(p.layer));
  const host = b.picks.find((p) => ['Server', 'Platform', 'Cloud', 'Hosting'].includes(p.layer));

  const api = label('API style');
  return (
    <div className="arch">
      <div className="arch-main">
        <Tier name="Clients" nodes={clients} note={b.input.roles.join(' · ')} />
        <Arrow label={`HTTPS · ${api}`} />
        {(edge || proxy) && (
          <>
            <Tier name="Edge" nodes={[
              ...(edge ? [{ title: 'DNS / CDN / TLS', sub: label('DNS, CDN & TLS')!, kind: 'edge', ids: ids('DNS, CDN & TLS') }] : []),
              ...(proxy ? [{ title: 'Reverse proxy / host', sub: proxy.techIds.filter((id) => ['nginx', 'iis', 'apache', 'vercel'].includes(id)).map((id) => tech(id).name).join(', '), kind: 'edge', ids: proxy.techIds.filter((id) => ['nginx', 'iis', 'apache', 'vercel'].includes(id)) }] : []),
            ]} />
            <Arrow />
          </>
        )}
        <div className="tier">
          <div className="tier-name">Application</div>
          <div className="tier-body">
            <div className="node app wide">
              <div className="node-icons">{ids('Backend framework').map((id) => <TechIcon key={id} id={id} size={16} />)}</div>
              <strong>Backend API — {backend}</strong>
              <span>{label('Authentication')} · {label('Authorization') ?? 'auth'} · {label('Input validation')}</span>
              <div className="modules">{moduleNames(b.input).map((m) => <span key={m}>{m}</span>)}</div>
            </div>
            {extras.map((n) => <NodeBox key={n.title} n={n} />)}
          </div>
        </div>
        <Arrow label="ORM / queries" />
        <Tier name="Data" nodes={data} />
      </div>

      {external.length > 0 && (
        <div className="arch-side">
          <div className="tier-name">External services</div>
          {external.map((p) => <NodeBox key={p.layer} n={{ title: p.layer, sub: p.techIds.map((id) => tech(id).name).join(', '), kind: 'ext', ids: p.techIds }} />)}
        </div>
      )}

      <div className="arch-deploy">
        <span className="tier-name">Delivery</span>
        <span className="pill">Git → GitHub</span><span className="arrow-r">→</span>
        <span className="pill">{label('CI/CD') ?? 'Manual deploy'}</span><span className="arrow-r">→</span>
        <span className="pill">{host ? host.techIds.map((id) => tech(id).name).join(' + ') : 'Host'}</span><span className="arrow-r">→</span>
        <span className="pill">{label('Monitoring')}</span>
      </div>
    </div>
  );
}

function Tier({ name, nodes, note }: { name: string; nodes: Node[]; note?: string }) {
  return (
    <div className="tier">
      <div className="tier-name">{name}{note && <span className="muted small"> · {note}</span>}</div>
      <div className="tier-body">{nodes.map((n) => <NodeBox key={n.title} n={n} />)}</div>
    </div>
  );
}

function NodeBox({ n }: { n: Node }) {
  return (
    <div className={`node ${n.kind}`}>
      {n.ids && n.ids.length > 0 && <div className="node-icons">{n.ids.slice(0, 4).map((id) => <TechIcon key={id} id={id} size={16} />)}</div>}
      <strong>{n.title}</strong>
      <span>{n.sub}</span>
    </div>
  );
}

function Arrow({ label }: { label?: string }) {
  return <div className="arrow-d" aria-hidden>{label && <span>{label}</span>}</div>;
}
