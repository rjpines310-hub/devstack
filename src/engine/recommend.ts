import type { Blueprint, Feature, Pick, PlannerInput, Warning, Group } from './types';
import { PROJECT_TYPES } from './types';
import { buildTables, buildEndpoints } from './schema';
import { estimateCosts } from './costs';
import { buildSecurity, buildRoadmap, moduleNames } from './plan';
import { tech } from '../data/technologies';

/** Facts derived once from the input, shared by every rule. */
export interface Ctx {
  i: PlannerInput;
  has: (f: Feature) => boolean;
  web: boolean;
  mobile: boolean;
  desktop: boolean;
  seo: boolean;
  big: boolean;
  large: boolean;
  busy: boolean;
  dbId: 'postgresql' | 'mysql' | 'sqlserver' | 'sqlite';
  backendId: string;
  usesRedis: boolean;
  aiService: boolean;
  serverRendered: boolean;
}

export function buildCtx(i: PlannerInput): Ctx {
  const f = new Set(i.features);
  const has = (x: Feature) => f.has(x);
  const web = i.platform === 'web' || i.platform === 'multi';
  const mobile = i.platform === 'mobile' || i.platform === 'multi';
  const desktop = i.platform === 'desktop';
  const seo = web && (i.projectType === 'website' || i.projectType === 'ecommerce');
  const big = i.scale !== 'small';
  const large = i.scale === 'large';
  const busy = i.traffic === 'high' || i.traffic === 'very-high';

  // Database
  let dbId: Ctx['dbId'] = 'postgresql';
  if (i.ecosystem === 'php' || i.hosting === 'shared') dbId = 'mysql';
  if (i.ecosystem === 'csharp' && (large || i.hosting === 'onprem')) dbId = 'sqlserver';
  if (desktop && i.scale === 'small' && has('offline') && i.hosting === 'onprem') dbId = 'sqlite';

  const backendId = pickBackend(i, has, seo);
  const usesRedis = (big || busy || has('realtime') || has('reports')) && i.hosting !== 'shared';
  const aiService = has('face') && i.ecosystem !== 'python';
  const serverRendered = ['blade', 'razor', 'django-templates', 'nextjs'].includes(pickWebFrontend(i, has, seo, backendId)[0]);

  return { i, has, web, mobile, desktop, seo, big, large, busy, dbId, backendId, usesRedis, aiService, serverRendered };
}

function pickBackend(i: PlannerInput, has: (f: Feature) => boolean, seo: boolean): string {
  switch (i.ecosystem) {
    case 'ts': {
      if (i.scale === 'small' && seo && i.platform === 'web' && !has('realtime') && i.features.length <= 3) return 'nextjs';
      if (i.scale === 'large' || i.team === 'large') return 'nestjs';
      if (i.scale === 'medium' && (has('rbac') && i.features.length >= 4)) return 'nestjs';
      return 'express';
    }
    case 'php': return i.scale === 'large' && i.team === 'large' ? 'symfony' : 'laravel';
    case 'python': return i.projectType === 'ai' || has('face') ? 'fastapi' : 'django';
    case 'csharp': return 'aspnet';
    case 'java': return 'spring';
    case 'go': return 'gin';
  }
}

function pickWebFrontend(i: PlannerInput, has: (f: Feature) => boolean, seo: boolean, backendId: string): string[] {
  const dashboardish = !seo;
  switch (i.ecosystem) {
    case 'ts':
      if (seo) return i.projectType === 'website' && i.scale === 'small' && !has('rbac') ? ['astro', 'tailwind'] : ['nextjs', 'tailwind'];
      return i.scale === 'large' && i.team === 'large' ? ['angular', 'tailwind'] : ['react', 'tailwind', 'shadcn'];
    case 'php':
      if (backendId === 'symfony') return ['vue', 'tailwind'];
      return seo || i.scale === 'small' ? ['blade', 'tailwind'] : ['vue', 'tailwind'];
    case 'python':
      if (backendId === 'django' && (seo || i.scale === 'small')) return ['django-templates', 'tailwind'];
      return ['react', 'tailwind', 'shadcn'];
    case 'csharp':
      if (dashboardish && i.scale !== 'large' && i.platform === 'web') return ['razor', 'bootstrap'];
      return i.scale === 'large' ? ['angular', 'mui'] : ['react', 'tailwind', 'shadcn'];
    case 'java':
      return i.scale === 'large' ? ['angular', 'tailwind'] : seo ? ['nextjs', 'tailwind'] : ['react', 'tailwind', 'shadcn'];
    case 'go':
      return seo ? ['nextjs', 'tailwind'] : ['react', 'tailwind', 'shadcn'];
  }
}

const ORM: Record<string, string> = {
  nextjs: 'prisma', express: 'prisma', nestjs: 'prisma', laravel: 'eloquent', symfony: 'doctrine',
  django: 'django-orm', fastapi: 'sqlalchemy', aspnet: 'efcore', spring: 'hibernate', gin: 'gorm',
};
const VALIDATION: Record<string, string> = {
  ts: 'zod', php: 'form-requests', python: 'pydantic', csharp: 'fluentvalidation', java: 'bean-validation', go: 'zod',
};
const FRAMEWORK_AUTH: Record<string, string> = {
  nextjs: 'authjs', express: 'authjs', nestjs: 'authjs', laravel: 'sanctum', symfony: 'sanctum',
  django: 'django-auth', fastapi: 'oauth2', aspnet: 'aspnet-identity', spring: 'spring-security', gin: 'jwt',
};
const UNIT_TEST: Record<string, string> = {
  ts: 'vitest', php: 'phpunit', python: 'pytest', csharp: 'xunit', java: 'junit', go: 'gotest',
};
const JOBS: Record<string, string> = {
  ts: 'bullmq', php: 'laravel-queues', python: 'celery', csharp: 'hangfire', java: 'rabbitmq', go: 'rabbitmq',
};
const LANG: Record<string, string> = {
  ts: 'typescript', php: 'php', python: 'python', csharp: 'csharp', java: 'java', go: 'go',
};

export function recommendPicks(c: Ctx): Pick[] {
  const { i, has } = c;
  const picks: Pick[] = [];
  const add = (group: Group, layer: string, techIds: string[], reason: string, alternatives?: string[]) =>
    picks.push({ group, layer, techIds, reason, alternatives });

  // ── Languages ──
  const langs = new Set<string>([LANG[i.ecosystem]]);
  if (c.web && i.ecosystem !== 'ts' && !c.serverRendered) langs.add('typescript');
  if (c.serverRendered && i.ecosystem !== 'ts') langs.add('javascript');
  if (c.mobile && !['ts', 'csharp'].includes(i.ecosystem)) langs.add('dart');
  if (c.aiService) langs.add('python');
  langs.add('sql');
  add('Languages', 'Languages', [...langs],
    i.ecosystem === 'ts'
      ? 'One typed language across frontend, backend and mobile minimizes context switching and lets you share validation schemas and types.'
      : `Your preferred ${i.ecosystem === 'csharp' ? 'C#/.NET' : i.ecosystem.toUpperCase()} ecosystem drives the backend; SQL is required for the relational database${c.aiService ? ', and Python powers the face-recognition service' : ''}.`);

  // ── Frontend ──
  if (c.web) {
    const fe = pickWebFrontend(i, has, c.seo, c.backendId);
    const [main, ...styling] = fe;
    const why: Record<string, string> = {
      nextjs: 'Server rendering gives you SEO for public product/marketing pages, plus routing and image optimization out of the box.',
      astro: 'A small content site benefits most from shipping almost no JavaScript — the fastest possible pages.',
      react: 'Logged-in dashboards don\'t need SEO; React (built with Vite) gives fast, component-based admin screens with the largest ecosystem.',
      angular: 'Large teams benefit from Angular\'s enforced structure: modules, DI, forms and routing all built in.',
      blade: 'Server-rendered Blade with Livewire keeps everything in one Laravel codebase — no separate SPA or API to maintain.',
      vue: 'Vue via Inertia.js pairs naturally with Laravel: SPA-like UX without building a separate REST API for your own frontend.',
      razor: 'ASP.NET Core MVC with Razor views keeps an internal business system in one strongly typed C# codebase.',
      'django-templates': 'Django templates with HTMX give interactive pages with very little JavaScript and full Django admin.',
    };
    add('Frontend', 'Web UI framework', [main], why[main] ?? 'Best fit for this project type.',
      main === 'react' ? ['vue', 'svelte'] : main === 'nextjs' ? ['astro', 'react'] : main === 'blade' ? ['vue'] : main === 'razor' ? ['react'] : undefined);
    add('Frontend', 'Styling & components', styling,
      styling.includes('shadcn') ? 'Tailwind for fast consistent styling plus shadcn/ui for accessible, customizable dashboard components you own.'
        : styling.includes('bootstrap') ? 'Bootstrap ships with ASP.NET templates and gives conventional business UIs quickly.'
        : styling.includes('mui') ? 'Material UI provides a large set of enterprise-ready components.'
        : 'Tailwind CSS gives a custom, responsive design without fighting a component theme.',
      styling.includes('tailwind') ? ['bootstrap', 'daisyui'] : ['tailwind']);
    if (has('offline')) add('Frontend', 'Offline support', ['pwa'], 'A Progressive Web App caches the shell and queues writes in IndexedDB so staff can keep working when the connection drops.');
  }

  // ── Mobile & desktop ──
  if (c.mobile) {
    const m = i.ecosystem === 'ts' ? 'react-native' : i.ecosystem === 'csharp' ? 'maui' : 'flutter';
    add('Mobile & Desktop', 'Mobile app', [m],
      m === 'react-native' ? 'React Native with Expo reuses your React and TypeScript skills — and types and API clients — for one Android + iOS codebase.'
        : m === 'maui' ? '.NET MAUI lets you share C# models and logic with the backend.'
        : 'Flutter gives one high-performance codebase for Android and iOS with a consistent UI.',
      m === 'react-native' ? ['flutter'] : ['react-native', 'flutter'].filter((x) => x !== m));
    if (has('offline')) add('Mobile & Desktop', 'On-device storage', ['sqlite'], 'SQLite on the device stores records offline and syncs to the server when back online.');
  }
  if (c.desktop) {
    const d = i.ecosystem === 'csharp' ? 'wpf' : i.budget === 'minimal' ? 'tauri' : 'electron';
    add('Mobile & Desktop', 'Desktop shell', [d, ...(d !== 'wpf' ? ['react'] : [])],
      d === 'wpf' ? 'WPF with MVVM gives a rich native Windows UI in C# — ideal for POS terminals and back-office machines.'
        : d === 'tauri' ? 'Tauri wraps a React UI in a small, low-memory installer — good for older POS/office hardware.'
        : 'Electron packages a React UI as a Windows/macOS/Linux app, and the same UI can later ship as a web app.',
      d === 'wpf' ? ['avalonia', 'electron'] : d === 'tauri' ? ['electron'] : ['tauri']);
    if (has('offline') || i.projectType === 'pos') add('Mobile & Desktop', 'Local database', ['sqlite'], 'A local SQLite database keeps sales and records working during outages; a background job syncs to the central database.');
  }

  // ── Backend ──
  const be = c.backendId;
  const beWhy: Record<string, string> = {
    nextjs: 'A small website doesn\'t need a separate server — Next.js Route Handlers and Server Actions handle forms and data.',
    express: 'Express is lightweight and flexible; with TypeScript and a service/repository structure it scales to medium systems.',
    nestjs: 'NestJS gives modules, dependency injection, guards (for RBAC) and a consistent structure that multiple developers can follow.',
    laravel: 'Laravel includes authentication, Eloquent ORM, migrations, queues, mail, file storage and scheduling — ideal for business systems.',
    symfony: 'Symfony\'s modular components and long-term support suit large PHP teams.',
    django: 'Django includes auth, ORM, migrations and an admin panel you get for free — great for records-heavy systems.',
    fastapi: 'FastAPI gives typed, async APIs with automatic OpenAPI docs — the natural home for AI and ML inference.',
    aspnet: 'ASP.NET Core is fast, strongly typed and ships with DI, Identity, authorization policies and security tooling.',
    spring: 'Spring Boot is the mature enterprise standard on the JVM, with Spring Security and Spring Data.',
    gin: 'Gin produces fast, single-binary Go APIs that are easy to deploy and cheap to run.',
  };
  add('Backend', 'Backend framework', [...(['nextjs', 'express', 'nestjs'].includes(be) ? ['nodejs'] : []), be], beWhy[be],
    be === 'express' ? ['nestjs', 'fastify'] : be === 'nestjs' ? ['express'] : be === 'django' ? ['fastapi'] : be === 'laravel' ? ['symfony'] : be === 'fastapi' ? ['django'] : undefined);
  if (c.aiService) add('Backend', 'AI microservice', ['python', 'fastapi'], 'Face recognition libraries live in Python. A separate FastAPI service handles embeddings and matching; the main app calls it over an internal REST API.');
  if (has('reports') || has('notifications') || has('email') || c.large) {
    add('Backend', 'Background jobs', [JOBS[i.ecosystem]], 'Reports, exports, emails and notifications run in a queue so requests stay fast and failures retry automatically.');
  }

  // ── Data ──
  const dbWhy: Record<string, string> = {
    postgresql: 'Orders, users, permissions and transactions are relational data. PostgreSQL gives strong transactions, constraints, JSONB and full-text search.',
    mysql: i.hosting === 'shared' ? 'Shared hosting supports MySQL everywhere, and it pairs naturally with PHP.' : 'MySQL is the natural pair for Laravel and is supported by every host.',
    sqlserver: 'SQL Server fits enterprise .NET environments with existing Microsoft licensing and reporting tools.',
    sqlite: 'A single-machine offline app needs no database server — SQLite is a single file with zero administration.',
  };
  add('Data', 'Primary database', [c.dbId], dbWhy[c.dbId], c.dbId === 'postgresql' ? ['mysql'] : ['postgresql']);
  add('Data', 'ORM / data access', [ORM[be]], 'Typed models, relationships and versioned migrations — while you still write raw SQL for heavy reports.',
    ORM[be] === 'prisma' ? ['drizzle', 'typeorm'] : undefined);
  if (c.usesRedis) add('Data', 'Cache, sessions & queues', ['redis'],
    `Redis ${[c.big && 'caches hot queries', has('realtime') && 'fans out realtime events across server instances', (has('reports') || c.large) && 'backs the job queue', 'stores sessions/rate-limit counters'].filter(Boolean).join(', ')}.`);
  if (i.projectType === 'ai' || has('ai')) {
    if (c.dbId === 'postgresql') add('Data', 'Vector search', ['pgvector'], 'Store embeddings next to your relational data for retrieval-augmented generation (RAG) — no separate vector database to run.');
  }
  if (has('search')) {
    if (c.large || i.traffic === 'very-high') add('Data', 'Search engine', ['opensearch'], 'Large catalogs or document sets need relevance ranking, facets and typo tolerance beyond SQL.', ['elasticsearch']);
    else add('Data', 'Search', [c.dbId], `Start with the database\'s built-in full-text search (${c.dbId === 'postgresql' ? 'tsvector + GIN index' : 'FULLTEXT indexes'}) — add a search engine only when it\'s not enough.`);
  }
  if (has('uploads') || i.projectType === 'ecommerce') {
    const imageHeavy = i.projectType === 'ecommerce' || i.projectType === 'website';
    const s = imageHeavy && i.budget !== 'minimal' ? 'cloudinary' : i.hosting === 'cloud' && i.ecosystem === 'csharp' ? 'azure-blob' : i.budget === 'minimal' ? 'r2' : 's3';
    add('Data', 'File storage', [s],
      s === 'cloudinary' ? 'Product and page images get automatic resizing, WebP/AVIF conversion and CDN delivery. Store only the URL/public ID in the database.'
        : 'Files go to object storage via signed upload URLs; the database stores only the object key, never the file itself.',
      s === 'cloudinary' ? ['r2', 's3'] : ['cloudinary']);
  }

  // ── APIs & integrations ──
  const apis = ['rest'];
  if (has('realtime')) apis.push('websocket');
  if (has('payments')) apis.push('webhooks');
  add('APIs & Integrations', 'API style', apis,
    `REST + JSON is the simplest, most cacheable default${has('realtime') ? '; WebSockets push live updates' : ''}${has('payments') ? '; webhooks receive payment confirmations' : ''}.`,
    i.platform === 'multi' && c.large ? ['graphql'] : undefined);
  if (has('realtime')) {
    const rt = { ts: 'socketio', php: 'reverb', python: be === 'django' ? 'channels' : 'websocket', csharp: 'signalr', java: 'websocket', go: 'websocket' }[i.ecosystem];
    add('APIs & Integrations', 'Realtime', [rt], 'Live dashboards, order status and stock levels update without page refreshes.');
  }
  if (has('payments')) {
    const p = i.region === 'ph' ? ['paymongo', 'xendit'] : i.region === 'sea' ? ['xendit'] : ['stripe'];
    add('APIs & Integrations', 'Payments', p,
      i.region === 'ph' ? 'PayMongo and Xendit support GCash, Maya, cards and QR Ph for Philippine customers. Confirm payment via signed webhooks, never from the browser redirect.'
        : i.region === 'sea' ? 'Xendit covers e-wallets, cards and bank transfers across Southeast Asia.'
        : 'Stripe is the global default with excellent APIs and hosted checkout.',
      i.region === 'global' ? undefined : ['stripe']);
  }
  if (has('maps')) {
    const m = i.budget === 'minimal' ? ['leaflet', 'osm'] : ['googlemaps'];
    add('APIs & Integrations', 'Maps & location', m,
      m[0] === 'leaflet' ? 'Leaflet with OpenStreetMap data is free; use a tile provider for production traffic.' : 'Google Maps Platform provides geocoding, directions and Places search with the best local data.',
      m[0] === 'leaflet' ? ['googlemaps', 'mapbox'] : ['leaflet', 'mapbox']);
  }
  if (has('ai') || i.projectType === 'ai') {
    add('APIs & Integrations', 'AI models', ['anthropic', 'openai'], 'Call a hosted model API from the backend (never from the browser) so keys stay secret and usage can be metered per user.');
    if (i.projectType === 'ai') add('APIs & Integrations', 'AI orchestration', i.ecosystem === 'python' ? ['llamaindex', 'langchain'] : ['langchain'], 'Document loading, chunking, retrieval and tool calling for RAG features. Keep the orchestration thin — plain SDK calls are often enough.');
  }
  if (has('face')) add('APIs & Integrations', 'Face recognition', ['insightface', 'onnx', 'opencv'], 'InsightFace generates face embeddings, ONNX Runtime runs the model efficiently on CPU, OpenCV handles capture and preprocessing. Store embeddings, not raw photos.');
  if (has('notifications')) add('APIs & Integrations', 'Push notifications', c.mobile ? ['fcm'] : ['onesignal', 'fcm'], 'Firebase Cloud Messaging is free and reaches Android, iOS and web.');
  if (has('email')) add('APIs & Integrations', 'Email', ['sendgrid'], 'Transactional email (verification, receipts, password resets) with deliverability tooling. Set up SPF, DKIM and DMARC on your domain.');
  if (has('sms')) add('APIs & Integrations', 'SMS', ['twilio'], 'OTP codes and alerts. Compare local SMS gateway pricing for high volume.');
  if (has('social-login')) add('APIs & Integrations', 'Social login', ['google-oauth', 'oidc'], 'Google Sign-In via OpenID Connect reduces signup friction and password resets.');

  // ── Security ──
  const authIds = [FRAMEWORK_AUTH[be]];
  authIds.push(c.mobile || i.platform === 'multi' ? 'jwt' : 'sessions');
  if (c.large && i.team === 'large') authIds.push('oidc');
  add('Security', 'Authentication', [...new Set(authIds)],
    c.mobile ? 'Mobile apps can\'t rely on cookies: use short-lived JWT access tokens (≈15 min) plus rotating refresh tokens stored in secure device storage.'
      : 'Browser-only clients are safest with HTTP-only, Secure, SameSite session cookies — easy to revoke and never readable by JavaScript.',
    c.mobile ? ['sessions'] : ['jwt']);
  if (has('rbac') || i.roles.length > 1) add('Security', 'Authorization', c.large || has('multitenant') ? ['rbac', 'abac'] : ['rbac'],
    `Roles (${i.roles.join(', ')}) map to permissions checked on every endpoint server-side${c.large || has('multitenant') ? '; attribute rules (branch, tenant, owner) handle record-level access' : ''}.`);
  add('Security', 'Passwords & MFA', c.big || has('payments') ? ['argon2', 'mfa'] : ['argon2'], 'Hash passwords with Argon2id (or bcrypt); require MFA for administrator accounts.');
  add('Security', 'Input validation', [VALIDATION[i.ecosystem]], 'Validate every request body, query and upload on the server — the frontend validation is only for UX.');

  // ── Hosting & deployment ──
  addHosting(c, add);

  // ── Testing ──
  const tests = [UNIT_TEST[i.ecosystem]];
  if (c.web) tests.push('playwright');
  if (c.big || c.busy) tests.push('k6');
  if (c.big || has('payments')) tests.push('zap');
  add('Testing', 'Testing tools', tests, 'Unit-test business rules (totals, stock, permissions), end-to-end test the critical journeys, and load/security test before launch.');

  // ── Tooling ──
  const ide = i.ecosystem === 'csharp' ? 'visualstudio' : 'vscode';
  const tools = [ide, 'git', 'github', 'postman', 'figma'];
  if (c.mobile && i.ecosystem !== 'ts') tools.push('android-studio');
  const dbTool = ORM[be] === 'prisma' ? 'prisma-studio' : c.dbId === 'postgresql' ? 'pgadmin' : c.dbId === 'sqlserver' ? 'ssms' : c.dbId === 'mysql' ? 'mysql-workbench' : 'dbeaver';
  tools.push(dbTool, 'dbeaver');
  add('Tooling', 'Developer tools', [...new Set(tools)], 'Version control from day one, an API client for testing endpoints, and a database GUI for inspecting data.');
  add('Tooling', 'AI assistants', ['claude-code', 'copilot'], 'Speed up scaffolding, tests and refactors — but review every change; AI does not replace architecture or security judgment.');

  return picks;
}

function addHosting(c: Ctx, add: (g: Group, l: string, ids: string[], r: string, alt?: string[]) => void) {
  const { i } = c;
  switch (i.hosting) {
    case 'shared':
      add('Hosting & Deployment', 'Hosting', ['hostinger', 'apache'], 'Shared hosting is the cheapest option for PHP + MySQL sites. Deploy with Git or SFTP; use the host\'s free SSL.', ['digitalocean']);
      break;
    case 'vps':
      add('Hosting & Deployment', 'Server', ['hostinger', 'ubuntu', 'nginx', 'docker'],
        'A VPS gives full control at low cost. Run the app with Docker Compose (app + database + Redis) behind Nginx as a reverse proxy with TLS.', ['digitalocean']);
      if (i.ecosystem === 'ts') add('Hosting & Deployment', 'Process manager', ['pm2'], 'If you run Node without containers, PM2 restarts crashed processes and clusters across CPU cores.');
      break;
    case 'paas':
      add('Hosting & Deployment', 'Platform', [...(c.web && ['nextjs', 'react', 'astro'].some((x) => c.backendId === x || i.ecosystem === 'ts') ? ['vercel'] : []), 'render', 'supabase'],
        `Git-push deploys with no servers to administer: ${c.web ? 'frontend on Vercel, ' : ''}API on Render/Railway, managed Postgres on Supabase or Render.${c.has('realtime') ? ' Run WebSockets on the always-on API service, not on serverless functions.' : ''}`,
        ['railway', 'netlify']);
      break;
    case 'cloud': {
      const cloud = i.ecosystem === 'csharp' ? 'azure' : 'aws';
      add('Hosting & Deployment', 'Cloud', [cloud, 'docker', ...(c.large ? ['kubernetes'] : [])],
        `${cloud === 'azure' ? 'Azure has first-class .NET support (App Service, Azure SQL).' : 'AWS offers managed databases (RDS), containers (ECS/EKS) and storage (S3).'} ${c.large ? 'Kubernetes only if you have the ops capacity — managed containers are simpler.' : 'Use managed container hosting rather than raw VMs.'}`,
        [cloud === 'azure' ? 'aws' : 'azure', 'gcp']);
      break;
    }
    case 'onprem':
      add('Hosting & Deployment', 'Server', i.ecosystem === 'csharp' ? ['windows-server', 'iis'] : ['ubuntu', 'docker', 'nginx'],
        'Runs on the client\'s own hardware. Plan for backups, UPS power, OS updates and remote access (VPN/SSH) from the start.');
      break;
  }
  if (i.hosting !== 'shared') add('Hosting & Deployment', 'CI/CD', ['github-actions'], 'Every push runs tests and builds; merges to main deploy automatically.');
  add('Hosting & Deployment', 'DNS, CDN & TLS', i.hosting === 'onprem' ? ['lets-encrypt'] : ['cloudflare', 'lets-encrypt'], 'HTTPS everywhere with free certificates; a CDN caches static assets and absorbs attacks.');
  add('Hosting & Deployment', 'Monitoring', ['sentry'], 'Capture errors with stack traces and get alerted before users report problems. Add uptime checks and automated database backups.');
}

export function architecture(c: Ctx): Blueprint['architecture'] {
  const { i } = c;
  const micro = c.large && i.team === 'large' && i.traffic === 'very-high';
  let style = c.large ? 'Modular monolith with Clean Architecture' : c.big ? 'Modular monolith (layered)' : 'Monolith (MVC)';
  if (micro) style = 'Service-oriented: modular core + independently scaled services';
  if (c.aiService) style += ' + dedicated AI service';
  const patterns = ['MVC / controllers', 'Service layer', 'Repository pattern'];
  if (['nestjs', 'aspnet', 'spring', 'laravel', 'symfony'].includes(c.backendId)) patterns.push('Dependency injection');
  if (c.large) patterns.push('Clean Architecture', 'Domain-Driven Design modules');
  if (c.has('realtime') || c.has('notifications')) patterns.push('Event-driven (domain events)');
  if (c.has('reports') && c.large) patterns.push('CQRS read models for reporting');
  if (c.has('multitenant')) patterns.push('Multi-tenancy (tenant_id on every row)');
  if (micro) patterns.push('API gateway');

  const description = micro
    ? 'Keep a modular core and extract only the hot paths (e.g. search, notifications, checkout) into separately deployed services behind an API gateway. Communicate through events where possible.'
    : c.big
      ? `One deployable application split into modules (${moduleNames(i).join(', ')}). Each module owns its controllers, services and repositories and talks to other modules only through their service interfaces — so any module can be extracted later if needed.`
      : 'A single application with controllers, services and data access separated. This is the fastest way to ship and the easiest to deploy and debug. Don\'t start with microservices.';

  const components = ['Clients', 'Frontend', 'Backend API', 'Database'];
  if (c.usesRedis) components.push('Redis');
  if (c.aiService) components.push('AI service');
  return { style, patterns, description, components };
}

export function compatibility(c: Ctx): Warning[] {
  const { i, has } = c;
  const w: Warning[] = [];
  if (i.hosting === 'shared' && i.ecosystem !== 'php')
    w.push({ level: 'error', title: 'Shared hosting won\'t run this backend', detail: `Shared hosting typically supports only PHP + MySQL. A ${i.ecosystem === 'csharp' ? '.NET' : i.ecosystem.toUpperCase()} backend needs a VPS, PaaS or cloud host.` });
  if (i.hosting === 'shared' && has('realtime'))
    w.push({ level: 'error', title: 'No WebSockets on shared hosting', detail: 'Shared hosts kill long-lived connections. Use a VPS, or a managed realtime service (Pusher, Ably).' });
  if (i.hosting === 'shared' && (has('face') || i.projectType === 'ai'))
    w.push({ level: 'error', title: 'AI workloads need a real server', detail: 'Model inference needs memory and CPU/GPU you can\'t get on shared hosting.' });
  if (i.hosting === 'shared' && (c.large || c.busy))
    w.push({ level: 'warn', title: 'Shared hosting won\'t handle this scale', detail: 'Expect resource limits and noisy neighbors. Plan a VPS or cloud.' });
  if (i.hosting === 'paas' && has('realtime'))
    w.push({ level: 'warn', title: 'Serverless functions can\'t hold WebSockets', detail: 'On Vercel/Netlify, run realtime on an always-on service (Render, Railway, a VPS) or use a managed realtime provider.' });
  if (i.hosting === 'paas' && has('face'))
    w.push({ level: 'warn', title: 'Face-recognition models on PaaS', detail: 'Models need ~1–2 GB RAM. Choose an instance size accordingly, or run the AI service on a VPS.' });
  if (c.aiService)
    w.push({ level: 'info', title: 'Two-language architecture', detail: 'Face recognition runs in a separate Python FastAPI service. Secure the internal API with a shared secret or mTLS, and keep it off the public internet.' });
  if (has('face'))
    w.push({ level: 'warn', title: 'Biometric data is sensitive personal information', detail: `Get explicit consent, store embeddings encrypted, define retention, and register processing as required${i.region === 'ph' ? ' under the Data Privacy Act of 2012 (NPC)' : ' by local privacy law (e.g. GDPR)'}. Add liveness detection to stop photo spoofing.` });
  if (has('offline') && has('payments'))
    w.push({ level: 'info', title: 'Payments need connectivity', detail: 'Online payments can\'t complete offline. Queue cash sales locally and require connectivity for card/e-wallet payments.' });
  if (has('offline') && i.platform === 'web')
    w.push({ level: 'info', title: 'Offline web has limits', detail: 'PWAs work offline but iOS limits background sync and storage. Consider a desktop or mobile app if offline is critical.' });
  if (c.large && i.team === 'solo')
    w.push({ level: 'warn', title: 'Large scope for a solo developer', detail: 'Ship an MVP of the core modules first. Avoid microservices and Kubernetes — they multiply operational work.' });
  if (i.hosting === 'cloud' && i.budget === 'minimal')
    w.push({ level: 'warn', title: 'Enterprise cloud on a minimal budget', detail: 'AWS/Azure bills grow quickly (NAT gateways, managed DBs, egress). A VPS is far cheaper for small-to-medium workloads.' });
  if (c.busy && i.hosting === 'onprem')
    w.push({ level: 'warn', title: 'High traffic on-premise', detail: 'Plan load balancing, redundant power and internet, and a CDN in front of the server.' });
  if (i.traffic === 'very-high' && i.scale === 'small')
    w.push({ level: 'info', title: 'High traffic, small scope', detail: 'Lean on caching and a CDN; a well-tuned monolith handles a lot of traffic.' });
  if (c.dbId === 'sqlite' && (c.web || c.busy))
    w.push({ level: 'warn', title: 'SQLite for a shared server', detail: 'SQLite is ideal on-device but has limited concurrent writes. Use PostgreSQL for the central server.' });
  if (has('payments') && !has('audit'))
    w.push({ level: 'info', title: 'Add an audit trail', detail: 'Systems that move money should log who changed orders, refunds and prices. Consider enabling the Audit trail feature.' });
  if (has('multitenant') && !c.big)
    w.push({ level: 'info', title: 'Multi-tenancy adds complexity', detail: 'Every query must be scoped by tenant. Enforce it centrally (ORM middleware or PostgreSQL row-level security).' });
  if (c.mobile && i.hosting === 'shared')
    w.push({ level: 'warn', title: 'Mobile backend on shared hosting', detail: 'Mobile apps need a reliable API with push notifications and background jobs — use a VPS or PaaS.' });
  if (i.ecosystem === 'go' && c.desktop)
    w.push({ level: 'info', title: 'Desktop UI in a Go project', detail: 'Go has limited desktop UI options; the recommended shell uses a web UI (React) — consider Wails for a Go-native alternative.' });
  if (w.length === 0)
    w.push({ level: 'info', title: 'No compatibility issues found', detail: 'This combination of technologies works well together.' });
  return w;
}

export function generateBlueprint(i: PlannerInput): Blueprint {
  const c = buildCtx(i);
  const picks = recommendPicks(c);
  const arch = architecture(c);
  const typeLabel = PROJECT_TYPES.find((p) => p.id === i.projectType)!.label;
  const headline = picks.filter((p) => ['Web UI framework', 'Mobile app', 'Desktop shell', 'Backend framework', 'Primary database'].includes(p.layer));
  const summary = `${i.name || 'This project'} is a ${i.scale} ${typeLabel.toLowerCase()} built as a ${arch.style.toLowerCase()}. ` +
    `Core stack: ${headline.map((p) => p.techIds.map((id) => tech(id).name).join(' + ')).join(' · ')}.`;
  return {
    input: i,
    summary,
    picks,
    architecture: arch,
    warnings: compatibility(c),
    costs: estimateCosts(c),
    tables: buildTables(c),
    dbEngine: c.dbId,
    endpoints: buildEndpoints(c),
    security: buildSecurity(c),
    roadmap: buildRoadmap(c),
  };
}
