// Reference content from the developer's technology guide that isn't a single technology.

export const CHECKLIST: { section: string; items: string[] }[] = [
  { section: 'Project planning', items: [
    "Understand the client's requirements", 'Identify user roles and permissions', 'Map the business workflow',
    'Define functional and non-functional requirements', 'Determine the project scope and budget'] },
  { section: 'Frontend', items: [
    'Choose HTML/CSS and a frontend framework', 'Plan responsive layouts', 'Create reusable components',
    'Implement form validation', 'Plan accessibility and user experience'] },
  { section: 'Backend', items: [
    'Choose a backend language and framework', 'Design application architecture', 'Implement business logic',
    'Build API endpoints', 'Implement authentication and authorization'] },
  { section: 'Database', items: [
    'Choose SQL or NoSQL', 'Create database ERD', 'Define tables and relationships',
    'Add constraints and indexes', 'Plan backups and migrations'] },
  { section: 'Security', items: [
    'Hash passwords securely', 'Validate all incoming data', 'Protect against SQL injection and XSS',
    'Configure HTTPS and secure cookies', 'Implement RBAC and audit logs'] },
  { section: 'Integration', items: [
    'Identify required external APIs', 'Set up API credentials securely', 'Handle errors and timeouts',
    'Configure webhooks where needed', 'Test third-party integrations'] },
  { section: 'Deployment', items: [
    'Choose a hosting provider', 'Configure domain and DNS', 'Set up production database',
    'Configure environment variables', 'Set up backups and monitoring'] },
  { section: 'Quality assurance', items: [
    'Write unit and integration tests', 'Test all user roles', 'Test mobile and desktop layouts',
    'Perform security testing', 'Prepare documentation and user manuals'] },
];

export const DISTINCTIONS: [string, string][] = [
  ['JavaScript vs. TypeScript', 'TypeScript adds static typing to JavaScript and compiles down to it.'],
  ['React vs. Next.js', 'React is a UI library; Next.js is a React framework with routing, rendering and server features.'],
  ['Node.js vs. Express', 'Node.js is a runtime; Express is a web framework that runs on it.'],
  ['SQL vs. PostgreSQL', 'SQL is a query language; PostgreSQL is a database system that understands it.'],
  ['Prisma vs. PostgreSQL', 'Prisma is an ORM your code talks to; PostgreSQL is where the data is stored.'],
  ['API vs. Backend', 'An API is an interface; the backend is the server-side application behind it.'],
  ['Authentication vs. Authorization', 'Verifying who someone is vs. checking what they are allowed to do.'],
  ['Hosting vs. Domain', 'Hosting runs your application; a domain is its internet address.'],
  ['Git vs. GitHub', 'Git manages versions locally; GitHub hosts repositories and collaboration tools.'],
  ['Docker vs. Kubernetes', 'Docker runs containers; Kubernetes orchestrates many containers across machines.'],
  ['Library vs. Framework', 'Your code calls a library; a framework calls your code and provides the structure.'],
  ['Database vs. Object storage', 'Databases hold structured records and file references; object storage holds the files themselves.'],
  ['JWT signed vs. encrypted', 'A normal JWT is only signed — anyone can read its payload. Never put secrets in it.'],
];

export const MASTER_ORDER: [string, string][] = [
  ['HTML, CSS, JavaScript', 'Web development foundation'],
  ['TypeScript', 'Reliable application development'],
  ['React', 'Frontend development'],
  ['Next.js', 'Full-featured web applications'],
  ['Node.js + Express', 'Backend development'],
  ['SQL + PostgreSQL', 'Database management'],
  ['Prisma', 'Database integration'],
  ['REST APIs', 'System communication'],
  ['Authentication + RBAC', 'Secure applications'],
  ['Git + GitHub', 'Version control'],
  ['Testing', 'Software reliability'],
  ['Docker + Linux', 'Deployment and infrastructure'],
  ['Cloud hosting + CI/CD', 'Production operations'],
  ['Python + FastAPI', 'AI, automation and integrations'],
  ['Cybersecurity', 'Protecting applications'],
];

export const SDLC: [string, string][] = [
  ['Requirements gathering', "Understand what the client needs, the problems they're solving, and who will use the system."],
  ['System analysis', 'Identify user roles, workflows, business rules, functional and non-functional requirements.'],
  ['UI/UX design', 'Wireframes, user journeys, prototypes and responsive layouts in Figma.'],
  ['System architecture', 'Choose languages, frameworks, databases, APIs, hosting and security architecture.'],
  ['Database design', 'ERDs, tables, relationships, indexes, constraints and migrations.'],
  ['Frontend development', 'Pages, forms, dashboards, navigation, components and responsive layouts.'],
  ['Backend development', 'Business logic, authentication, APIs, validation and permissions.'],
  ['API integration', 'Payment gateways, email, maps, shipping, AI and other services.'],
  ['Testing & QA', 'Functional, integration, security, performance and user acceptance tests.'],
  ['Deployment', 'Servers, domains, databases, SSL, environment variables and CI/CD.'],
  ['Monitoring & maintenance', 'Errors, performance, backups, security patches and updates.'],
];

export const HTTP_METHODS: [string, string, string][] = [
  ['GET', 'Retrieve information', 'GET /api/products'],
  ['POST', 'Create, or start an operation', 'POST /api/orders'],
  ['PUT', 'Replace a resource', 'PUT /api/users/7'],
  ['PATCH', 'Partially update a resource', 'PATCH /api/orders/1001'],
  ['DELETE', 'Delete a resource', 'DELETE /api/products/25'],
];

export const STATUS_CODES: [string, string][] = [
  ['200', 'OK'], ['201', 'Created'], ['204', 'No content'], ['400', 'Bad request'],
  ['401', 'Unauthorized — authentication required'], ['403', 'Forbidden'], ['404', 'Not found'],
  ['409', 'Conflict'], ['422', 'Validation error'], ['429', 'Too many requests'],
  ['500', 'Internal server error'], ['502', 'Bad gateway'], ['503', 'Service unavailable'],
];

export const TESTING_TYPES: [string, string, string][] = [
  ['Unit', 'Individual functions', 'Calculate order total'],
  ['Integration', 'Connected components', 'API talks to the database'],
  ['System', 'The complete application', 'Full checkout workflow'],
  ['End-to-end', 'Real user journeys', 'Login → add product → checkout'],
  ['Regression', 'Existing features still work', 'Old features after an update'],
  ['Performance', 'Speed and capacity', '1,000 simultaneous users'],
  ['Load', 'Expected traffic', 'Normal busy-hour usage'],
  ['Stress', 'Beyond normal capacity', 'Ramp requests until failure'],
  ['Security', 'Vulnerabilities', 'SQL injection and access-control tests'],
  ['Usability', 'User experience', 'Can a new employee use it?'],
  ['Accessibility', 'Inclusive access', 'Keyboard navigation and screen readers'],
];

export const LOGIN_FLOW: string[] = [
  'User enters email and password in the frontend.',
  'Frontend sends a POST request to the backend over HTTPS.',
  'Backend framework receives the request.',
  'Input is validated (shape, length, format).',
  'ORM queries the database for the account.',
  'Database returns the matching user record.',
  'Backend verifies the password against the stored hash (Argon2id/bcrypt).',
  'Backend creates a secure session cookie or issues short-lived tokens.',
  'Frontend receives the result.',
  'User lands on the dashboard their role permits.',
];

export const STACK_EXAMPLES: [string, string][] = [
  ['Business website', 'Next.js + TypeScript + Tailwind CSS'],
  ['E-commerce website', 'Next.js + Node.js + PostgreSQL + Prisma'],
  ['E-commerce mobile app', 'React Native + TypeScript + Node.js + PostgreSQL'],
  ['Admin dashboard', 'React + TypeScript + Tailwind + REST API'],
  ['OJT management system', 'Laravel, or React + Node.js + PostgreSQL'],
  ['Face attendance system', 'ASP.NET Core + Python FastAPI + MySQL'],
  ['Warehouse management', 'React + Node.js + PostgreSQL'],
  ['POS system', 'React + Node.js + PostgreSQL'],
  ['Inventory system', 'Laravel or Node.js + PostgreSQL/MySQL'],
  ['AI application', 'Python + FastAPI + AI model/API'],
  ['Desktop software', 'Electron + React + TypeScript'],
  ['Enterprise software', 'C# + ASP.NET Core + SQL Server'],
  ['Real-time messaging', 'Node.js + Socket.IO + PostgreSQL/Redis'],
  ['Hotel management', 'React + Node.js + PostgreSQL'],
];

/** Curated head-to-head verdicts shown on the Compare page. */
export const HEAD_TO_HEAD: { a: string; b: string; verdict: string }[] = [
  { a: 'react', b: 'vue', verdict: 'Both are excellent. Choose React for the largest ecosystem, hiring pool and React Native reuse; choose Vue for a gentler learning curve and tidy single-file components, especially alongside Laravel.' },
  { a: 'react', b: 'angular', verdict: 'React is a flexible library you assemble; Angular is a complete, opinionated framework. Angular pays off for large enterprise teams that want enforced structure.' },
  { a: 'react', b: 'nextjs', verdict: 'Not competitors — Next.js is built on React. Use plain React (Vite) for logged-in dashboards; use Next.js when you need SEO, server rendering or a combined frontend + API.' },
  { a: 'postgresql', b: 'mysql', verdict: 'PostgreSQL has richer features (JSONB, full-text search, extensions, stricter constraints) and is the stronger default for complex systems. MySQL wins on hosting availability and the PHP/shared-hosting ecosystem.' },
  { a: 'postgresql', b: 'mongodb', verdict: 'Business records, orders and money belong in a relational database with transactions. Choose MongoDB when the data is genuinely document-shaped and the schema changes often. NoSQL is not automatically faster.' },
  { a: 'laravel', b: 'express', verdict: 'Laravel gives you auth, ORM, queues, mail and migrations out of the box — faster for conventional business apps. Express is minimal and flexible, and lets you share TypeScript across frontend and backend.' },
  { a: 'express', b: 'nestjs', verdict: 'Express for small services and fast starts; NestJS when multiple developers and many modules need a consistent structure (modules, DI, guards).' },
  { a: 'django', b: 'fastapi', verdict: 'Django for full web apps with admin, auth and ORM included. FastAPI for typed APIs and AI/ML inference services.' },
  { a: 'jwt', b: 'sessions', verdict: 'For browser-only apps on one domain, secure HTTP-only session cookies are simpler and easier to revoke. Use short-lived JWT access tokens + refresh tokens when mobile apps or third parties call the API.' },
  { a: 'rest', b: 'graphql', verdict: 'REST is simpler to cache, secure and debug — the right default. GraphQL helps when many different clients need different shapes of the same data.' },
  { a: 'react-native', b: 'flutter', verdict: 'React Native if you already know React and TypeScript and want code sharing with the web. Flutter for a pixel-consistent UI across platforms and strong performance.' },
  { a: 'electron', b: 'tauri', verdict: 'Electron is mature and fully JavaScript. Tauri produces much smaller, lighter apps but native features need Rust.' },
  { a: 'prisma', b: 'drizzle', verdict: 'Prisma has the friendliest schema and tooling; Drizzle stays closer to SQL with a lighter runtime. Both are type-safe.' },
  { a: 'docker', b: 'kubernetes', verdict: 'Not alternatives. Docker packages and runs containers; Kubernetes orchestrates many of them. Most small and medium projects need Docker (Compose) and no Kubernetes.' },
  { a: 'monolith', b: 'microservices', verdict: 'Start with a modular monolith. Microservices add networking, monitoring and data-consistency problems that only pay off with large teams and independent scaling needs.' },
  { a: 'tailwind', b: 'bootstrap', verdict: 'Tailwind for custom-designed products; Bootstrap for quick conventional business UIs and prototypes.' },
  { a: 'stripe', b: 'paymongo', verdict: 'For Philippine merchants, PayMongo (or Xendit) supports GCash, Maya and QR Ph; Stripe is the global default where it supports your business country.' },
  { a: 'vercel', b: 'hostinger', verdict: 'Vercel is the easiest way to deploy Next.js frontends but is serverless. A Hostinger VPS is cheap, always-on and runs anything — but you administer it.' },
];
