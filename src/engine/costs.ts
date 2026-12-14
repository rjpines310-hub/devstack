import type { CostItem } from './types';
import type { Ctx } from './recommend';

/**
 * Rough monthly USD ranges. These are planning estimates, not quotes —
 * providers change prices often, so verify before presenting to a client.
 */
export function estimateCosts(c: Ctx): CostItem[] {
  const { i, has } = c;
  const s = i.scale === 'small' ? 0 : i.scale === 'medium' ? 1 : 2;
  const traffic = { low: 0, moderate: 1, high: 2, 'very-high': 3 }[i.traffic];
  const tier = Math.min(3, Math.max(s, traffic));
  const pick = <T,>(arr: T[]) => arr[Math.min(tier, arr.length - 1)];
  const items: CostItem[] = [];

  switch (i.hosting) {
    case 'shared':
      items.push({ item: 'Shared hosting', ...range(pick([[3, 10], [8, 20], [15, 30], [15, 30]])), note: 'Often billed yearly up front' });
      break;
    case 'vps':
      items.push({ item: 'VPS (app + database + Redis)', ...range(pick([[5, 15], [15, 40], [40, 120], [120, 400]])), note: tier >= 2 ? 'Likely 2+ servers: app and database separated' : 'One server with Docker Compose' });
      break;
    case 'paas':
      items.push({ item: 'App hosting (PaaS)', ...range(pick([[0, 20], [20, 80], [80, 300], [300, 1200]])) });
      items.push({ item: 'Managed PostgreSQL', ...range(pick([[0, 25], [25, 60], [60, 250], [250, 800]])) });
      break;
    case 'cloud':
      items.push({ item: 'Compute (containers / VMs)', ...range(pick([[20, 60], [80, 250], [250, 1000], [1000, 5000]])) });
      items.push({ item: 'Managed database', ...range(pick([[15, 50], [50, 200], [200, 800], [800, 3000]])) });
      items.push({ item: 'Networking, load balancer, egress', ...range(pick([[10, 30], [25, 80], [80, 300], [300, 1500]])) });
      break;
    case 'onprem':
      items.push({ item: 'Server hardware', min: 800, max: 4000, period: 'once', note: 'Client-owned; plus UPS and backup drive' });
      items.push({ item: 'Remote maintenance & backups', ...range([10, 50]) });
      break;
  }
  if (c.usesRedis && (i.hosting === 'paas' || i.hosting === 'cloud'))
    items.push({ item: 'Managed Redis', ...range(pick([[0, 15], [10, 30], [30, 150], [150, 600]])) });
  if (c.aiService)
    items.push({ item: 'AI service server (face recognition)', ...range(pick([[10, 40], [20, 80], [80, 300], [300, 1200]])), note: 'CPU inference; GPU instances cost far more' });

  items.push({ item: 'Domain name', min: 10, max: 20, period: 'year' });
  items.push({ item: "SSL certificate (Let's Encrypt)", min: 0, max: 0 });
  items.push({ item: 'CDN / DNS (Cloudflare)', ...range(tier >= 2 ? [0, 25] : [0, 0]) });
  items.push({ item: 'Error monitoring (Sentry)', ...range(tier >= 2 ? [26, 80] : [0, 26]) });
  items.push({ item: 'Backups / offsite storage', ...range(pick([[0, 5], [2, 10], [10, 40], [40, 150]])) });

  if (has('uploads') || i.projectType === 'ecommerce')
    items.push({ item: 'File / image storage', ...range(pick([[0, 5], [0, 25], [25, 100], [100, 400]])), note: 'Cloudinary free tier covers small catalogs' });
  if (has('email')) items.push({ item: 'Transactional email', ...range(pick([[0, 0], [0, 20], [20, 90], [90, 300]])) });
  if (has('sms')) items.push({ item: 'SMS', min: 0, max: 0, period: 'usage', note: '≈ $0.01–0.08 per message depending on country' });
  if (has('maps')) items.push(i.budget === 'minimal'
    ? { item: 'Map tiles', ...range(tier >= 2 ? [0, 50] : [0, 0]), note: 'Use a tile provider at volume' }
    : { item: 'Google Maps Platform', ...range(pick([[0, 0], [0, 50], [50, 300], [300, 1500]])), note: 'Monthly free usage credit, then per request' });
  if (has('ai') || i.projectType === 'ai')
    items.push({ item: 'AI model API usage', ...range(pick([[5, 50], [50, 300], [300, 2000], [2000, 10000]])), note: 'Depends heavily on tokens per request — cache and cap per user' });
  if (has('payments')) items.push({ item: 'Payment gateway fees', min: 0, max: 0, period: 'usage', note: i.region === 'ph' ? '≈ 2–3.5% per card/e-wallet transaction' : '≈ 2.9% + fixed fee per transaction' });
  if (has('notifications')) items.push({ item: 'Push notifications (FCM)', min: 0, max: 0 });
  if (c.mobile) {
    items.push({ item: 'Apple Developer Program', min: 99, max: 99, period: 'year' });
    items.push({ item: 'Google Play developer account', min: 25, max: 25, period: 'once' });
  }
  if (i.team !== 'solo') items.push({ item: 'GitHub team / CI minutes', ...range(i.team === 'large' ? [40, 150] : [0, 20]) });
  return items;
}

function range([min, max]: number[]): { min: number; max: number; period: 'month' } {
  return { min, max, period: 'month' };
}

export function costTotals(items: CostItem[]) {
  const monthly = items.filter((x) => (x.period ?? 'month') === 'month');
  const yearly = items.filter((x) => x.period === 'year');
  const once = items.filter((x) => x.period === 'once');
  const sum = (xs: CostItem[], k: 'min' | 'max') => xs.reduce((a, x) => a + x[k], 0);
  return {
    monthlyMin: sum(monthly, 'min') + sum(yearly, 'min') / 12,
    monthlyMax: sum(monthly, 'max') + sum(yearly, 'max') / 12,
    onceMin: sum(once, 'min'),
    onceMax: sum(once, 'max'),
  };
}
