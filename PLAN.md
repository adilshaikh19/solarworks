# Solar CRM v2 — Rebuild Plan

Goal: modern, open-source Solar CRM. Postgres, TypeScript, modular structure,
small files, DRY. No built-in AI — AI access comes later through an **MCP server**
that wraps the same service layer.

Old Mongo code stays only in the original `../solar-crm` folder (reference, never copied
over). This repo contains no legacy code.

## Principles

1. **Max ~200 lines per file** (enforced by ESLint `max-lines`).
2. **Modules own their feature**: `schema` → `repository` → `service` → `validators` → `components`.
3. **Thin edges**: API routes, pages and MCP tools only call services (10–20 lines).
4. **One validation source**: Zod schemas drive forms, API input and MCP tool definitions.
5. **Generic helpers over copy-paste**: CRUD/list/pagination helper, `DataTable`, `FormDialog`.
6. **Extra layers only where there is real logic** (invoices, stock, proposals). Plain CRUD stays small.
7. **Every row has `tenant_id`**; permissions via RBAC, checked in services.

## UI policy

The UI is **ported from the original app** (same design, same look), one module per phase, converted
to TypeScript and split into small files. Shared building blocks live in `src/components/common`
(`ERPButton`, `ERPSelect`, `DataTable`, `Pagination`, `StatusBadge`, `PageHeader`, `SearchInput`).
Not ported on purpose: the AI chat drawer. Branding comes from `src/config/site.ts`.
Sidebar items for unfinished modules show as "Coming soon"; flip `ready: true` in `nav-config.ts` when a module ships.

## Deferred UI from the old app

- Roles & Permissions matrix tab (editable, DB-backed roles) — after phase 3, needs a `roles` table
- Topbar search (global search), quick-create "+", notifications bell — with their modules
- Forgot password / email flows — needs SMTP, phase 7
- PWA manifest + Android (Capacitor) — phase 10

## Stack

Next.js (App Router) · TypeScript strict · PostgreSQL · Drizzle ORM + drizzle-kit migrations ·
Zod · Tailwind + shadcn/ui · Zustand (client state only) · Vitest · Capacitor (Android, kept).

## Target structure

```
src/
  app/                    routes only (pages + thin api routes)
  core/                   db, env, errors, tenant, rbac, auth, crud helpers, logger
  modules/<feature>/      schema.ts repository.ts service.ts validators.ts components/
  components/             shared UI (ui/, data-table, form-dialog, layout)
  mcp/                    (phase 9) MCP server adapter over services
  lib/                    tiny pure utils (format, dates, money)
drizzle/                  generated SQL migrations
```

## Phases

| # | Phase | Output |
|---|-------|--------|
| 1 ✅ | Foundation | TS strict, ESLint (max-lines), Drizzle + docker Postgres, env validation, `core/` (db, errors, tenant, rbac, crud helper), Vitest |
| 2 ✅ | Auth, tenants, users, RBAC | Login/register, roles & permissions, session, tenant settings |
| 3 ✅ | Leads & customers | Lead list/kanban, customers, activity log, communications, lead → customer conversion |
| 4 ✅ (core) | Projects & engineering | Projects (auto-created on lead convert), surveys/designs list pages. BOQ moves to phase 6 with inventory |
| 5 | Sales & money | Proposals, invoices, payments, print pages ✅ (core). Not yet: milestone-from-proposal, finance/payments page, gateway |
| 6 ✅ (core) | Supply chain | Vendors, inventory + stock movements, purchase orders with receiving, low-stock filter. Not yet: BOQ + inventory search in BOM, vendor-facing PO print, edit UI for draft POs |
| 7 ✅ (core) | Operations | Tasks, installation work orders (readiness gates + checklist), service requests. Not yet: notifications (needs an email provider), installer crew lists, project tabs for these |
| 8 ✅ (core) | Dashboard & analytics | Role-based home dashboard: KPI cards, collections chart, lead pipeline, projects, my tasks, low stock (dependency-free charts). Not yet: dedicated analytics pages, date-range filters |
| 9 | MCP server | Tools generated from service + Zod schemas, scoped token/OAuth auth |
| 10 | Open-source prep | LICENSE, README, docs, seed data, CI, secret scan, generic branding, Capacitor/Android re-setup with a neutral app id |

Each phase ends green: `pnpm typecheck && pnpm lint && pnpm test && pnpm build`.

## Carried over from phase 3

- Lead tabs done: site survey, design, documents (local disk, `UPLOAD_DIR`). Proposals: backend, tab and editor done. Print pages done: `/print/proposals/[id]` (old design, 16 pages in the full format, sections follow the editor toggles). Remaining: component datasheets tab (and its print pages), inventory search in BOM (phase 6), tenant settings for logo/stamp/signature (print slots stay empty until then), 7/3/2-page format variants beyond the compact switch, bank details live in the proposal company card for now.
- Survey photos per survey; project tabs not yet ported: Installation, Insurance, Materials, Procurement, Invoices, Loan, Tasks, Service, MNRE/subsidy (each lands with its phase); projects kanban board
- Public website lead capture API (needs a per-tenant key and rate limit) — phase 7
- CSV export and bulk archive on lists

## Decisions to revisit

- ~~Auth library~~ — decided: **Better Auth** (Drizzle adapter, UUID ids). Public sign-up is disabled; tenants register via `/api/register`, admins add users via `/api/users`.
- File storage: local disk behind `modules/files/storage.ts`; S3 adapter later.
- Removed on purpose: Gemini libs, `ai-*` routes, `AiChat` model, `lib/ai`.
- Payments gateway (Razorpay) stays optional behind an interface — phase 5.

## Leftovers pass (after phase 8)

Done: forgot/reset password (mail goes to the server log until a provider is wired in `core/mail.ts`), proposals list page, Finance (payments) page, tenant logo/stamp/signature (used on invoice, PO and proposal prints), PO draft edit + print page, project tabs (Tasks, Installation, Procurement, Invoices, Service), projects kanban (`StatusBoard`), CSV export on lists (`?format=csv`), bulk archive on leads/customers/projects, website lead-capture API (`POST /api/public/leads`, key in Settings, 20/min/key).

Also done: project tabs Materials (stock issued to a project), Insurance, Loan (EMI estimate), MNRE/Subsidy (checklist), stored per project in `project_admin`; BOQ module (project tab: draft→review→approved→issued, revisions, draft PO from approved BOQ with wastage), inventory picker in the proposal BOM, proposal datasheets (upload tab, one print page each).

Still open: proposal 7/3/2-page variants, survey photos, invoices from proposal milestones, PDF export (print-to-PDF only), notifications and a real mail provider, installer crew lists, analytics pages with date ranges, moving the leads kanban onto `StatusBoard`, phases 9-10.
