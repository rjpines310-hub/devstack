import { DISTINCTIONS, HTTP_METHODS, LOGIN_FLOW, MASTER_ORDER, SDLC, STACK_EXAMPLES, STATUS_CODES, TESTING_TYPES } from '../data/guide';

const SECTIONS = [
  ['connect', 'How it connects'],
  ['distinctions', "Don't confuse these"],
  ['stacks', 'Stacks by project'],
  ['sdlc', 'Idea to deployment'],
  ['http', 'HTTP & status codes'],
  ['sqlnosql', 'SQL vs NoSQL'],
  ['testing', 'Testing types'],
  ['master', 'What to master first'],
] as const;

export function Guide() {
  return (
    <div>
      <section className="hero">
        <h1>Developer's guide</h1>
        <p>The concepts that tie the whole ecosystem together. Individual technologies live in the Tech Library.</p>
      </section>
      <nav className="pills toc">
        {SECTIONS.map(([id, label]) => <a key={id} href={`#/guide`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); }}>{label}</a>)}
      </nav>

      <section id="connect" className="guide-sec">
        <h2>How everything connects</h2>
        <p>Every technology has one responsibility. Here's what happens when a user logs in:</p>
        <ol className="flow">{LOGIN_FLOW.map((s) => <li key={s}>{s}</li>)}</ol>
        <div className="layers">
          {[
            ['Frontend', 'What the user sees', 'React / Next.js · TypeScript · Tailwind'],
            ['Backend', 'Business logic, auth, permissions', 'Node.js / Express · TypeScript'],
            ['Database', 'Stores the information', 'PostgreSQL via Prisma'],
            ['External services', 'Payments, files, shipping, messaging', 'PayMongo · Cloudinary · Email / SMS / Push'],
            ['Deployment', 'Gets it to users', 'GitHub → CI/CD → VPS / cloud'],
          ].map(([a, b, c]) => <div key={a} className="layer"><strong>{a}</strong><span className="muted">{b}</span><span>{c}</span></div>)}
        </div>
      </section>

      <section id="distinctions" className="guide-sec">
        <h2>The distinctions that matter</h2>
        <div className="def-grid">{DISTINCTIONS.map(([a, b]) => <div key={a} className="def"><strong>{a}</strong><p>{b}</p></div>)}</div>
      </section>

      <section id="stacks" className="guide-sec">
        <h2>Practical stacks by project</h2>
        <div className="table-wrap"><table className="data">
          <thead><tr><th>Project</th><th>Recommended stack</th></tr></thead>
          <tbody>{STACK_EXAMPLES.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
        </table></div>
        <p className="muted">Use the Planner for a recommendation tailored to your features, team, hosting and budget.</p>
      </section>

      <section id="sdlc" className="guide-sec">
        <h2>From idea to deployment</h2>
        <ol className="sdlc">{SDLC.map(([a, b]) => <li key={a}><strong>{a}</strong><span>{b}</span></li>)}</ol>
        <div className="callout">Start with a modular monolith using MVC or a layered architecture. Don't choose microservices just because they sound advanced.</div>
      </section>

      <section id="http" className="guide-sec">
        <h2>HTTP methods & status codes</h2>
        <div className="two-col">
          <div className="table-wrap"><table className="data">
            <thead><tr><th>Method</th><th>Purpose</th><th>Example</th></tr></thead>
            <tbody>{HTTP_METHODS.map(([m, p, e]) => <tr key={m}><td><span className={`method m-${m}`}>{m}</span></td><td>{p}</td><td><code>{e}</code></td></tr>)}</tbody>
          </table></div>
          <div className="table-wrap"><table className="data">
            <thead><tr><th>Code</th><th>Meaning</th></tr></thead>
            <tbody>{STATUS_CODES.map(([c, m]) => <tr key={c}><td><code className={`sc sc${c[0]}`}>{c}</code></td><td>{m}</td></tr>)}</tbody>
          </table></div>
        </div>
      </section>

      <section id="sqlnosql" className="guide-sec">
        <h2>SQL vs NoSQL</h2>
        <div className="table-wrap"><table className="data">
          <thead><tr><th></th><th>SQL</th><th>NoSQL</th></tr></thead>
          <tbody>
            {[
              ['Structure', 'Tables and rows', 'Documents, keys, graphs, etc.'],
              ['Schema', 'Generally structured', 'Often more flexible'],
              ['Relationships', 'Excellent relational joins', 'Varies by database'],
              ['Transactions', 'Strong support', 'Varies by database'],
              ['Best for', 'Business records and financial data', 'Flexible or specialized workloads'],
              ['Example', 'PostgreSQL', 'MongoDB'],
            ].map(([a, b, c]) => <tr key={a}><th>{a}</th><td>{b}</td><td>{c}</td></tr>)}
          </tbody>
        </table></div>
        <div className="callout">NoSQL is not automatically faster or more scalable than SQL. The right choice depends on your data, queries, consistency needs and workload. Store files in object storage, and only their URL or key in the database.</div>
      </section>

      <section id="testing" className="guide-sec">
        <h2>Testing types</h2>
        <div className="table-wrap"><table className="data">
          <thead><tr><th>Type</th><th>Purpose</th><th>Example</th></tr></thead>
          <tbody>{TESTING_TYPES.map(([a, b, c]) => <tr key={a}><td><strong>{a}</strong></td><td>{b}</td><td className="muted">{c}</td></tr>)}</tbody>
        </table></div>
      </section>

      <section id="master" className="guide-sec">
        <h2>What to master first</h2>
        <ol className="master">{MASTER_ORDER.map(([a, b]) => <li key={a}><strong>{a}</strong><span className="muted">{b}</span></li>)}</ol>
        <div className="callout">Become a full-stack developer who understands backend architecture, database engineering, API integration, security and deployment — not just someone who makes attractive websites. AI tools accelerate the work; they don't replace that understanding.</div>
      </section>
    </div>
  );
}
