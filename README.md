<div align="center">

<img src="public/logo.webp" alt="SolarWorks Logo" width="88" height="88" />

# SolarWorks

**Open-source Solar EPC CRM, Project Execution & Finance Platform**

Manage your entire solar business from first lead to net-metering, subsidy disbursement, billing, and AMC — all in one modern workspace.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle_ORM-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://orm.drizzle.team/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)](LICENSE)

[Features](#-core-modules) · [Tech Stack](#-tech-stack) · [Quick Start](#-quick-start) · [Environment](#-environment-variables) · [Contributing](#-contributing)

</div>

---

<!-- 📸 SCREENSHOT PLACEHOLDER: Replace with your main dashboard hero screenshot -->
<div align="center">
  <!-- <img src="docs/images/dashboard-preview.png" alt="SolarWorks Dashboard Preview" width="100%" /> -->
  <p><em>[ Hero Screenshot Placeholder — Add <code>docs/images/dashboard-preview.png</code> ]</em></p>
</div>

---

## ✨ Why SolarWorks?

Most generic CRMs fall short for Solar EPC companies because they stop at lead tracking. **SolarWorks** is built specifically for residential, commercial, and industrial solar workflows — connecting **Site Surveys**, **Custom Proposals & BOM**, **BOQ & Stock Issuance**, **Installation Readiness Checklists**, **PM Surya Ghar Subsidy & Bank Loans**, **GST Invoicing**, and **Post-Install AMC**.

- **Multi-Tenant Ready:** Isolated tenant workspaces with first-signup **Super Admin** protection.
- **Granular RBAC:** Built-in roles (`Admin`, `Sales Manager`, `Sales Executive`, `Engineer`, `Supervisor`, `Installer`, `Customer`) plus custom roles and per-user module permissions.
- **Mobile-First Field Experience:** Responsive touch cards, bottom drawers, and checklists designed for site engineers and installers.
- **Zero-Vendor-Lock-In:** Self-host anywhere with Node.js + PostgreSQL. Local file storage and pluggable email delivery out of the box.

---

## 🧩 Core Modules

### 1. Pre-Sales & CRM
- **Leads Pipeline:** Kanban & list views, source tracking, priority & owner assignment, dedicated **Communication** (Notes, Calls, WhatsApp, Email, Meetings) and **Activity Log** tabs, and 1-click **Convert to Customer**.
- **Site Surveys:** Capture roof dimensions, shading, electrical details, and site photos linked to leads/customers.
- **Proposal Builder:** Dynamic solar quotation engine with kW pricing, GST calculation, central/state/MSME subsidies, ROI & payback metrics, BOM, milestones, and printable PDF proposals.
- **Customers:** Unified customer profile linking active projects, proposals, surveys, and documents.

### 2. Project Execution & Field Ops
- **Projects Workspace:** Side-navigated project hub covering **Overview**, **BOQ**, **Procurement & Stock**, **Installation**, **Subsidy**, **Loan**, **Insurance**, **Billing & Payments**, **Service**, and **Documents**.
- **BOQ & Stock Issuance:** Track material requirements vs. issued stock and purchase orders without over-issuing.
- **Installation Readiness & Checklists:** Pre-installation readiness gates (`Permit`, `Material`, `Payment`, `Site`, `Safety`) and customizable site checklists.
- **Tasks & Service / AMC:** Task tracking with overdue alerts and post-commissioning service tickets.
- **Subsidy Tracker & Loans:** Dedicated trackers for PM Surya Ghar / MNRE subsidy claims and customer loan processing.

<!-- 📸 SCREENSHOT PLACEHOLDER: Add module screenshots below -->
| Lead & Proposal Builder | Project Execution & BOQ | Reports & Analytics |
| :---: | :---: | :---: |
| *`[ Screenshot 1 ]`* | *`[ Screenshot 2 ]`* | *`[ Screenshot 3 ]`* |

### 3. Supply Chain & Inventory
- **Inventory Catalog:** SKU management, stock valuation, reorder alerts, stock-in/out movement ledger, and preferred vendor mapping.
- **Purchase Orders & Vendors:** Create POs linked to projects, track deliveries, and manage vendor directories.

### 4. Billing, Reports & Documents
- **GST Invoicing & Payments:** Configurable CGST+SGST / IGST invoices, milestone billing, partial/full payment receipts, and printable tax invoices.
- **Reports & Analytics:** Dedicated **Reports** module covering Sales & Pipeline, Projects & Tasks, Finance & Billing, Subsidy & Loans, Inventory & Vendors, and Service & AMC — with **1-click CSV export**.
- **Documents Vault:** Centralized searchable file vault across Projects, Customers, and Leads.

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router) + React 19 + TypeScript |
| **Styling & UI** | Tailwind CSS v4, shadcn/ui, Base UI, Lucide Icons |
| **Database & ORM** | PostgreSQL + Drizzle ORM |
| **Authentication** | Better Auth (Email/Password, Sessions, Password Reset) |
| **Validation** | Zod v4 |
| **Testing** | Vitest + ESLint + TypeScript (`pnpm check`) |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 20+
- **pnpm** (`corepack enable`)
- **PostgreSQL** 15+

### 1. Clone & Install
```bash
git clone https://github.com/adilshaikh19/solarworks.git
cd solarworks
pnpm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and update your database URL and auth secret:
```bash
cp .env.example .env
```

Generate a secure `BETTER_AUTH_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Run Database Migrations
Make sure your PostgreSQL database exists (e.g., `createdb solar_crm`), then run:
```bash
pnpm db:migrate
```

### 4. Start the App
```bash
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000) and register your company workspace — the first registered user automatically becomes the protected **Super Admin**.

### Production Build
```bash
pnpm build
pnpm start
```

---

## 🔐 Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (`postgres://user:pass@localhost:5432/solar_crm`) |
| `BETTER_AUTH_SECRET` | Yes | Random 32+ character secret for signing sessions |
| `BETTER_AUTH_URL` | Yes | Public app URL (default: `http://localhost:3000`) |
| `UPLOAD_DIR` | No | Directory for uploaded documents (default: `./uploads`) |
| `RESEND_API_KEY` | No | Resend API key for sending password reset emails |
| `MAIL_FROM` | No | Sender address (e.g. `SolarWorks <noreply@yourdomain.com>`) |
| `MAIL_WEBHOOK_URL` | No | Optional custom webhook URL for outgoing emails (if not using Resend) |

> **Note:** If neither `RESEND_API_KEY` nor `MAIL_WEBHOOK_URL` is configured, password reset links are printed directly to the server console for local development.

---

## 🧪 Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start development server |
| `pnpm build` | Build production bundle |
| `pnpm check` | Run TypeScript (`tsc --noEmit`), ESLint, and Vitest suite |
| `pnpm db:generate` | Generate Drizzle migrations from schema changes |
| `pnpm db:migrate` | Apply pending database migrations |
| `pnpm db:studio` | Open Drizzle Studio database browser |

---

## 🤝 Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feat/amazing-feature`)
3. Run checks before committing (`pnpm check`)
4. Commit your changes and open a Pull Request

---

## 📄 License

Distributed under the **MIT License**. See `package.json` for details.
