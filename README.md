# DevStack Architect

A planning tool for software projects. Describe what you're building and get a complete technical blueprint: recommended stack (with the reasoning and alternatives), architecture diagram, database schema with SQL, REST API plan, security checklist, cost estimate and development roadmap.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Everything runs in the browser. There's no backend; plans, checklist progress and comparisons are saved in `localStorage`.

## Features

| Area | What it does |
|---|---|
| **Planner** | 4-step wizard (project → features → users & traffic → environment) with a live stack preview |
| **Blueprint** | Stack · Architecture · Database · API · Security · Costs · Roadmap tabs |
| **Compatibility checker** | Flags bad combinations (e.g. Node on shared hosting, WebSockets on serverless, biometrics privacy) |
| **Database planner** | Tables per project type and feature, exported as PostgreSQL / MySQL / SQL Server / SQLite DDL or a Mermaid ERD |
| **API planner** | REST endpoints with role-based access, plus third-party integrations |
| **Budget estimator** | Monthly, yearly and one-time cost ranges in USD |
| **Export** | Markdown, Word (.doc), PDF (via print), copy to clipboard, save/import plan JSON |
| **Tech Library** | ~230 technologies with purpose, pros, cons and best-fit, searchable by category |
| **Compare** | Up to three technologies side by side, with curated verdicts for common match-ups |
| **Readiness checklist** | 40-item project preparation checklist |
| **Guide** | How the layers connect, common confusions, SDLC, HTTP reference, testing types, learning order |

## Project layout

```
src/
  data/technologies.ts   Technology catalog — single source of truth for every tech card
  data/guide.ts          Checklist, distinctions, SDLC, HTTP codes, head-to-head verdicts
  engine/types.ts        Planner input types and option lists
  engine/recommend.ts    Rules engine: stack picks, architecture, compatibility warnings
  engine/schema.ts       Database tables, SQL DDL / Mermaid generation, API endpoints
  engine/costs.ts        Cost estimator
  engine/plan.ts         Security checklist, roadmap, module names
  engine/export.ts       Markdown / Word export
  components/            React UI
```

### Extending

- **Add a technology:** add a `t(...)` entry in `src/data/technologies.ts`. It appears in the library and compare views straight away.
- **Change a recommendation:** edit the rule in `recommendPicks()` in `src/engine/recommend.ts`. Every pick includes a `reason`, so explain why.
- **Add a project type or feature:** extend the unions and option lists in `types.ts`, then handle the new value in `recommend.ts`, `schema.ts` (tables and endpoints) and `plan.ts`.

### Icons

Technology logos come from [Simple Icons](https://simpleicons.org) (CC0), and are mapped in `src/data/brandIcons.ts`. Brand logos are trademarks of their owners and are used here only to identify each technology. Brands that Simple Icons no longer carries (AWS, Azure, OpenAI, VS Code and others) show a coloured monogram. Concepts like RBAC or MVC use [Lucide](https://lucide.dev) icons, which are set up in `src/components/Icons.tsx`. When you add a technology, add its icon to `brandIcons.ts`. Without one, it falls back to its category icon.

Cost figures are rough planning ranges, not quotes. Check current provider pricing before you present them to a client.
