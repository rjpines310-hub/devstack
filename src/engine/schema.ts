import type { Column, Endpoint, Table } from './types';
import type { Ctx } from './recommend';

/**
 * Column mini-DSL: "name type [flags]"
 *   types: pk | string | text | int | decimal | bool | timestamp | date | time | json | fk:table | enum(a|b)
 *   flags: unique | null
 */
function cols(spec: string): Column[] {
  return spec.split(',').map((raw) => {
    const [name, type, ...flags] = raw.trim().split(/\s+/);
    const c: Column = { name, type };
    if (type === 'pk') { c.pk = true; c.type = 'id'; }
    if (type.startsWith('fk:')) { c.fk = type.slice(3); c.type = 'ref'; }
    if (flags.includes('unique')) c.unique = true;
    if (flags.includes('null')) c.nullable = true;
    return c;
  });
}

const TS = 'created_at timestamp, updated_at timestamp';
const T = (name: string, module: string, spec: string, timestamps = true): Table =>
  ({ name, module, columns: cols(timestamps ? `${spec}, ${TS}` : spec) });

export function buildTables(c: Ctx): Table[] {
  const { i, has } = c;
  const tenant = has('multitenant') ? 'tenant_id fk:tenants, ' : '';
  const tables: Table[] = [];
  const add = (name: string, module: string, spec: string, timestamps = true) =>
    tables.push(T(name, module, `id pk, ${name === 'tenants' ? '' : tenant}${spec}`, timestamps));

  if (has('multitenant')) add('tenants', 'Identity & Access', 'name string, slug string unique, plan string, status enum(active|suspended)');
  add('users', 'Identity & Access', 'name string, email string unique, password_hash string null, email_verified_at timestamp null, status enum(active|disabled), last_login_at timestamp null');
  if (has('rbac') || i.roles.length > 1) {
    add('roles', 'Identity & Access', 'name string unique, description text null');
    add('permissions', 'Identity & Access', 'key string unique, description text null', false);
    tables.push(T('role_permissions', 'Identity & Access', 'role_id fk:roles, permission_id fk:permissions', false));
    tables.push(T('user_roles', 'Identity & Access', 'user_id fk:users, role_id fk:roles', false));
  }
  if (c.mobile || i.platform === 'multi') add('refresh_tokens', 'Identity & Access', 'user_id fk:users, token_hash string unique, expires_at timestamp, revoked_at timestamp null, device string null');
  else add('sessions', 'Identity & Access', 'user_id fk:users, token_hash string unique, ip string null, user_agent text null, expires_at timestamp');
  if (has('social-login')) add('oauth_accounts', 'Identity & Access', 'user_id fk:users, provider string, provider_user_id string, email string null');

  switch (i.projectType) {
    case 'website':
      add('pages', 'Content', 'title string, slug string unique, body text, seo_title string null, seo_description text null, published_at timestamp null');
      add('posts', 'Content', 'author_id fk:users, title string, slug string unique, excerpt text null, body text, published_at timestamp null');
      add('inquiries', 'Inquiries', 'name string, email string, phone string null, message text, status enum(new|replied|closed)');
      break;
    case 'ecommerce':
      add('customers', 'Customers', 'user_id fk:users, phone string null, default_address_id int null');
      add('addresses', 'Customers', 'customer_id fk:customers, line1 string, line2 string null, city string, province string, postal_code string, country string');
      add('categories', 'Catalog', 'parent_id int null, name string, slug string unique');
      add('products', 'Catalog', 'category_id fk:categories, name string, slug string unique, description text, price decimal, status enum(draft|active|archived)');
      add('product_variants', 'Catalog', 'product_id fk:products, sku string unique, name string, price decimal, stock int');
      add('product_images', 'Catalog', 'product_id fk:products, url string, alt string null, sort_order int');
      add('carts', 'Cart & Checkout', 'customer_id fk:customers null, session_key string null');
      add('cart_items', 'Cart & Checkout', 'cart_id fk:carts, variant_id fk:product_variants, quantity int');
      add('orders', 'Orders', 'customer_id fk:customers, order_number string unique, status enum(pending|paid|packed|shipped|delivered|cancelled|refunded), subtotal decimal, shipping_fee decimal, discount decimal, total decimal, shipping_address json');
      add('order_items', 'Orders', 'order_id fk:orders, variant_id fk:product_variants, name string, unit_price decimal, quantity int, line_total decimal');
      add('shipments', 'Orders', 'order_id fk:orders, courier string, tracking_number string null, status string, shipped_at timestamp null');
      add('coupons', 'Cart & Checkout', 'code string unique, type enum(percent|fixed), value decimal, starts_at timestamp null, ends_at timestamp null, usage_limit int null');
      add('reviews', 'Catalog', 'product_id fk:products, customer_id fk:customers, rating int, body text null, status enum(pending|approved|hidden)');
      break;
    case 'management':
      add('departments', 'Records', 'name string, head_user_id int null');
      add('employees', 'Records', 'user_id fk:users null, department_id fk:departments, employee_no string unique, first_name string, last_name string, position string, hired_at date');
      add('records', 'Records', 'type string, reference_no string unique, title string, data json, owner_id fk:users, status string');
      add('requests', 'Requests & Approvals', 'requester_id fk:users, type string, details json, status enum(draft|submitted|approved|rejected)');
      add('approvals', 'Requests & Approvals', 'request_id fk:requests, approver_id fk:users, step int, decision enum(pending|approved|rejected), remarks text null, decided_at timestamp null');
      add('documents', 'Documents', 'owner_id fk:users, record_id fk:records null, title string, file_id int null');
      break;
    case 'pos':
      add('branches', 'Branches', 'name string, address text, tin string null');
      add('registers', 'Shifts & Registers', 'branch_id fk:branches, name string, device_id string null');
      add('categories', 'Products', 'name string');
      add('products', 'Products', 'category_id fk:categories, sku string unique, barcode string null unique, name string, price decimal, cost decimal, track_stock bool');
      add('branch_stock', 'Products', 'branch_id fk:branches, product_id fk:products, quantity int');
      add('shifts', 'Shifts & Registers', 'register_id fk:registers, cashier_id fk:users, opened_at timestamp, closed_at timestamp null, opening_cash decimal, closing_cash decimal null');
      add('sales', 'Sales', 'shift_id fk:shifts, receipt_no string unique, subtotal decimal, discount decimal, tax decimal, total decimal, status enum(completed|voided|refunded), synced_at timestamp null');
      add('sale_items', 'Sales', 'sale_id fk:sales, product_id fk:products, name string, unit_price decimal, quantity int, line_total decimal');
      add('sale_payments', 'Sales', 'sale_id fk:sales, method enum(cash|card|gcash|maya|other), amount decimal, reference string null');
      add('discounts', 'Sales', 'name string, type enum(percent|fixed), value decimal, requires_approval bool');
      break;
    case 'inventory':
      add('warehouses', 'Warehouses', 'code string unique, name string, address text');
      add('locations', 'Warehouses', 'warehouse_id fk:warehouses, code string, type enum(bin|shelf|zone)');
      add('suppliers', 'Suppliers', 'name string, contact_name string null, email string null, phone string null');
      add('products', 'Products', 'sku string unique, barcode string null, name string, unit string, reorder_point int, cost decimal');
      add('stock_levels', 'Stock', 'product_id fk:products, location_id fk:locations, quantity int, reserved int');
      add('stock_movements', 'Stock', 'product_id fk:products, from_location_id int null, to_location_id int null, quantity int, type enum(receipt|issue|transfer|adjustment), reference string null, user_id fk:users');
      add('purchase_orders', 'Purchasing', 'supplier_id fk:suppliers, po_number string unique, status enum(draft|ordered|partial|received|cancelled), expected_at date null, total decimal');
      add('purchase_order_items', 'Purchasing', 'purchase_order_id fk:purchase_orders, product_id fk:products, quantity int, received_qty int, unit_cost decimal');
      break;
    case 'attendance':
      add('departments', 'Employees', 'name string');
      add('employees', 'Employees', 'user_id fk:users null, department_id fk:departments, employee_no string unique, first_name string, last_name string, position string');
      add('schedules', 'Schedules', 'name string, start_time time, end_time time, grace_minutes int, days string');
      add('employee_schedules', 'Schedules', 'employee_id fk:employees, schedule_id fk:schedules, effective_from date, effective_to date null');
      add('attendance_logs', 'Attendance Logs', `employee_id fk:employees, type enum(in|out|break_in|break_out), logged_at timestamp, method enum(face|qr|gps|manual|biometric), device_id string null${has('maps') ? ', latitude decimal null, longitude decimal null' : ''}${has('face') ? ', match_score decimal null' : ''}`);
      add('leave_requests', 'Leave', 'employee_id fk:employees, type string, start_date date, end_date date, reason text null, status enum(pending|approved|rejected), approver_id int null');
      if (has('maps')) add('geofences', 'Schedules', 'name string, latitude decimal, longitude decimal, radius_m int');
      break;
    case 'ai':
      add('conversations', 'Conversations', 'user_id fk:users, title string null, model string');
      add('messages', 'Conversations', 'conversation_id fk:conversations, role enum(user|assistant|tool), content text, tokens_in int null, tokens_out int null');
      add('kb_documents', 'Knowledge Base', 'owner_id fk:users, title string, source_url string null, file_id int null, status enum(pending|indexed|failed)');
      add('kb_chunks', 'Knowledge Base', `document_id fk:kb_documents, chunk_index int, content text, embedding ${c.dbId === 'postgresql' ? 'vector' : 'json'}`);
      add('usage_logs', 'Usage & Billing', 'user_id fk:users, model string, tokens_in int, tokens_out int, cost decimal');
      break;
    case 'custom':
      add('records', 'Records', 'owner_id fk:users, title string, data json, status string');
      break;
  }

  if (has('payments')) {
    const ref = i.projectType === 'ecommerce' ? 'order_id fk:orders' : 'reference string';
    add('payments', 'Payments', `${ref}, provider string, provider_payment_id string unique, method string, amount decimal, currency string, status enum(pending|paid|failed|refunded), paid_at timestamp null`);
    add('webhook_events', 'Payments', 'provider string, event_id string unique, type string, payload json, processed_at timestamp null');
  }
  if (has('uploads')) add('files', 'Files', 'owner_id fk:users, storage_key string unique, original_name string, mime_type string, size_bytes int, visibility enum(private|public)');
  if (has('face')) add('face_embeddings', 'Biometrics', `${i.projectType === 'attendance' ? 'employee_id fk:employees' : 'user_id fk:users'}, embedding ${c.dbId === 'postgresql' ? 'vector' : 'json'}, model_version string, consent_at timestamp`);
  if (has('maps') && i.projectType !== 'attendance') add('locations', 'Location', 'name string, address text null, latitude decimal, longitude decimal');
  if (has('notifications') || has('realtime')) add('notifications', 'Notifications', 'user_id fk:users, type string, title string, body text, data json null, read_at timestamp null');
  if (has('notifications')) add('device_tokens', 'Notifications', 'user_id fk:users, platform enum(android|ios|web), token string unique');
  if (has('reports')) add('report_jobs', 'Reports', 'requested_by fk:users, type string, params json, status enum(queued|running|done|failed), file_id int null');
  if (has('audit') || has('rbac') || has('payments') || c.big) add('audit_logs', 'Audit', 'user_id fk:users null, action string, entity string, entity_id string, changes json null, ip string null', false);
  // audit_logs only needs created_at
  const audit = tables.find((t) => t.name === 'audit_logs');
  if (audit) audit.columns.push({ name: 'created_at', type: 'timestamp' });
  return tables;
}

type Engine = 'postgresql' | 'mysql' | 'sqlserver' | 'sqlite';

function sqlType(col: Column, e: Engine): string {
  const t = col.type;
  if (col.pk) return { postgresql: 'BIGSERIAL', mysql: 'BIGINT UNSIGNED AUTO_INCREMENT', sqlserver: 'BIGINT IDENTITY(1,1)', sqlite: 'INTEGER' }[e];
  if (col.fk) return e === 'mysql' ? 'BIGINT UNSIGNED' : e === 'sqlite' ? 'INTEGER' : 'BIGINT';
  if (t.startsWith('enum(')) {
    const vals = t.slice(5, -1).split('|');
    if (e === 'mysql') return `ENUM(${vals.map((v) => `'${v}'`).join(', ')})`;
    return `VARCHAR(20) CHECK (${q(col.name, e)} IN (${vals.map((v) => `'${v}'`).join(', ')}))`;
  }
  const map: Record<string, Record<Engine, string>> = {
    string: { postgresql: 'VARCHAR(255)', mysql: 'VARCHAR(255)', sqlserver: 'NVARCHAR(255)', sqlite: 'TEXT' },
    text: { postgresql: 'TEXT', mysql: 'TEXT', sqlserver: 'NVARCHAR(MAX)', sqlite: 'TEXT' },
    int: { postgresql: 'INTEGER', mysql: 'INT', sqlserver: 'INT', sqlite: 'INTEGER' },
    decimal: { postgresql: 'NUMERIC(12,2)', mysql: 'DECIMAL(12,2)', sqlserver: 'DECIMAL(12,2)', sqlite: 'NUMERIC' },
    bool: { postgresql: 'BOOLEAN', mysql: 'TINYINT(1)', sqlserver: 'BIT', sqlite: 'INTEGER' },
    timestamp: { postgresql: 'TIMESTAMPTZ', mysql: 'DATETIME', sqlserver: 'DATETIME2', sqlite: 'TEXT' },
    date: { postgresql: 'DATE', mysql: 'DATE', sqlserver: 'DATE', sqlite: 'TEXT' },
    time: { postgresql: 'TIME', mysql: 'TIME', sqlserver: 'TIME', sqlite: 'TEXT' },
    json: { postgresql: 'JSONB', mysql: 'JSON', sqlserver: 'NVARCHAR(MAX)', sqlite: 'TEXT' },
    vector: { postgresql: 'VECTOR(1536)', mysql: 'JSON', sqlserver: 'NVARCHAR(MAX)', sqlite: 'BLOB' },
  };
  return map[t]?.[e] ?? t.toUpperCase();
}

const q = (n: string, e: Engine) => (e === 'mysql' ? `\`${n}\`` : e === 'sqlserver' ? `[${n}]` : `"${n}"`);

export function toDDL(tables: Table[], e: Engine): string {
  const out: string[] = [`-- Generated by DevStack Architect for ${e}`, '-- Starting point only: review types, indexes and constraints before production.', ''];
  if (e === 'postgresql' && tables.some((t) => t.columns.some((c) => c.type === 'vector'))) out.push('CREATE EXTENSION IF NOT EXISTS vector;', '');
  for (const t of tables) {
    const lines = t.columns.map((c) => {
      let s = `  ${q(c.name, e)} ${sqlType(c, e)}`;
      if (c.pk) s += ' PRIMARY KEY';
      if (!c.pk && !c.nullable) s += ' NOT NULL';
      if (c.unique) s += ' UNIQUE';
      if (c.name === 'created_at' || c.name === 'updated_at') s += e === 'sqlserver' ? ' DEFAULT SYSUTCDATETIME()' : e === 'sqlite' ? " DEFAULT (datetime('now'))" : ' DEFAULT CURRENT_TIMESTAMP';
      return s;
    });
    for (const c of t.columns.filter((c) => c.fk)) {
      lines.push(`  FOREIGN KEY (${q(c.name, e)}) REFERENCES ${q(c.fk!, e)}(${q('id', e)})`);
    }
    out.push(`CREATE TABLE ${q(t.name, e)} (\n${lines.join(',\n')}\n);`);
    for (const c of t.columns.filter((c) => c.fk)) out.push(`CREATE INDEX ${q(`idx_${t.name}_${c.name}`, e)} ON ${q(t.name, e)} (${q(c.name, e)});`);
    out.push('');
  }
  return out.join('\n');
}

/** Mermaid ER diagram text — renders on GitHub, Notion, many markdown tools. */
export function toMermaidER(tables: Table[]): string {
  const lines = ['erDiagram'];
  for (const t of tables) {
    for (const c of t.columns.filter((c) => c.fk)) lines.push(`  ${c.fk} ||--o{ ${t.name} : "${c.name}"`);
  }
  for (const t of tables) {
    lines.push(`  ${t.name} {`);
    for (const c of t.columns) lines.push(`    ${c.pk ? 'bigint' : c.fk ? 'bigint' : c.type.startsWith('enum') ? 'string' : c.type} ${c.name}${c.pk ? ' PK' : c.fk ? ' FK' : c.unique ? ' UK' : ''}`);
    lines.push('  }');
  }
  return lines.join('\n');
}

export function buildEndpoints(c: Ctx): Endpoint[] {
  const { i, has } = c;
  const admin = i.roles[0] ?? 'Admin';
  const staff = i.roles.slice(0, Math.max(1, i.roles.length - 1)).join(', ');
  const anyUser = 'Authenticated';
  const e: Endpoint[] = [];
  const add = (method: Endpoint['method'], path: string, purpose: string, access: string) => e.push({ method, path, purpose, access });
  const crud = (res: string, label: string, readAccess: string, writeAccess: string) => {
    add('GET', `/api/${res}`, `List ${label} (paginated, filterable)`, readAccess);
    add('GET', `/api/${res}/:id`, `Get one ${label.replace(/s$/, '')}`, readAccess);
    add('POST', `/api/${res}`, `Create ${label.replace(/s$/, '')}`, writeAccess);
    add('PATCH', `/api/${res}/:id`, `Update ${label.replace(/s$/, '')}`, writeAccess);
    add('DELETE', `/api/${res}/:id`, `Delete / archive ${label.replace(/s$/, '')}`, admin);
  };

  add('POST', '/api/auth/register', 'Create an account', 'Public');
  add('POST', '/api/auth/login', 'Log in (rate-limited)', 'Public');
  add('POST', '/api/auth/logout', 'End session / revoke token', anyUser);
  if (c.mobile || i.platform === 'multi') add('POST', '/api/auth/refresh', 'Rotate refresh token', 'Public (refresh token)');
  add('POST', '/api/auth/forgot-password', 'Send reset link', 'Public');
  add('POST', '/api/auth/reset-password', 'Set new password with token', 'Public');
  add('GET', '/api/me', 'Current user, roles and permissions', anyUser);
  if (has('social-login')) add('GET', '/api/auth/google/callback', 'OAuth callback', 'Public');
  if (has('rbac') || i.roles.length > 1) {
    crud('users', 'users', admin, admin);
    add('GET', '/api/roles', 'List roles and permissions', admin);
    add('PUT', '/api/roles/:id/permissions', 'Replace a role\'s permissions', admin);
  }

  switch (i.projectType) {
    case 'website':
      add('GET', '/api/pages/:slug', 'Public page content', 'Public');
      add('GET', '/api/posts', 'Published posts', 'Public');
      crud('posts', 'posts', staff, staff);
      add('POST', '/api/inquiries', 'Submit contact form (captcha + rate limit)', 'Public');
      add('GET', '/api/inquiries', 'List inquiries', staff);
      break;
    case 'ecommerce':
      add('GET', '/api/products', 'Browse catalog (search, filter, sort)', 'Public');
      add('GET', '/api/products/:slug', 'Product details with variants', 'Public');
      add('GET', '/api/categories', 'Category tree', 'Public');
      add('POST', '/api/admin/products', 'Create product', staff);
      add('PATCH', '/api/admin/products/:id', 'Update product / stock', staff);
      add('GET', '/api/cart', 'Current cart', 'Public (session)');
      add('POST', '/api/cart/items', 'Add item to cart', 'Public (session)');
      add('PATCH', '/api/cart/items/:id', 'Change quantity', 'Public (session)');
      add('DELETE', '/api/cart/items/:id', 'Remove item', 'Public (session)');
      add('POST', '/api/checkout', 'Validate cart, reserve stock, create order', 'Customer');
      add('GET', '/api/orders', 'My orders', 'Customer');
      add('GET', '/api/orders/:id', 'Order details and tracking', 'Customer');
      add('GET', '/api/admin/orders', 'All orders', staff);
      add('PATCH', '/api/admin/orders/:id/status', 'Update fulfilment status', staff);
      add('POST', '/api/products/:id/reviews', 'Review a purchased product', 'Customer');
      break;
    case 'management':
      crud('employees', 'employees', staff, admin);
      crud('records', 'records', anyUser, staff);
      add('POST', '/api/requests', 'Submit a request', anyUser);
      add('GET', '/api/requests', 'My / team requests', anyUser);
      add('POST', '/api/requests/:id/approve', 'Approve current step', staff);
      add('POST', '/api/requests/:id/reject', 'Reject with remarks', staff);
      break;
    case 'pos':
      add('GET', '/api/products', 'Product lookup by name / barcode', anyUser);
      crud('admin/products', 'products', staff, staff);
      add('POST', '/api/shifts/open', 'Open shift with starting cash', 'Cashier');
      add('POST', '/api/shifts/:id/close', 'Close shift, cash count (X/Z report)', 'Cashier');
      add('POST', '/api/sales', 'Record a sale (idempotency key)', 'Cashier');
      add('POST', '/api/sales/:id/void', 'Void sale (manager approval)', staff);
      add('POST', '/api/sales/:id/refund', 'Refund sale', staff);
      add('POST', '/api/sync/sales', 'Upload offline sales batch', 'Device');
      add('GET', '/api/reports/daily-sales', 'Daily sales by branch', staff);
      break;
    case 'inventory':
      crud('products', 'products', anyUser, staff);
      crud('warehouses', 'warehouses', anyUser, admin);
      add('GET', '/api/stock', 'Stock levels by product / location', anyUser);
      add('POST', '/api/stock/receipts', 'Receive goods', 'Stock Clerk');
      add('POST', '/api/stock/issues', 'Issue / pick goods', 'Stock Clerk');
      add('POST', '/api/stock/transfers', 'Transfer between locations', 'Stock Clerk');
      add('POST', '/api/stock/adjustments', 'Cycle-count adjustment', staff);
      crud('purchase-orders', 'purchase orders', staff, 'Purchaser');
      add('GET', '/api/reports/low-stock', 'Items below reorder point', staff);
      break;
    case 'attendance':
      crud('employees', 'employees', staff, admin);
      add('POST', '/api/attendance/clock-in', `Clock in${has('maps') ? ' (GPS geofence check)' : ''}${has('face') ? ' (face verified)' : ''}`, 'Employee');
      add('POST', '/api/attendance/clock-out', 'Clock out', 'Employee');
      add('GET', '/api/attendance', 'Attendance logs (filters: employee, date range)', staff);
      add('GET', '/api/attendance/me', 'My attendance history', 'Employee');
      crud('schedules', 'schedules', staff, 'HR');
      add('POST', '/api/leave-requests', 'File leave', 'Employee');
      add('POST', '/api/leave-requests/:id/decide', 'Approve / reject leave', 'Supervisor');
      add('GET', '/api/reports/timesheet', 'Timesheet / DTR export', 'HR');
      break;
    case 'ai':
      add('GET', '/api/conversations', 'My conversations', anyUser);
      add('POST', '/api/conversations', 'Start a conversation', anyUser);
      add('POST', '/api/conversations/:id/messages', 'Send message (streamed response)', anyUser);
      add('POST', '/api/kb/documents', 'Upload document for indexing', anyUser);
      add('GET', '/api/kb/documents', 'Knowledge-base documents', anyUser);
      add('GET', '/api/usage', 'Token usage and limits', anyUser);
      break;
    case 'custom':
      crud('records', 'records', anyUser, staff);
      break;
  }

  if (has('payments')) {
    add('POST', '/api/payments/intent', 'Create payment intent / checkout session', 'Customer');
    add('POST', `/api/webhooks/${i.region === 'global' ? 'stripe' : i.region === 'ph' ? 'paymongo' : 'xendit'}`, 'Payment provider webhook (verify signature, idempotent)', 'Provider (signed)');
  }
  if (has('uploads')) {
    add('POST', '/api/files/upload-url', 'Get a signed upload URL', anyUser);
    add('GET', '/api/files/:id', 'Get a signed download URL', anyUser);
  }
  if (has('face')) {
    add('POST', '/api/face/enroll', 'Enroll face (consent required)', 'HR');
    add('POST', '/internal/face/verify', 'AI service: compare probe vs embedding', 'Internal only');
  }
  if (has('notifications')) {
    add('POST', '/api/devices', 'Register push token', anyUser);
    add('GET', '/api/notifications', 'My notifications', anyUser);
    add('PATCH', '/api/notifications/:id/read', 'Mark as read', anyUser);
  }
  if (has('realtime')) add('GET', '/ws', 'WebSocket connection (authenticated)', anyUser);
  if (has('reports')) {
    add('POST', '/api/reports', 'Queue a report export (CSV/PDF/XLSX)', staff);
    add('GET', '/api/reports/:id', 'Report status and download', staff);
  }
  if (has('audit') || c.big) add('GET', '/api/audit-logs', 'Audit trail', admin);
  add('GET', '/api/health', 'Health check for uptime monitoring', 'Public');
  return e;
}
