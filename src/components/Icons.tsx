import type { LucideIcon } from 'lucide-react';
import {
  Archive, Bell, BookOpen, Bot, Box, Boxes, Building, Building2, CalendarRange, ChartColumn, CircleCheck, CircleX,
  Cloud, CloudLightning, CodeXml, Cog, Compass, Cookie, Cpu, CreditCard, Database, DatabaseZap, DoorOpen, FileCode,
  FileText, Filter, FlaskConical, FolderKanban, GitCompareArrows, Globe, HardDrive, Hash, History, Info, KeyRound,
  Layers, LayoutGrid, LayoutTemplate, Library, ListChecks, LogIn, Mail, MapPin, MessageSquare, Monitor, Network,
  Palette, Plug, Puzzle, Radio, Receipt, Rocket, ScanFace, Search, Server, ServerCog, Settings2, Shapes, Shield,
  ShieldCheck, SlidersHorizontal, Smartphone, Sparkles, Split, Syringe, Table2, Target, TriangleAlert, Upload, User,
  UserCheck, Users, Wallet, Warehouse, Webhook, WifiOff, Wrench, Zap, ShoppingCart, Smartphone as Phone, Lock,
} from 'lucide-react';
import { BRAND_ICONS } from '../data/brandIcons';
import { tech, type Category } from '../data/technologies';
import type { Feature, Hosting, Platform, ProjectType, Scale, Group } from '../engine/types';

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  language: CodeXml, frontend: LayoutTemplate, styling: Palette, backend: Server, orm: Layers, sql: Database,
  nosql: DatabaseZap, api: Plug, service: Puzzle, auth: ShieldCheck, mobile: Smartphone, desktop: Monitor,
  dbtool: Table2, storage: HardDrive, hosting: Cloud, server: ServerCog, devtool: Wrench, aitool: Sparkles,
  testing: FlaskConical, architecture: Boxes, specialized: Cpu,
};

/** Concepts and protocols have no logo — give each a meaningful glyph. */
const CONCEPT_ICONS: Record<string, LucideIcon> = {
  sessions: Cookie, saml: KeyRound, rbac: Users, abac: SlidersHorizontal, argon2: Hash, mfa: Lock,
  monolith: Box, 'modular-monolith': Boxes, mvc: LayoutGrid, layered: Layers, clean: Target, microservices: Network,
  serverless: CloudLightning, 'event-driven': Radio, cqrs: Split, ddd: Shapes, repository: Archive, 'service-layer': Cog,
  di: Syringe, sql: Database, 'api-gateway': DoorOpen, webhooks: Webhook, soap: FileCode, grpc: Zap, odata: Filter,
};

/** Brands no longer in Simple Icons get a coloured monogram instead. */
const MONOGRAMS: Record<string, [string, string]> = {
  aws: ['AWS', '#FF9900'], azure: ['Az', '#0078D4'], 'azure-blob': ['Az', '#0078D4'], s3: ['S3', '#569A31'],
  dynamodb: ['DDB', '#4053D6'], sqlserver: ['SQL', '#CC2927'], ssms: ['SQL', '#CC2927'], 'windows-server': ['Win', '#0078D4'],
  iis: ['IIS', '#0078D4'], vscode: ['VS', '#007ACC'], visualstudio: ['VS', '#5C2D91'], openai: ['AI', '#10A37F'],
  codex: ['AI', '#10A37F'], twilio: ['Tw', '#F22F46'], sendgrid: ['SG', '#1A82E2'], playwright: ['PW', '#2EAD33'],
  powershell: ['PS', '#5391FE'], paymongo: ['PM', '#24B47E'], onesignal: ['OS', '#E54B4D'], tableplus: ['TP', '#E8A33D'],
  insightface: ['IF', '#64748B'], llamaindex: ['LI', '#8B5CF6'],
};

function luminance(hex: string): number {
  const n = parseInt(hex, 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/**
 * A technology's icon on a soft tile. Brand logos keep their brand colour; near-black logos
 * (Next.js, GitHub, Vercel…) switch to the text colour in dark mode and near-white ones in light mode.
 */
export function TechIcon({ id, size = 20, tile = true }: { id: string; size?: number; tile?: boolean }) {
  const brand = BRAND_ICONS[id];
  const box = tile ? Math.round(size * 1.6) : size;
  const style = { width: box, height: box } as React.CSSProperties;

  if (brand) {
    const lum = luminance(brand.hex);
    const tone = lum < 0.04 ? 'tone-dark' : lum > 0.75 ? 'tone-light' : '';
    return (
      <span className={`ti ${tile ? 'ti-tile' : ''} ${tone}`} style={{ ...style, ['--brand' as string]: `#${brand.hex}` }} aria-hidden>
        <svg viewBox="0 0 24 24" width={size} height={size}><path d={brand.path} /></svg>
      </span>
    );
  }
  const mono = MONOGRAMS[id];
  if (mono) {
    return (
      <span className={`ti ti-mono ${tile ? 'ti-tile' : ''}`} style={{ ...style, ['--brand' as string]: mono[1], fontSize: size * (mono[0].length > 2 ? 0.5 : 0.62) }} aria-hidden>
        {mono[0]}
      </span>
    );
  }
  const Glyph = CONCEPT_ICONS[id] ?? CATEGORY_ICONS[tech(id).category];
  return (
    <span className={`ti ti-concept ${tile ? 'ti-tile' : ''}`} style={style} aria-hidden>
      <Glyph size={size * 0.9} strokeWidth={1.9} />
    </span>
  );
}

// ── UI icon sets ────────────────────────────────────────────────
export const PROJECT_ICONS: Record<ProjectType, LucideIcon> = {
  website: Globe, ecommerce: ShoppingCart, management: Building2, pos: Receipt,
  inventory: Warehouse, attendance: UserCheck, ai: Bot, custom: Puzzle,
};
export const PLATFORM_ICONS: Record<Platform, LucideIcon> = { web: Globe, mobile: Phone, desktop: Monitor, multi: Layers };
export const SCALE_ICONS: Record<Scale, LucideIcon> = { small: User, medium: Users, large: Building };
export const HOSTING_ICONS: Record<Hosting, LucideIcon> = { shared: Server, vps: HardDrive, paas: Rocket, cloud: Cloud, onprem: Building2 };
export const FEATURE_ICONS: Record<Feature, LucideIcon> = {
  rbac: ShieldCheck, realtime: Zap, payments: CreditCard, maps: MapPin, ai: Sparkles, face: ScanFace, uploads: Upload,
  offline: WifiOff, notifications: Bell, email: Mail, sms: MessageSquare, search: Search, reports: ChartColumn,
  'social-login': LogIn, multitenant: Building2, audit: History,
};
export const GROUP_ICONS: Record<Group, LucideIcon> = {
  Languages: CodeXml, Frontend: LayoutTemplate, 'Mobile & Desktop': Smartphone, Backend: Server, Data: Database,
  'APIs & Integrations': Plug, Security: Shield, 'Hosting & Deployment': Cloud, Testing: FlaskConical, Tooling: Wrench,
};
export const NAV_ICONS = { planner: Compass, library: Library, compare: GitCompareArrows, checklist: ListChecks, guide: BookOpen };
export const STEP_ICONS = [FolderKanban, ListChecks, Users, Settings2, FileText];
export const TAB_ICONS = { Stack: Layers, Architecture: Network, Database: Database, API: Plug, Security: Shield, Costs: Wallet, Roadmap: CalendarRange };
export const ALERT_ICONS = { error: CircleX, warn: TriangleAlert, info: Info, ok: CircleCheck };
