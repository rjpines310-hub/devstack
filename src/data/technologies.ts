// The technology catalog. Every planner recommendation, library card and
// comparison row is built from these entries, so they are the single source of truth.

export type Category =
  | 'language'
  | 'frontend'
  | 'styling'
  | 'backend'
  | 'orm'
  | 'sql'
  | 'nosql'
  | 'api'
  | 'service'
  | 'auth'
  | 'mobile'
  | 'desktop'
  | 'dbtool'
  | 'storage'
  | 'hosting'
  | 'server'
  | 'devtool'
  | 'aitool'
  | 'testing'
  | 'architecture'
  | 'specialized';

export interface Tech {
  id: string;
  name: string;
  category: Category;
  language?: string;
  purpose: string;
  pros: string[];
  cons: string[];
  bestFor?: string;
  examples?: string;
}

export const CATEGORIES: { id: Category; label: string; blurb: string }[] = [
  { id: 'language', label: 'Programming languages', blurb: 'What you write instructions in.' },
  { id: 'frontend', label: 'Frontend frameworks', blurb: 'Everything the user sees and interacts with.' },
  { id: 'styling', label: 'CSS & UI libraries', blurb: 'Styling systems and ready-made components.' },
  { id: 'backend', label: 'Backend frameworks', blurb: 'Business logic, requests, permissions and data.' },
  { id: 'orm', label: 'ORMs', blurb: 'Work with databases through code objects instead of raw SQL.' },
  { id: 'sql', label: 'Relational databases', blurb: 'Structured data in related tables.' },
  { id: 'nosql', label: 'NoSQL databases', blurb: 'Documents, keys, graphs and time-series.' },
  { id: 'api', label: 'API styles', blurb: 'How systems talk to each other.' },
  { id: 'service', label: 'Third-party APIs', blurb: 'Payments, maps, messaging, AI and more.' },
  { id: 'auth', label: 'Auth & security', blurb: 'Who you are, and what you are allowed to do.' },
  { id: 'mobile', label: 'Mobile', blurb: 'Android and iOS applications.' },
  { id: 'desktop', label: 'Desktop', blurb: 'Windows, macOS and Linux applications.' },
  { id: 'dbtool', label: 'Database tools', blurb: 'Create, inspect and maintain databases.' },
  { id: 'storage', label: 'File storage', blurb: 'Where images, documents and videos live.' },
  { id: 'hosting', label: 'Hosting providers', blurb: 'Where the application runs publicly.' },
  { id: 'server', label: 'Servers & DevOps', blurb: 'Operating systems, web servers, containers, CI/CD.' },
  { id: 'devtool', label: 'Developer tools', blurb: 'Editors, version control, API clients, design.' },
  { id: 'aitool', label: 'AI coding tools', blurb: 'Assistants that speed up development.' },
  { id: 'testing', label: 'Testing tools', blurb: 'Make a working application a reliable one.' },
  { id: 'architecture', label: 'Architecture', blurb: 'How the parts of the software are organized.' },
  { id: 'specialized', label: 'Specialized', blurb: 'AI, search, queues, realtime, maps and more.' },
];

/** Compact constructor: pros and cons are written as "a; b; c". */
function t(
  id: string,
  name: string,
  category: Category,
  purpose: string,
  pros: string,
  cons: string,
  extra: { language?: string; bestFor?: string; examples?: string } = {},
): Tech {
  const split = (s: string) =>
    s.split(';').map((x) => x.trim()).filter(Boolean).map((x) => x[0].toUpperCase() + x.slice(1));
  return { id, name, category, purpose, pros: split(pros), cons: split(cons), ...extra };
}

export const TECHNOLOGIES: Tech[] = [
  // ── Languages ────────────────────────────────────────────────
  t('javascript', 'JavaScript', 'language', 'Interactive websites, frontend, backend, APIs, mobile and desktop apps.',
    'Runs in every browser; huge ecosystem; flexible; can be used full-stack',
    'Dynamic typing can cause runtime errors; async code can be challenging; ecosystem changes frequently',
    { bestFor: 'Anything web', examples: 'React, Node.js, Express.js' }),
  t('typescript', 'TypeScript', 'language', 'Large websites, enterprise systems, mobile apps and backend services. Adds static types to JavaScript.',
    'Static type checking; catches errors before runtime; maintainable at scale; excellent IDE support',
    'Requires compilation; more initial setup; learning the type system takes time',
    { bestFor: 'Any non-trivial JavaScript project', examples: 'React + TypeScript, Node.js + TypeScript' }),
  t('python', 'Python', 'language', 'AI, machine learning, automation, cybersecurity, data analysis and backend development.',
    'Easy to read; extensive libraries; best-in-class AI ecosystem; rapid development',
    'Slower than compiled languages; dynamic typing; not ideal for every high-performance workload',
    { bestFor: 'AI services, automation, data', examples: 'Django, Flask, FastAPI, TensorFlow' }),
  t('php', 'PHP', 'language', 'Websites, CMS, e-commerce, web portals and backend systems.',
    'Easy deployment; mature ecosystem; affordable hosting everywhere; integrates well with MySQL',
    'Legacy code can be hard to maintain; inconsistent older patterns; less suited to some modern architectures',
    { bestFor: 'Business websites and portals on budget hosting', examples: 'Laravel, WordPress, Symfony' }),
  t('csharp', 'C#', 'language', 'Enterprise software, web applications, desktop apps, APIs and games.',
    'Strong typing; excellent tooling; structured architecture; powerful .NET ecosystem',
    'More complex for beginners; some hosts need extra configuration for .NET',
    { bestFor: 'Enterprise and Windows-centric systems', examples: 'ASP.NET Core MVC, Entity Framework Core, Unity' }),
  t('java', 'Java', 'language', 'Enterprise applications, banking systems, Android and backend services.',
    'Mature ecosystem; strong typing; portable through the JVM; scales well',
    'Verbose syntax; higher learning curve; more boilerplate',
    { bestFor: 'Large enterprise backends', examples: 'Spring Boot, Hibernate, Android' }),
  t('kotlin', 'Kotlin', 'language', 'Android applications and backend services.',
    'Concise syntax; null safety; full Java interoperability',
    'Smaller ecosystem than Java in some areas; Android-centric adoption',
    { examples: 'Android Studio, Ktor' }),
  t('swift', 'Swift', 'language', 'iOS, macOS and other Apple applications.',
    'Excellent Apple integration; modern syntax; strong performance',
    'Mostly useful only in Apple environments', { examples: 'SwiftUI, UIKit' }),
  t('dart', 'Dart', 'language', 'Cross-platform mobile and web applications.',
    'One codebase for many platforms; tight Flutter integration',
    'Smaller general-purpose ecosystem than JavaScript', { examples: 'Flutter' }),
  t('go', 'Go (Golang)', 'language', 'Cloud services, backend APIs, networking and microservices.',
    'Fast compilation; first-class concurrency; single-binary deployment',
    'Less expressive abstractions; smaller app-development ecosystem', { examples: 'Gin, Fiber' }),
  t('rust', 'Rust', 'language', 'Systems programming, security-sensitive and high-performance services.',
    'Memory safety; excellent performance; no garbage collector',
    'Steep learning curve; complex ownership model', { examples: 'Axum, Actix Web, Tauri' }),
  t('cpp', 'C++', 'language', 'Game engines, operating systems, embedded and high-performance software.',
    'High performance; low-level control; mature ecosystem',
    'Complex memory management; hard debugging; memory-safety vulnerabilities', { examples: 'Unreal Engine, Qt' }),
  t('c', 'C', 'language', 'Operating systems, embedded devices, hardware-level programming.',
    'Fast; lightweight; direct memory control', 'Manual memory management; easy to introduce security bugs'),
  t('ruby', 'Ruby', 'language', 'Web development, automation and backend applications.',
    'Readable syntax; very productive', 'Smaller job market in many regions; runtime performance limits',
    { examples: 'Ruby on Rails' }),
  t('r', 'R', 'language', 'Statistics, research and data visualization.',
    'Powerful statistical libraries', 'Not well suited to general commercial software'),
  t('sql', 'SQL', 'language', 'Reading, creating, updating and managing relational data. A query language, not a database.',
    'Excellent for structured data, reporting, filtering and joins',
    'Dialects differ between databases; not a general-purpose language',
    { examples: 'MySQL, PostgreSQL, SQL Server' }),
  t('bash', 'Bash', 'language', 'Linux automation and server scripting.', 'Available on every Linux server', 'Error-prone for large scripts'),
  t('powershell', 'PowerShell', 'language', 'Windows administration and automation.', 'Object pipeline; deep Windows integration', 'Verbose; Windows-first culture'),
  t('lua', 'Lua', 'language', 'Embedded scripting and game development.', 'Tiny and fast to embed', 'Small standard library'),
  t('scala', 'Scala', 'language', 'JVM data engineering and backends.', 'Functional + OOP; Spark ecosystem', 'Complex; slow compilation'),
  t('elixir', 'Elixir', 'language', 'Concurrent and distributed applications.', 'Fault tolerant (BEAM VM); great for realtime', 'Smaller hiring pool'),
  t('solidity', 'Solidity', 'language', 'Smart contracts on Ethereum-compatible chains.', 'Standard for EVM contracts', 'Bugs are costly and often irreversible'),

  // ── Frontend ─────────────────────────────────────────────────
  t('html', 'HTML5', 'frontend', 'Structure: headings, forms, buttons, images, tables and page content.',
    'Simple; universally supported', 'Provides no styling or application logic by itself'),
  t('css', 'CSS3', 'frontend', 'Design: colors, spacing, layouts, responsiveness and animation.',
    'Powerful visual customization', 'Large stylesheets become hard to maintain'),
  t('react', 'React', 'frontend', 'Building interactive user interfaces from components.',
    'Reusable components; largest ecosystem; flexible', 'Needs extra libraries for routing, data fetching and forms',
    { language: 'JS/TS', bestFor: 'Admin dashboards, e-commerce, portals' }),
  t('nextjs', 'Next.js', 'frontend', 'Full-featured React framework with routing, server rendering and API routes.',
    'Server rendering and SEO; file-based routing; image and bundle optimization; can host backend routes',
    'More concepts and conventions to learn; serverless constraints on some hosts',
    { language: 'JS/TS', bestFor: 'Business websites, SaaS, e-commerce' }),
  t('vue', 'Vue.js', 'frontend', 'Interactive web interfaces with a progressive, approachable API.',
    'Beginner-friendly; clean single-file components; adopt incrementally', 'Smaller ecosystem than React in some areas',
    { language: 'JS/TS', bestFor: 'Dashboards and business applications' }),
  t('angular', 'Angular', 'frontend', 'Large-scale enterprise web applications.',
    'Built-in routing, forms, HTTP and dependency injection; enforced structure', 'Steeper learning curve; more conventions',
    { language: 'TS', bestFor: 'Enterprise systems with large teams' }),
  t('svelte', 'Svelte', 'frontend', 'Reactive interfaces compiled to minimal JavaScript.',
    'Less boilerplate; compiler optimizations; small bundles', 'Smaller ecosystem and hiring market than React', { language: 'JS/TS' }),
  t('astro', 'Astro', 'frontend', 'Content-heavy, fast websites.',
    'Excellent performance; ships minimal JavaScript by default', 'Not the first choice for highly interactive apps',
    { language: 'JS/TS', bestFor: 'Marketing sites, blogs, docs' }),
  t('blade', 'Laravel Blade + Livewire', 'frontend', 'Server-rendered PHP views with reactive components and no separate SPA.',
    'One codebase; SEO-friendly; no API layer needed; fast to build', 'Less suited to heavily interactive or offline UIs',
    { language: 'PHP', bestFor: 'Laravel websites and admin panels' }),
  t('razor', 'Razor Views (ASP.NET Core MVC)', 'frontend', 'Server-rendered C# views inside an ASP.NET Core MVC app.',
    'One codebase; strong typing end-to-end; built-in tag helpers and anti-forgery', 'Interactive UI needs extra JavaScript',
    { language: 'C#', bestFor: 'Internal business systems on .NET' }),
  t('django-templates', 'Django Templates + HTMX', 'frontend', 'Server-rendered Python views with HTMX for partial updates.',
    'One codebase; SEO-friendly; very little JavaScript', 'Complex client-side interactions get awkward',
    { language: 'Python' }),
  t('pwa', 'PWA + IndexedDB', 'frontend', 'Installable web app that caches assets and data for offline use.',
    'Works offline; installable without app stores; one web codebase', 'iOS limits some PWA features; sync conflicts need design'),

  // ── Styling ─────────────────────────────────────────────────
  t('tailwind', 'Tailwind CSS', 'styling', 'Utility-first styling.', 'Fast; consistent; responsive by default', 'Markup can get crowded with classes',
    { bestFor: 'Custom-designed modern websites' }),
  t('bootstrap', 'Bootstrap', 'styling', 'Prebuilt responsive components.', 'Easy; quick to prototype', 'Sites can look generic',
    { bestFor: 'Fast prototypes and conventional business UIs' }),
  t('bulma', 'Bulma', 'styling', 'CSS-only component framework.', 'Simple; clean', 'Smaller ecosystem'),
  t('mui', 'Material UI', 'styling', 'React component library based on Material Design.', 'Ready-made professional components', 'Projects look alike',
    { bestFor: 'Structured enterprise applications' }),
  t('shadcn', 'shadcn/ui', 'styling', 'Copy-in, customizable React components on Radix + Tailwind.', 'You own the component code; modern accessible design', 'You maintain the components yourself',
    { bestFor: 'Premium React admin dashboards' }),
  t('daisyui', 'DaisyUI', 'styling', 'Prebuilt Tailwind components.', 'Fast UI development', 'Customization can mean overriding defaults'),
  t('sass', 'Sass', 'styling', 'CSS with variables, mixins and nesting.', 'Organizes large stylesheets', 'Extra compilation step'),

  // ── Backend ─────────────────────────────────────────────────
  t('nodejs', 'Node.js', 'backend', 'Runtime that executes JavaScript on servers.', 'Same language front and back; efficient async I/O', 'CPU-heavy work needs worker threads or other services',
    { language: 'JS/TS' }),
  t('express', 'Express.js', 'backend', 'Minimal web server and API framework.', 'Lightweight; flexible; huge middleware ecosystem', 'You make most architectural decisions yourself',
    { language: 'JS/TS' }),
  t('nestjs', 'NestJS', 'backend', 'Structured, modular TypeScript backend framework.', 'Modules, DI and guards built in; scales with team size', 'More complex setup and decorators to learn',
    { language: 'TS' }),
  t('fastify', 'Fastify', 'backend', 'High-performance Node.js APIs.', 'Fast; schema-based validation', 'Smaller ecosystem than Express', { language: 'JS/TS' }),
  t('django', 'Django', 'backend', 'Batteries-included Python web framework.', 'Auth, ORM, admin panel and migrations included', 'More framework conventions', { language: 'Python' }),
  t('flask', 'Flask', 'backend', 'Lightweight Python web apps.', 'Simple; flexible', 'More manual configuration', { language: 'Python' }),
  t('fastapi', 'FastAPI', 'backend', 'Typed Python REST APIs and AI services.', 'Async; automatic OpenAPI docs; Pydantic validation', 'Requires understanding Python typing and async',
    { language: 'Python', bestFor: 'AI/ML inference services' }),
  t('laravel', 'Laravel', 'backend', 'Full-stack PHP framework for websites and APIs.', 'Auth, ORM, migrations, queues, mail and scheduling built in', 'Framework-specific conventions',
    { language: 'PHP' }),
  t('symfony', 'Symfony', 'backend', 'Enterprise PHP applications.', 'Modular; mature; long-term support releases', 'Steeper learning curve', { language: 'PHP' }),
  t('aspnet', 'ASP.NET Core', 'backend', 'Enterprise APIs and websites on .NET.', 'High performance; built-in DI, auth and security tooling; strong typing', 'More concepts and configuration',
    { language: 'C#' }),
  t('spring', 'Spring Boot', 'backend', 'Enterprise Java backend.', 'Mature; scalable; huge ecosystem', 'Heavy for simple applications', { language: 'Java' }),
  t('rails', 'Ruby on Rails', 'backend', 'Full-stack web apps.', 'Rapid development; conventions over configuration', 'Strong conventions can limit flexibility', { language: 'Ruby' }),
  t('gin', 'Gin', 'backend', 'Go REST APIs.', 'Lightweight; fast', 'Smaller ecosystem than Node or Java', { language: 'Go' }),

  // ── ORMs ────────────────────────────────────────────────────
  t('prisma', 'Prisma', 'orm', 'Type-safe ORM with schema-first migrations.', 'Fully typed queries; readable schema; Prisma Studio', 'Complex SQL sometimes needs raw queries',
    { language: 'TS/JS', examples: 'PostgreSQL, MySQL, SQLite, SQL Server' }),
  t('drizzle', 'Drizzle ORM', 'orm', 'Lightweight SQL-like TypeScript ORM.', 'Close to SQL; typed; small runtime', 'Younger ecosystem', { language: 'TS' }),
  t('typeorm', 'TypeORM', 'orm', 'Decorator-based TypeScript ORM.', 'Familiar Active Record / Data Mapper patterns', 'Typing is weaker than Prisma/Drizzle', { language: 'TS' }),
  t('sequelize', 'Sequelize', 'orm', 'Promise-based Node.js ORM.', 'Mature; many dialects', 'Weaker TypeScript support', { language: 'JS' }),
  t('eloquent', 'Eloquent', 'orm', "Laravel's Active Record ORM.", 'Expressive relationships; migrations and factories', 'Easy to cause N+1 queries', { language: 'PHP' }),
  t('doctrine', 'Doctrine', 'orm', 'Data Mapper ORM for PHP / Symfony.', 'Clean separation of entities and persistence', 'More configuration', { language: 'PHP' }),
  t('efcore', 'Entity Framework Core', 'orm', '.NET ORM with LINQ queries and migrations.', 'LINQ; migrations; many providers', 'Generated SQL needs review on hot paths', { language: 'C#' }),
  t('hibernate', 'Hibernate / JPA', 'orm', 'Java ORM and JPA implementation.', 'Industry standard; caching', 'Lazy-loading pitfalls; complex', { language: 'Java' }),
  t('sqlalchemy', 'SQLAlchemy', 'orm', 'Python SQL toolkit and ORM.', 'Powerful; works with Alembic migrations', 'Steeper API', { language: 'Python' }),
  t('django-orm', 'Django ORM', 'orm', "Django's built-in ORM.", 'Integrated with admin and migrations', 'Tied to Django', { language: 'Python' }),
  t('gorm', 'GORM', 'orm', 'Go ORM.', 'Familiar ORM features in Go', 'Reflection overhead; some prefer sqlc', { language: 'Go' }),

  // ── SQL databases ───────────────────────────────────────────
  t('postgresql', 'PostgreSQL', 'sql', 'Advanced open-source relational database.', 'Powerful queries; strong transactions and constraints; JSONB, full-text search, extensions like pgvector', 'Needs proper administration and tuning',
    { bestFor: 'Enterprise software, e-commerce, SaaS, complex business systems' }),
  t('mysql', 'MySQL', 'sql', 'Popular open-source relational database.', 'Mature; easy to deploy; supported by nearly every host', 'Some advanced features differ from PostgreSQL',
    { bestFor: 'PHP applications, websites, business systems' }),
  t('sqlserver', 'Microsoft SQL Server', 'sql', 'Enterprise relational database in the Microsoft ecosystem.', 'Enterprise tooling; reporting integrations; great with .NET', 'Licensing costs for some editions',
    { bestFor: 'Corporate and .NET systems' }),
  t('sqlite', 'SQLite', 'sql', 'Embedded, serverless database in a single file.', 'Zero setup; tiny; perfect for local/offline storage', 'Limited concurrent writes compared with server databases',
    { bestFor: 'Small apps, prototypes, mobile and desktop local storage' }),
  t('mariadb', 'MariaDB', 'sql', 'Community fork of MySQL.', 'Open source; MySQL compatible', 'Some behavior differs from MySQL'),

  // ── NoSQL ───────────────────────────────────────────────────
  t('mongodb', 'MongoDB', 'nosql', 'Document database with JSON-like records.', 'Flexible schema', 'Relationships and transactions need careful design', { bestFor: 'Flexible data and content' }),
  t('firestore', 'Firebase Firestore', 'nosql', 'Managed realtime document database.', 'Realtime sync; managed; offline SDKs', 'Query limits; pricing can surprise', { bestFor: 'Mobile and realtime apps' }),
  t('redis', 'Redis', 'nosql', 'In-memory key-value store.', 'Extremely fast; caching, sessions, queues, pub/sub', 'Memory cost; persistence needs configuration', { bestFor: 'Caching, sessions, queues' }),
  t('cassandra', 'Cassandra', 'nosql', 'Distributed wide-column database.', 'Massive write scale', 'Complex data modeling'),
  t('dynamodb', 'DynamoDB', 'nosql', 'AWS managed key-value/document database.', 'Managed scalability', 'Access patterns must be planned up front'),
  t('neo4j', 'Neo4j', 'nosql', 'Graph database.', 'Fast relationship traversal', 'Different modeling approach', { bestFor: 'Social graphs, fraud detection' }),
  t('influxdb', 'InfluxDB', 'nosql', 'Time-series database.', 'Optimized for timestamped data', 'Specialized use cases', { bestFor: 'IoT and monitoring' }),

  // ── API styles ──────────────────────────────────────────────
  t('rest', 'REST API', 'api', 'Communication through HTTP resources and methods.', 'Simple; universally supported; cacheable', 'Can require multiple requests per screen'),
  t('graphql', 'GraphQL', 'api', 'Clients request exactly the fields they need.', 'Flexible data retrieval; one endpoint for many clients', 'Caching and authorization are more complex'),
  t('soap', 'SOAP', 'api', 'XML-based structured communication.', 'Formal contracts; enterprise standards', 'Verbose and complex'),
  t('websocket', 'WebSocket', 'api', 'Persistent two-way connection.', 'Real-time updates', 'Connection management and scaling are harder'),
  t('grpc', 'gRPC', 'api', 'Efficient remote procedure calls over HTTP/2.', 'Fast; strongly typed contracts', 'Browsers need a proxy (gRPC-Web)'),
  t('webhooks', 'Webhooks', 'api', 'A system notifies yours when an event happens.', 'Event-driven; no polling', 'You must verify signatures and handle retries/duplicates'),
  t('odata', 'OData', 'api', 'Queryable data APIs.', 'Standard query conventions', 'Can be complex'),
  t('jsonrpc', 'JSON-RPC', 'api', 'Remote calls using JSON.', 'Lightweight', 'Less common in typical web apps'),

  // ── Third-party services ────────────────────────────────────
  t('googlemaps', 'Google Maps Platform', 'service', 'Maps, directions, geocoding and Places search.', 'Best-in-class data; Places API', 'Usage-based billing after free credit'),
  t('cloudinary', 'Cloudinary', 'service', 'Upload, transform and deliver images and videos.', 'Automatic optimization and transformations', 'Usage limits; paid plans'),
  t('stripe', 'Stripe', 'service', 'Online payment processing.', 'Excellent API and docs; global', 'Not available in every country for merchants'),
  t('xendit', 'Xendit', 'service', 'Payment processing in Southeast Asia.', 'E-wallets, cards, bank transfers, virtual accounts', 'Supported markets only'),
  t('paymongo', 'PayMongo', 'service', 'Philippine payment processing.', 'GCash, Maya, cards, QR Ph', 'Philippines only'),
  t('fcm', 'Firebase Cloud Messaging', 'service', 'Push notifications to Android, iOS and web.', 'Free; cross-platform', 'Requires Firebase project setup'),
  t('onesignal', 'OneSignal', 'service', 'Push, email and in-app notifications.', 'Dashboard and segmentation', 'Paid tiers for advanced features'),
  t('openai', 'OpenAI API', 'service', 'AI-powered features: chat, vision, embeddings.', 'Capable models; broad tooling', 'Usage costs; data-handling review needed'),
  t('anthropic', 'Anthropic Claude API', 'service', 'AI-powered features: chat, analysis, tool use.', 'Strong reasoning and long context', 'Usage costs; data-handling review needed'),
  t('metagraph', 'Meta Graph API', 'service', 'Facebook and Instagram integrations.', 'Access to Meta platforms', 'App review and permission approvals'),
  t('twilio', 'Twilio', 'service', 'SMS, voice and messaging.', 'Global reach; reliable', 'Per-message pricing'),
  t('sendgrid', 'SendGrid', 'service', 'Transactional email.', 'Deliverability tooling; templates', 'Free tier is limited'),
  t('google-oauth', 'Google Sign-In (OAuth)', 'service', 'Log in with Google.', 'Less friction; no passwords to store', 'Depends on a third-party identity provider'),

  // ── Auth & security ─────────────────────────────────────────
  t('jwt', 'JWT', 'auth', 'Signed tokens carrying claims, used for API auth.', 'Stateless; works well for mobile and APIs', 'Revocation and expiry need careful design; payload is readable — not encrypted'),
  t('sessions', 'Session authentication', 'auth', 'Server-managed login state with a secure cookie.', 'Easy revocation; simple and secure for web', 'Needs session storage; needs CSRF protection'),
  t('oauth2', 'OAuth 2.0', 'auth', 'Delegated authorization.', 'Third-party access without sharing passwords', 'Complex to implement correctly'),
  t('oidc', 'OpenID Connect', 'auth', 'Identity layer on OAuth 2.0 (login / SSO).', 'Standardized authentication', 'Requires identity provider configuration'),
  t('passkeys', 'Passkeys / WebAuthn', 'auth', 'Passwordless login.', 'Strong phishing resistance', 'Account recovery needs planning'),
  t('saml', 'SAML', 'auth', 'Enterprise single sign-on.', 'Common in corporations', 'XML-based and complex'),
  t('rbac', 'RBAC', 'auth', 'Permissions assigned to roles, roles assigned to users.', 'Simple to reason about and audit', 'Role explosion in very complex orgs'),
  t('abac', 'ABAC', 'auth', 'Permissions based on attributes and conditions.', 'Fine-grained rules (branch, owner, time)', 'Harder to audit and test'),
  t('argon2', 'Argon2id / bcrypt', 'auth', 'Password hashing algorithms.', 'Slow-by-design hashes resist cracking', 'Must be tuned for your hardware'),
  t('mfa', 'Multi-factor authentication', 'auth', 'Adds a second verification factor (TOTP, SMS, passkey).', 'Blocks most credential-stuffing', 'Extra login friction; recovery flow needed'),
  t('zod', 'Zod', 'auth', 'TypeScript schema validation for all incoming data.', 'One schema for types and runtime validation', 'TS/JS only', { language: 'TS' }),
  t('pydantic', 'Pydantic', 'auth', 'Python data validation.', 'Built into FastAPI', 'Python only', { language: 'Python' }),
  t('fluentvalidation', 'FluentValidation', 'auth', '.NET validation rules.', 'Readable, testable rules', '.NET only', { language: 'C#' }),
  t('form-requests', 'Laravel Form Requests', 'auth', 'Validation and authorization per request in Laravel.', 'Built in; keeps controllers thin', 'Laravel only', { language: 'PHP' }),
  t('bean-validation', 'Jakarta Bean Validation', 'auth', 'Annotation-based validation in Java.', 'Standard across Spring', 'Annotation-heavy', { language: 'Java' }),
  t('authjs', 'Auth.js / Passport.js', 'auth', 'Authentication libraries for Node.js and Next.js.', 'Many providers; sessions or JWT', 'Configuration varies by framework', { language: 'TS' }),
  t('sanctum', 'Laravel Sanctum', 'auth', 'Session and API-token authentication for Laravel.', 'Simple SPA + mobile token auth', 'Laravel only', { language: 'PHP' }),
  t('aspnet-identity', 'ASP.NET Core Identity', 'auth', 'User, role, password and MFA management for .NET.', 'Built in; secure defaults', 'Opinionated schema', { language: 'C#' }),
  t('spring-security', 'Spring Security', 'auth', 'Authentication and authorization for Spring.', 'Comprehensive', 'Complex configuration', { language: 'Java' }),
  t('django-auth', 'Django auth + permissions', 'auth', "Django's built-in users, groups and permissions.", 'Included; integrates with admin', 'Customizing the user model must be done early', { language: 'Python' }),

  // ── Mobile ──────────────────────────────────────────────────
  t('react-native', 'React Native (Expo)', 'mobile', 'Android and iOS apps with React.', 'Reuse React/TS skills and code; large ecosystem', 'Some native features need platform-specific code', { language: 'JS/TS' }),
  t('flutter', 'Flutter', 'mobile', 'Android, iOS, web and desktop from one codebase.', 'Consistent UI; high performance', 'Dart ecosystem; native integrations take learning', { language: 'Dart' }),
  t('android-sdk', 'Android SDK (Kotlin)', 'mobile', 'Native Android.', 'Full Android capabilities', 'Separate iOS app needed', { language: 'Kotlin/Java' }),
  t('swiftui', 'SwiftUI', 'mobile', 'Native Apple apps.', 'Native Apple experience', 'Apple only', { language: 'Swift' }),
  t('ionic', 'Ionic', 'mobile', 'Hybrid mobile apps with web technology.', 'Reuse web code', 'Native feel and performance vary', { language: 'JS/TS' }),
  t('maui', '.NET MAUI', 'mobile', 'Mobile and desktop apps in C#.', 'C# code reuse', 'Smaller ecosystem; platform quirks', { language: 'C#' }),

  // ── Desktop ─────────────────────────────────────────────────
  t('electron', 'Electron', 'desktop', 'Desktop apps with web technology.', 'Reuse web skills and UI code; mature', 'High memory usage; large installers', { language: 'JS/TS' }),
  t('tauri', 'Tauri', 'desktop', 'Lightweight desktop apps with a web UI and Rust core.', 'Small installers; low memory', 'Native integrations need Rust', { language: 'JS/TS + Rust' }),
  t('qt', 'Qt', 'desktop', 'Native-style cross-platform apps.', 'Mature; performant', 'Complex; licensing considerations', { language: 'C++' }),
  t('winforms', 'Windows Forms', 'desktop', 'Classic Windows desktop apps.', 'Very easy to start', 'Windows-only; dated UI model', { language: 'C#' }),
  t('wpf', 'WPF', 'desktop', 'Rich Windows desktop interfaces.', 'Powerful data binding (MVVM)', 'Windows-only', { language: 'C#' }),
  t('avalonia', 'Avalonia', 'desktop', 'Cross-platform desktop UI for .NET.', 'WPF-like on Windows, macOS, Linux', 'Smaller ecosystem', { language: 'C#' }),

  // ── DB tools ────────────────────────────────────────────────
  t('mysql-workbench', 'MySQL Workbench', 'dbtool', 'Manage MySQL databases, tables and queries.', 'Visual modeling (EER diagrams)', 'Resource-heavy'),
  t('dbeaver', 'DBeaver', 'dbtool', 'Universal database client.', 'Supports almost every SQL database', 'Interface can overwhelm at first'),
  t('pgadmin', 'pgAdmin', 'dbtool', 'PostgreSQL administration.', 'Detailed Postgres management', 'Slow for some workflows'),
  t('prisma-studio', 'Prisma Studio', 'dbtool', 'Browse and edit records in Prisma projects.', 'Zero setup with Prisma', 'Not a full admin tool'),
  t('redis-insight', 'Redis Insight', 'dbtool', 'Inspect Redis keys and performance.', 'Visual Redis management', 'Redis only'),
  t('phpmyadmin', 'phpMyAdmin', 'dbtool', 'Web-based MySQL/MariaDB admin.', 'Included on most shared hosts', 'Must never be publicly exposed unprotected'),
  t('tableplus', 'TablePlus', 'dbtool', 'Native multi-database client.', 'Fast, clean UI', 'Paid for full features'),
  t('datagrip', 'DataGrip', 'dbtool', 'Professional database IDE.', 'Smart SQL completion and refactoring', 'Paid'),
  t('compass', 'MongoDB Compass', 'dbtool', 'MongoDB GUI.', 'Visual query builder', 'MongoDB only'),
  t('ssms', 'SQL Server Management Studio', 'dbtool', 'SQL Server administration.', 'Complete SQL Server tooling', 'Windows only'),

  // ── Storage ─────────────────────────────────────────────────
  t('s3', 'Amazon S3', 'storage', 'Object file storage.', 'Durable; scalable; industry-standard API', 'Configuration and egress costs'),
  t('r2', 'Cloudflare R2', 'storage', 'S3-compatible object storage.', 'No standard egress fees; S3 API', 'Storage and operation costs still apply'),
  t('gcs', 'Google Cloud Storage', 'storage', 'Object storage on Google Cloud.', 'GCP integration', 'Pricing and configuration complexity'),
  t('azure-blob', 'Azure Blob Storage', 'storage', 'Object storage on Azure.', 'Enterprise and .NET integration', 'Configuration complexity'),
  t('firebase-storage', 'Firebase Storage', 'storage', 'File uploads for mobile and web.', 'Firebase SDK integration', 'Security rules and pricing need care'),

  // ── Hosting ─────────────────────────────────────────────────
  t('hostinger', 'Hostinger', 'hosting', 'Shared hosting and VPS.', 'Affordable entry-level hosting and VPS', 'VPS administration is on you'),
  t('vercel', 'Vercel', 'hosting', 'Frontend and Next.js deployment.', 'Git push to deploy; preview URLs', 'Serverless limits (no long-lived WebSockets); usage pricing'),
  t('netlify', 'Netlify', 'hosting', 'Static and frontend sites.', 'Easy CI/CD', 'Backend workloads need separate services'),
  t('render', 'Render', 'hosting', 'Managed backend and full-stack apps.', 'Easy deploys; managed Postgres and Redis', 'Pricing and resource limits'),
  t('railway', 'Railway', 'hosting', 'APIs and databases.', 'Very developer-friendly', 'Usage-based costs'),
  t('aws', 'AWS', 'hosting', 'Enterprise cloud infrastructure.', 'Every service imaginable; scales globally', 'Complex configuration and billing'),
  t('azure', 'Microsoft Azure', 'hosting', 'Enterprise cloud.', 'Best .NET and Microsoft 365 integration', 'Learning curve and costs'),
  t('gcp', 'Google Cloud Platform', 'hosting', 'Cloud infrastructure.', 'Strong data and AI services', 'Complex setup'),
  t('digitalocean', 'DigitalOcean', 'hosting', 'VPS and managed cloud.', 'Developer-friendly; predictable pricing', 'You manage the servers'),
  t('supabase', 'Supabase', 'hosting', 'Managed Postgres with auth, storage and APIs.', 'Very fast setup', 'Provider-specific features; usage limits'),

  // ── Servers & DevOps ────────────────────────────────────────
  t('ubuntu', 'Ubuntu Linux', 'server', 'Popular Linux server distribution.', 'LTS releases; huge community', 'Requires Linux administration skills'),
  t('windows-server', 'Windows Server', 'server', 'Microsoft server environment.', 'Native for .NET, IIS, Active Directory', 'Licensing costs'),
  t('nginx', 'Nginx', 'server', 'Web server and reverse proxy.', 'Fast; TLS termination; load balancing', 'Config syntax takes learning'),
  t('apache', 'Apache', 'server', 'Web server.', 'Ubiquitous; .htaccess', 'Less efficient under high concurrency'),
  t('iis', 'IIS', 'server', 'Microsoft web server.', 'Native ASP.NET hosting', 'Windows only'),
  t('docker', 'Docker', 'server', 'Packages the app and dependencies into containers.', 'Same environment everywhere; easy deploys; isolation', 'Networking/volumes to learn; extra complexity'),
  t('kubernetes', 'Kubernetes', 'server', 'Orchestrates containers across machines.', 'Self-healing; autoscaling; rolling deploys', 'Significant operational complexity'),
  t('pm2', 'PM2', 'server', 'Node.js process manager.', 'Restarts, clustering, logs', 'Node only'),
  t('github-actions', 'GitHub Actions', 'server', 'CI/CD pipelines.', 'Built into GitHub; huge action marketplace', 'Minutes limits on private repos'),
  t('cloudflare', 'Cloudflare (DNS + CDN)', 'server', 'DNS, CDN, TLS and DDoS protection.', 'Free tier; global edge cache', 'Another dashboard to manage'),
  t('lets-encrypt', "Let's Encrypt (SSL/TLS)", 'server', 'Free TLS certificates.', 'Free; automatic renewal', '90-day certs require automation'),
  t('sentry', 'Sentry', 'server', 'Error and performance monitoring.', 'Stack traces with context; alerts', 'Paid beyond free tier'),

  // ── Dev tools ───────────────────────────────────────────────
  t('vscode', 'Visual Studio Code', 'devtool', 'Code editor.', 'Lightweight; extensions for everything', 'Extensions need configuration'),
  t('visualstudio', 'Visual Studio', 'devtool', '.NET and enterprise IDE.', 'Excellent debugging and tooling', 'Resource-heavy'),
  t('webstorm', 'WebStorm', 'devtool', 'JS/TS IDE.', 'Powerful refactoring', 'Paid'),
  t('android-studio', 'Android Studio', 'devtool', 'Android IDE.', 'Official tooling; emulators', 'Resource-heavy'),
  t('xcode', 'Xcode', 'devtool', 'Apple development IDE.', 'Native Apple tooling', 'Requires macOS'),
  t('git', 'Git', 'devtool', 'Tracks code changes.', 'Version history; branching', 'Branching and merging take practice'),
  t('github', 'GitHub', 'devtool', 'Hosts repositories and collaboration.', 'Pull requests, issues, Actions', 'Access management needs care'),
  t('postman', 'Postman', 'devtool', 'API testing.', 'Collections, environments, test scripts', 'Resource-heavy'),
  t('insomnia', 'Insomnia', 'devtool', 'API testing.', 'Clean and developer-friendly', 'Some features paid'),
  t('figma', 'Figma', 'devtool', 'UI design and prototyping.', 'Real-time collaboration; prototypes', 'Not a replacement for code'),
  t('jira', 'Jira', 'devtool', 'Task and sprint tracking.', 'Powerful workflows', 'Can become complicated'),
  t('notion', 'Notion', 'devtool', 'Docs and planning.', 'Flexible', 'Needs organization discipline'),

  // ── AI coding tools ─────────────────────────────────────────
  t('copilot', 'GitHub Copilot', 'aitool', 'Code completion and chat in the IDE.', 'Tight IDE integration', 'Suggestions need review'),
  t('claude-code', 'Claude Code', 'aitool', 'Agentic coding across a codebase and dev tools.', 'Multi-file changes; runs commands and tests', 'Changes must be reviewed'),
  t('cursor', 'Cursor', 'aitool', 'AI-first code editor.', 'Codebase context', 'Requires careful review'),
  t('codex', 'OpenAI Codex', 'aitool', 'Coding and software engineering tasks.', 'Handles larger tasks', 'Verify generated work'),
  t('windsurf', 'Windsurf', 'aitool', 'AI-assisted IDE.', 'Agentic workflows', 'Needs oversight'),

  // ── Testing ─────────────────────────────────────────────────
  t('vitest', 'Vitest', 'testing', 'Fast unit/integration tests for JS/TS.', 'Vite-native; Jest-compatible API', 'JS/TS only'),
  t('jest', 'Jest', 'testing', 'JavaScript testing.', 'Mature; snapshots', 'Slower ESM/TS setup'),
  t('playwright', 'Playwright', 'testing', 'Browser automation and end-to-end tests.', 'Chromium, Firefox, WebKit; auto-waits', 'E2E suites need maintenance'),
  t('cypress', 'Cypress', 'testing', 'Browser testing.', 'Great interactive runner', 'Limited multi-tab/browser support'),
  t('phpunit', 'PHPUnit / Pest', 'testing', 'PHP testing.', 'Standard in Laravel', 'PHP only'),
  t('pytest', 'Pytest', 'testing', 'Python testing.', 'Fixtures; concise', 'Python only'),
  t('xunit', 'xUnit', 'testing', '.NET testing.', 'Modern .NET standard', '.NET only'),
  t('junit', 'JUnit', 'testing', 'Java testing.', 'Industry standard', 'Java only'),
  t('gotest', 'go test', 'testing', 'Built-in Go testing.', 'No dependencies', 'Minimal assertions'),
  t('k6', 'k6', 'testing', 'Load and performance testing.', 'Scripted in JS; CI-friendly', 'Needs realistic scenarios'),
  t('zap', 'OWASP ZAP', 'testing', 'Security scanning.', 'Free; finds common vulnerabilities', 'False positives need triage'),

  // ── Architecture ────────────────────────────────────────────
  t('monolith', 'Monolithic', 'architecture', 'Everything developed and deployed as one application.', 'Simple deploys; easy to start; straightforward communication', 'Large apps get hard to maintain and scale independently'),
  t('modular-monolith', 'Modular monolith', 'architecture', 'One deployable, split into well-bounded modules.', 'Monolith simplicity with clear boundaries; can split later', 'Needs discipline to keep modules independent'),
  t('mvc', 'MVC', 'architecture', 'Model (data/rules), View (UI), Controller (requests).', 'Organized; separation of concerns', 'Gets messy without service/repository layers'),
  t('layered', 'Three-tier / layered', 'architecture', 'Presentation, business logic and data layers.', 'Easier maintenance', 'More layers to manage'),
  t('clean', 'Clean Architecture', 'architecture', 'Business logic isolated from frameworks and infrastructure.', 'Testable; framework-independent core', 'More files and indirection'),
  t('microservices', 'Microservices', 'architecture', 'Independently deployable services.', 'Independent scaling and deploys', 'Distributed-system complexity: networking, monitoring, consistency'),
  t('serverless', 'Serverless', 'architecture', 'Functions run on managed cloud infrastructure.', 'No server admin; automatic scaling', 'Vendor lock-in; cold starts; execution limits'),
  t('event-driven', 'Event-driven', 'architecture', 'Components communicate through events.', 'Loose coupling; async workflows', 'Harder to trace and debug'),
  t('cqrs', 'CQRS', 'architecture', 'Separate models for reads and writes.', 'Optimized reporting/read paths', 'Extra complexity'),
  t('ddd', 'Domain-Driven Design', 'architecture', 'Software organized around business domains.', 'Shared language with the business', 'Overkill for simple CRUD'),
  t('repository', 'Repository pattern', 'architecture', 'Separates data access from business logic.', 'Swappable data layer; testable', 'Extra abstraction'),
  t('service-layer', 'Service layer', 'architecture', 'Holds application/business operations.', 'Thin controllers; reusable logic', '—'),
  t('di', 'Dependency injection', 'architecture', 'Components receive their dependencies.', 'Testable; decoupled', 'Container magic can confuse'),
  t('api-gateway', 'API gateway', 'architecture', 'Single entry point for multiple services.', 'Central auth, rate limits, routing', 'Another component to run'),

  // ── Specialized ─────────────────────────────────────────────
  t('tensorflow', 'TensorFlow', 'specialized', 'Machine learning and AI.', 'Production tooling', 'Steep API'),
  t('pytorch', 'PyTorch', 'specialized', 'Deep learning.', 'Research standard; intuitive', 'Deployment needs extra tooling'),
  t('opencv', 'OpenCV', 'specialized', 'Computer vision and image processing.', 'Huge algorithm library', 'Low-level API'),
  t('insightface', 'InsightFace', 'specialized', 'Face detection, analysis and embeddings.', 'High-accuracy pretrained models', 'Check model licenses for commercial use'),
  t('onnx', 'ONNX Runtime', 'specialized', 'Runs ML models efficiently on CPU/GPU.', 'Fast; portable models', 'Model conversion needed'),
  t('langchain', 'LangChain', 'specialized', 'Building apps around language models.', 'Chains, agents, integrations', 'Abstraction churn'),
  t('llamaindex', 'LlamaIndex', 'specialized', 'Connecting LLMs to your data (RAG).', 'Document loaders and indexes', 'Another abstraction layer'),
  t('pgvector', 'pgvector', 'specialized', 'Vector similarity search inside PostgreSQL.', 'No separate vector DB', 'Postgres only'),
  t('elasticsearch', 'Elasticsearch', 'specialized', 'Search and log analytics.', 'Powerful full-text search', 'Resource-hungry; ops overhead'),
  t('opensearch', 'OpenSearch', 'specialized', 'Open-source search and analytics.', 'Elasticsearch-compatible', 'Ops overhead'),
  t('kafka', 'Apache Kafka', 'specialized', 'Distributed event streaming.', 'Huge throughput; replayable log', 'Complex to operate'),
  t('rabbitmq', 'RabbitMQ', 'specialized', 'Message queues.', 'Reliable; flexible routing', 'Another service to run'),
  t('celery', 'Celery', 'specialized', 'Python background tasks.', 'Mature; scheduling', 'Needs a broker (Redis/RabbitMQ)'),
  t('bullmq', 'BullMQ', 'specialized', 'Node.js background jobs on Redis.', 'Retries, delays, priorities', 'Requires Redis'),
  t('laravel-queues', 'Laravel Queues + Horizon', 'specialized', 'Background jobs in Laravel.', 'Built in; dashboard with Horizon', 'Laravel only'),
  t('hangfire', 'Hangfire', 'specialized', 'Background jobs for .NET.', 'Dashboard; persistent jobs', '.NET only'),
  t('socketio', 'Socket.IO', 'specialized', 'Realtime communication for Node.js.', 'Rooms, reconnection, fallbacks', 'Needs Redis adapter to scale out'),
  t('signalr', 'SignalR', 'specialized', 'Realtime communication for ASP.NET Core.', 'Built in; groups; auto-transport', '.NET only'),
  t('reverb', 'Laravel Reverb', 'specialized', 'First-party WebSocket server for Laravel.', 'Integrates with Laravel broadcasting', 'Laravel only'),
  t('channels', 'Django Channels', 'specialized', 'WebSockets and async for Django.', 'Integrates with Django auth', 'Needs ASGI + Redis'),
  t('webrtc', 'WebRTC', 'specialized', 'Realtime audio and video.', 'Peer-to-peer media', 'Needs STUN/TURN servers'),
  t('leaflet', 'Leaflet', 'specialized', 'Interactive maps library.', 'Free; lightweight', 'Needs a tile source'),
  t('mapbox', 'Mapbox', 'specialized', 'Maps and location visualization.', 'Beautiful custom styles', 'Usage pricing'),
  t('osm', 'OpenStreetMap', 'specialized', 'Open geographic map data.', 'Free and open', 'Public tile servers have usage policies'),
];

const byId = new Map(TECHNOLOGIES.map((x) => [x.id, x]));

export function tech(id: string): Tech {
  const found = byId.get(id);
  if (!found) throw new Error(`Unknown technology id: ${id}`);
  return found;
}

export function categoryLabel(c: Category): string {
  return CATEGORIES.find((x) => x.id === c)?.label ?? c;
}
