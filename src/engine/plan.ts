import type { Phase, PlannerInput } from './types';
import type { Ctx } from './recommend';

export function buildSecurity(c: Ctx): { area: string; items: string[] }[] {
  const { i, has } = c;
  const out: { area: string; items: string[] }[] = [];

  out.push({ area: 'Authentication', items: [
    'Hash passwords with Argon2id (or bcrypt, cost ≥ 12); never log or email passwords',
    'Rate-limit and lock out repeated failed logins; return the same error for unknown email and wrong password',
    c.mobile ? 'Short-lived JWT access tokens (≈15 min) with rotating, revocable refresh tokens in secure device storage'
      : 'HTTP-only, Secure, SameSite=Lax session cookies; regenerate the session ID on login',
    'Never put secrets or personal data inside a JWT payload — it is signed, not encrypted',
    'Email verification and single-use, expiring password-reset tokens',
    ...(c.big || has('payments') ? ['Require MFA (TOTP or passkeys) for administrator and finance roles'] : []),
  ] });

  out.push({ area: 'Authorization', items: [
    'Check permissions on the server for every endpoint — hiding buttons in the UI is not security',
    `Define a permission matrix for roles: ${i.roles.join(', ')}`,
    'Check record ownership to prevent IDOR (users reading other users\' records by changing an ID)',
    ...(has('multitenant') ? ['Scope every query by tenant_id centrally (ORM middleware or PostgreSQL row-level security)'] : []),
    'Principle of least privilege for database users, API keys and server accounts',
  ] });

  out.push({ area: 'Input & output', items: [
    'Validate every request body, query string and header against a schema on the server',
    'Use the ORM or parameterized queries only — never concatenate SQL strings',
    'Escape output and set a Content-Security-Policy to limit XSS',
    ...(c.serverRendered || !c.mobile ? ['CSRF tokens (or SameSite cookies + origin checks) on state-changing requests'] : []),
    'Strict CORS allow-list — never "*" with credentials',
    ...(has('uploads') ? ['Validate upload type by content, cap file size, rename files, and serve private files via short-lived signed URLs'] : []),
  ] });

  if (has('payments')) out.push({ area: 'Payments', items: [
    'Never store card numbers — let the payment gateway\'s hosted checkout or SDK handle card data (keeps you out of most PCI scope)',
    'Confirm payment only from verified webhook signatures, never from the browser redirect',
    'Make webhook handling idempotent (store provider event IDs) and recompute totals server-side',
    'Log every refund, price change and manual status change in the audit trail',
  ] });

  if (has('face')) out.push({ area: 'Biometrics', items: [
    'Collect explicit, informed consent before enrolling a face; offer a non-biometric alternative',
    'Store embeddings encrypted; do not keep raw face images unless required',
    'Add liveness / anti-spoofing checks to stop photo and video attacks',
    'Keep the AI service on a private network; authenticate calls from the main app',
    i.region === 'ph' ? 'Comply with the Data Privacy Act of 2012: privacy notice, DPO, NPC registration where required' : 'Comply with local biometric privacy laws (GDPR, BIPA, etc.)',
  ] });

  if (has('ai') || i.projectType === 'ai') out.push({ area: 'AI features', items: [
    'Call model APIs from the backend only; keep API keys in server environment variables',
    'Treat model output as untrusted — escape it before rendering and never execute it',
    'Defend against prompt injection from uploaded documents; limit what tools the model can call',
    'Cap tokens and requests per user to control cost and abuse',
  ] });

  out.push({ area: 'Transport & infrastructure', items: [
    'HTTPS everywhere with HSTS; redirect HTTP to HTTPS',
    'Keep secrets in environment variables or a secrets manager — never commit .env files',
    'Security headers: CSP, X-Content-Type-Options, Referrer-Policy, frame-ancestors',
    'API rate limiting (e.g. per IP and per user) — return 429 when exceeded',
    ...(i.hosting === 'vps' || i.hosting === 'onprem' ? ['SSH keys only, disable root login and password auth, firewall (ufw) only 22/80/443, automatic security updates'] : []),
    'Keep dependencies updated; enable Dependabot or equivalent alerts',
  ] });

  out.push({ area: 'Data & monitoring', items: [
    'Automated daily database backups, stored off-server, with a tested restore',
    'Encrypt sensitive columns at rest (IDs, addresses, biometrics) where appropriate',
    ...(has('audit') || has('rbac') || c.big ? ['Audit log for logins, permission changes and critical record changes (who, what, when, from where)'] : []),
    'Centralized error monitoring and alerting; never show stack traces to users',
    'Run an OWASP ZAP scan and a manual access-control test of every role before launch',
  ] });

  return out;
}

export function buildRoadmap(c: Ctx): Phase[] {
  const { i } = c;
  const mult = (i.scale === 'small' ? 1 : i.scale === 'medium' ? 1.8 : 3) * (i.team === 'solo' ? 1 : i.team === 'small' ? 0.75 : 0.6);
  const featureLoad = 1 + i.features.length * 0.06;
  const w = (base: number) => Math.max(1, Math.round(base * mult * featureLoad));
  const modules = moduleNames(i);

  const integrations = i.features.filter((f) => ['payments', 'maps', 'ai', 'face', 'notifications', 'email', 'sms', 'social-login'].includes(f));
  const phases: Phase[] = [
    { name: 'Requirements & analysis', weeks: w(1), tasks: ['Stakeholder interviews and problem statement', `User roles: ${i.roles.join(', ')}`, 'Business workflows and rules', 'Functional + non-functional requirements (SRS)', 'Scope, budget and MVP cut'] },
    { name: 'UI/UX design', weeks: w(1), tasks: ['User journeys per role', 'Wireframes in Figma', 'Design system: colors, type, components', 'Responsive layouts', 'Clickable prototype review'] },
    { name: 'Architecture & setup', weeks: w(0.5), tasks: ['Repository, branching strategy, CI pipeline', 'Project scaffolding and linting', 'Docker Compose for local dev', 'Environments: dev, staging, production'] },
    { name: 'Database design', weeks: w(0.5), tasks: ['ERD review (see Database tab)', 'Migrations and seed data', 'Indexes and constraints', 'Backup strategy'] },
    { name: 'Core: identity & access', weeks: w(1), tasks: ['Auth flows: register, login, reset, verify', 'Roles and permission guards', 'User management screens', 'Audit logging'] },
    ...modules.slice(1).map((m) => ({ name: `Module: ${m}`, weeks: w(1), tasks: [`${m} data model and API`, `${m} screens`, 'Validation and permissions', 'Unit + integration tests'] })),
    ...(integrations.length ? [{ name: 'Integrations', weeks: w(0.4 * integrations.length + 0.5), tasks: integrations.map((f) => `Integrate ${f.replace('-', ' ')} (sandbox → production keys)`).concat('Error handling, retries and timeouts') }] : []),
    { name: 'Testing & QA', weeks: w(1), tasks: ['End-to-end tests for critical journeys', 'Test every role\'s permissions', 'Mobile and desktop layout testing', 'Load test (k6) and security scan (OWASP ZAP)', 'User acceptance testing with the client'] },
    { name: 'Deployment', weeks: w(0.5), tasks: ['Provision production server/services', 'Domain, DNS and HTTPS', 'Environment variables and secrets', 'Monitoring, uptime checks, backups', ...(c.mobile ? ['App Store / Play Store submission'] : [])] },
    { name: 'Handover & maintenance', weeks: 1, tasks: ['User manual and admin guide', 'Training session', 'Maintenance and support agreement', 'Post-launch bug-fix window'] },
  ];
  return phases;
}

export function moduleNames(i: PlannerInput): string[] {
  const base: Record<string, string[]> = {
    website: ['Content', 'Media', 'Inquiries'],
    ecommerce: ['Catalog', 'Cart & Checkout', 'Orders', 'Payments', 'Customers'],
    management: ['Records', 'Requests & Approvals', 'Documents', 'Reports'],
    pos: ['Sales', 'Products', 'Shifts & Registers', 'Branches', 'Reports'],
    inventory: ['Products', 'Stock', 'Warehouses', 'Purchasing', 'Suppliers'],
    attendance: ['Employees', 'Schedules', 'Attendance Logs', 'Leave', 'Reports'],
    ai: ['Conversations', 'Knowledge Base', 'Usage & Billing'],
    custom: ['Core', 'Records', 'Reports'],
  };
  return ['Identity & Access', ...base[i.projectType]];
}

