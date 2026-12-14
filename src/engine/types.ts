export type ProjectType = 'website' | 'ecommerce' | 'management' | 'pos' | 'inventory' | 'attendance' | 'ai' | 'custom';
export type Platform = 'web' | 'mobile' | 'desktop' | 'multi';
export type Ecosystem = 'ts' | 'php' | 'python' | 'csharp' | 'java' | 'go';
export type Scale = 'small' | 'medium' | 'large';
export type Hosting = 'shared' | 'vps' | 'paas' | 'cloud' | 'onprem';
export type Traffic = 'low' | 'moderate' | 'high' | 'very-high';
export type Team = 'solo' | 'small' | 'large';
export type Budget = 'minimal' | 'moderate' | 'flexible';
export type Region = 'ph' | 'sea' | 'global';
export type Feature =
  | 'rbac' | 'realtime' | 'payments' | 'maps' | 'ai' | 'face' | 'uploads' | 'offline'
  | 'notifications' | 'email' | 'sms' | 'search' | 'reports' | 'social-login' | 'multitenant' | 'audit';

export interface PlannerInput {
  name: string;
  description: string;
  projectType: ProjectType;
  platform: Platform;
  scale: Scale;
  features: Feature[];
  roles: string[];
  traffic: Traffic;
  region: Region;
  ecosystem: Ecosystem;
  hosting: Hosting;
  team: Team;
  budget: Budget;
}

export type Group =
  | 'Languages' | 'Frontend' | 'Mobile & Desktop' | 'Backend' | 'Data'
  | 'APIs & Integrations' | 'Security' | 'Hosting & Deployment' | 'Testing' | 'Tooling';

export interface Pick {
  group: Group;
  layer: string;
  techIds: string[];
  reason: string;
  alternatives?: string[];
}

export interface Warning {
  level: 'error' | 'warn' | 'info';
  title: string;
  detail: string;
}

export interface CostItem {
  item: string;
  min: number;
  max: number;
  note?: string;
  /** one-time or per-year items are shown separately from the monthly total */
  period?: 'month' | 'year' | 'once' | 'usage';
}

export interface Column {
  name: string;
  type: string;
  pk?: boolean;
  fk?: string;
  unique?: boolean;
  nullable?: boolean;
}
export interface Table {
  name: string;
  module: string;
  columns: Column[];
}

export interface Endpoint {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  purpose: string;
  access: string;
}

export interface Phase {
  name: string;
  weeks: number;
  tasks: string[];
}

export interface Blueprint {
  input: PlannerInput;
  summary: string;
  picks: Pick[];
  architecture: { style: string; patterns: string[]; description: string; components: string[] };
  warnings: Warning[];
  costs: CostItem[];
  tables: Table[];
  dbEngine: 'postgresql' | 'mysql' | 'sqlserver' | 'sqlite';
  endpoints: Endpoint[];
  security: { area: string; items: string[] }[];
  roadmap: Phase[];
}

// ── Option metadata for the planner UI ─────────────────────────
export const PROJECT_TYPES: { id: ProjectType; label: string; hint: string }[] = [
  { id: 'website', label: 'Business Website', hint: 'Company site, landing pages, CMS' },
  { id: 'ecommerce', label: 'E-Commerce System', hint: 'Catalog, cart, checkout, orders' },
  { id: 'management', label: 'Management / Information System', hint: 'Records, approvals, workflows' },
  { id: 'pos', label: 'Point of Sale (POS)', hint: 'Sales, receipts, shifts, branches' },
  { id: 'inventory', label: 'Inventory / Warehouse', hint: 'Stock, movements, suppliers, POs' },
  { id: 'attendance', label: 'Attendance / Tracking', hint: 'Clock-ins, schedules, leave, GPS' },
  { id: 'ai', label: 'AI-Powered Application', hint: 'Chat, RAG, analysis, automation' },
  { id: 'custom', label: 'Custom Software', hint: 'Something else entirely' },
];

export const PLATFORMS: { id: Platform; label: string; hint: string }[] = [
  { id: 'web', label: 'Web application', hint: 'Runs in the browser' },
  { id: 'mobile', label: 'Mobile (Android / iOS)', hint: 'App store apps' },
  { id: 'desktop', label: 'Desktop application', hint: 'Windows / macOS / Linux' },
  { id: 'multi', label: 'Multiple platforms', hint: 'Web + mobile on a shared API' },
];

export const SCALES: { id: Scale; label: string; hint: string }[] = [
  { id: 'small', label: 'Small', hint: 'Personal or small business' },
  { id: 'medium', label: 'Medium', hint: 'Multiple users, roles and modules' },
  { id: 'large', label: 'Large', hint: 'Enterprise or high-volume' },
];

export const FEATURES: { id: Feature; label: string }[] = [
  { id: 'rbac', label: 'User roles / RBAC' },
  { id: 'realtime', label: 'Real-time updates' },
  { id: 'payments', label: 'Online payments' },
  { id: 'maps', label: 'GPS / Maps' },
  { id: 'ai', label: 'AI integration' },
  { id: 'face', label: 'Face recognition' },
  { id: 'uploads', label: 'File uploads' },
  { id: 'offline', label: 'Offline functionality' },
  { id: 'notifications', label: 'Push notifications' },
  { id: 'email', label: 'Transactional email' },
  { id: 'sms', label: 'SMS messaging' },
  { id: 'search', label: 'Advanced search' },
  { id: 'reports', label: 'Reports & exports' },
  { id: 'social-login', label: 'Google / social login' },
  { id: 'multitenant', label: 'Multi-tenant (SaaS)' },
  { id: 'audit', label: 'Audit trail' },
];

export const TRAFFIC: { id: Traffic; label: string; hint: string }[] = [
  { id: 'low', label: 'Under 100', hint: 'concurrent users' },
  { id: 'moderate', label: '100 – 1,000', hint: 'concurrent users' },
  { id: 'high', label: '1,000 – 10,000', hint: 'concurrent users' },
  { id: 'very-high', label: '10,000+', hint: 'concurrent users' },
];

export const REGIONS: { id: Region; label: string }[] = [
  { id: 'ph', label: 'Philippines' },
  { id: 'sea', label: 'Southeast Asia' },
  { id: 'global', label: 'Global / other' },
];

export const ECOSYSTEMS: { id: Ecosystem; label: string }[] = [
  { id: 'ts', label: 'TypeScript / JavaScript' },
  { id: 'php', label: 'PHP' },
  { id: 'python', label: 'Python' },
  { id: 'csharp', label: 'C# / .NET' },
  { id: 'java', label: 'Java / Kotlin' },
  { id: 'go', label: 'Go' },
];

export const HOSTINGS: { id: Hosting; label: string; hint: string }[] = [
  { id: 'shared', label: 'Shared hosting', hint: 'Cheapest, PHP + MySQL' },
  { id: 'vps', label: 'Affordable VPS', hint: 'Full control, you administer' },
  { id: 'paas', label: 'Managed platform (PaaS)', hint: 'Vercel, Render, Railway' },
  { id: 'cloud', label: 'Enterprise cloud', hint: 'AWS, Azure, GCP' },
  { id: 'onprem', label: 'On-premise server', hint: "Client's own hardware" },
];

export const TEAMS: { id: Team; label: string }[] = [
  { id: 'solo', label: 'Solo developer' },
  { id: 'small', label: 'Small team (2–5)' },
  { id: 'large', label: 'Large team (6+)' },
];

export const BUDGETS: { id: Budget; label: string }[] = [
  { id: 'minimal', label: 'Minimal' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'flexible', label: 'Flexible' },
];

export const DEFAULT_ROLES: Record<ProjectType, string[]> = {
  website: ['Admin', 'Editor', 'Visitor'],
  ecommerce: ['Admin', 'Staff', 'Customer'],
  management: ['Admin', 'Manager', 'Staff'],
  pos: ['Owner', 'Manager', 'Cashier'],
  inventory: ['Admin', 'Warehouse Manager', 'Stock Clerk', 'Purchaser'],
  attendance: ['Admin', 'HR', 'Supervisor', 'Employee'],
  ai: ['Admin', 'User'],
  custom: ['Admin', 'User'],
};

export const DEFAULT_INPUT: PlannerInput = {
  name: 'My Project',
  description: '',
  projectType: 'ecommerce',
  platform: 'web',
  scale: 'medium',
  features: ['rbac', 'uploads', 'payments'],
  roles: DEFAULT_ROLES.ecommerce,
  traffic: 'moderate',
  region: 'ph',
  ecosystem: 'ts',
  hosting: 'vps',
  team: 'solo',
  budget: 'moderate',
};
