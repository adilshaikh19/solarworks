import {
  BarChart3, Banknote, CheckSquare, ClipboardList, Database, DollarSign, FileText, FolderOpen,
  Hammer, LayoutDashboard, MapPin, Package, ReceiptText, Settings, ShieldCheck, ShoppingCart,
  Truck, UserCircle, Users, Wrench, type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** RBAC resource: hidden when the role cannot read it. */
  resource?: string;
  adminOnly?: boolean;
  exact?: boolean;
  /** false => shown dimmed as "Coming soon" until the module ships. */
  ready?: boolean;
};

export type NavSection = { category?: string; items: NavItem[] };

const HOME: NavItem = { label: "Home", href: "/dashboard", icon: LayoutDashboard, exact: true, ready: true };
const LEADS: NavItem = { label: "Leads", href: "/dashboard/leads", icon: UserCircle, resource: "leads", ready: true };
const SURVEYS: NavItem = { label: "Site Surveys", href: "/dashboard/surveys", icon: MapPin, resource: "surveys", ready: true };
const PROPOSALS: NavItem = { label: "Proposals", href: "/dashboard/proposals", icon: FileText, resource: "proposals", ready: true };
const CUSTOMERS: NavItem = { label: "Customers", href: "/dashboard/customers", icon: Users, resource: "customers", ready: true };
const PROJECTS: NavItem = { label: "Projects", href: "/dashboard/projects", icon: ClipboardList, resource: "projects", ready: true };
const TASKS: NavItem = { label: "Tasks", href: "/dashboard/tasks", icon: CheckSquare, resource: "tasks", ready: true };
const INSTALLS: NavItem = { label: "Installations", href: "/dashboard/installations", icon: Hammer, resource: "installations", ready: true };
const SERVICE: NavItem = { label: "Service & AMC", href: "/dashboard/service", icon: Wrench, resource: "service_requests", ready: true };
const INVENTORY: NavItem = { label: "Inventory", href: "/dashboard/inventory", icon: Package, resource: "inventory", ready: true };
const PO: NavItem = { label: "Purchase Orders", href: "/dashboard/purchase-orders", icon: ShoppingCart, resource: "purchase_orders", ready: true };
const VENDORS: NavItem = { label: "Vendors", href: "/dashboard/vendors", icon: Truck, resource: "vendors", ready: true };
const INVOICES: NavItem = { label: "Invoices", href: "/dashboard/invoices", icon: ReceiptText, resource: "invoices", ready: true };
const FINANCE: NavItem = { label: "Payments & Finance", href: "/dashboard/finance", icon: DollarSign, resource: "payments", ready: true };
const LOANS: NavItem = { label: "Loans & Financing", href: "/dashboard/loans", icon: Banknote, resource: "payments", ready: true };
const MASTERS: NavItem = { label: "Masters", href: "/dashboard/masters", icon: Database, adminOnly: true, ready: true };
const USERS: NavItem = { label: "User Management", href: "/dashboard/users", icon: Users, adminOnly: true, ready: true };
const SETTINGS: NavItem = { label: "Settings", href: "/dashboard/settings", icon: Settings, adminOnly: true, ready: true };

/** Flow-wise Solar EPC navigation sections for the expanded sidebar. */
export const NAV_SECTIONS: NavSection[] = [
  { items: [HOME] },
  { category: "Pre-Sales & CRM", items: [LEADS, SURVEYS, PROPOSALS, CUSTOMERS] },
  {
    category: "Project Execution",
    items: [
      PROJECTS, TASKS, INSTALLS, SERVICE,
      { label: "Subsidy Tracker", href: "/dashboard/subsidy-tracker", icon: ShieldCheck, resource: "projects", ready: true },
    ],
  },
  { category: "Supply & Inventory", items: [INVENTORY, PO, VENDORS] },
  { category: "Billing & Finance", items: [INVOICES, FINANCE, LOANS] },
  {
    category: "Admin & Reports",
    items: [
      MASTERS, USERS, SETTINGS,
      { label: "Reports", href: "/dashboard/reports", icon: BarChart3, resource: "analytics", ready: true },
      { label: "Documents Vault", href: "/dashboard/documents", icon: FolderOpen, resource: "projects", ready: true },
    ],
  },
];

/** Key modules pinned to the collapsed icon rail. */
export const PRIMARY_NAV: NavItem[] = [HOME, LEADS, SURVEYS, PROPOSALS, CUSTOMERS, PROJECTS, TASKS, INSTALLS, INVOICES, FINANCE, INVENTORY];

/** Overflow modules shown inside the collapsed rail's "More" flyout. */
export const EXTENDED_NAV: { category: string; items: NavItem[] }[] = [
  { category: "Execution & Supply", items: [SERVICE, PO, VENDORS, LOANS, { label: "Subsidy Tracker", href: "/dashboard/subsidy-tracker", icon: ShieldCheck, resource: "projects", ready: true }, { label: "Documents Vault", href: "/dashboard/documents", icon: FolderOpen, resource: "projects", ready: true }] },
  { category: "Administration", items: [MASTERS, USERS, SETTINGS, { label: "Reports", href: "/dashboard/reports", icon: BarChart3, resource: "analytics", ready: true }] },
];
