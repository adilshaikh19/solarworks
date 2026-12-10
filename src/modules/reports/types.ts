export type ReportTab = "sales" | "projects" | "finance" | "subsidy_loans" | "inventory" | "service";
export type ReportRange = "30d" | "90d" | "6m" | "ytd" | "all";

export type BucketRow = { label: string; count: number; value?: number };

export type SalesReport = {
  totalLeads: number;
  convertedLeads: number;
  conversionRate: number;
  pipelineValue: number;
  wonValue: number;
  proposalsTotal: number;
  proposalsAccepted: number;
  proposalValue: number;
  leadsByStatus: BucketRow[];
  leadsBySource: BucketRow[];
  proposalsByStatus: BucketRow[];
  byOwner: { name: string; total: number; converted: number; value: number }[];
};

export type ProjectsReport = {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  contractValue: number;
  totalKw: number;
  installationsTotal: number;
  installationsDone: number;
  tasksOpen: number;
  tasksOverdue: number;
  projectsByStatus: BucketRow[];
  installationsByStatus: BucketRow[];
  tasksByStatus: BucketRow[];
  recentProjects: { id: string; name: string; customer: string; status: string; systemSize: string | null; contractValue: number }[];
};

export type FinanceReport = {
  invoiced: number;
  collected: number;
  outstanding: number;
  overdueAmount: number;
  overdueCount: number;
  poCount: number;
  poSpend: number;
  invoicesByStatus: BucketRow[];
  paymentsByMethod: BucketRow[];
  monthlyCollections: { month: string; collected: number }[];
};

export type SubsidyLoanReport = {
  subsidyEligible: number;
  subsidyDisbursedCount: number;
  subsidyExpected: number;
  subsidyReceived: number;
  loanCases: number;
  loanSanctionedCount: number;
  loanAppliedAmount: number;
  loanDisbursedAmount: number;
  subsidyByStatus: BucketRow[];
  loanByStatus: BucketRow[];
  cases: { projectId: string; projectName: string; subsidyStatus: string; subsidyExpected: number; subsidyReceived: number; loanStatus: string; loanBank: string; loanDisbursed: number }[];
};

export type InventoryReport = {
  totalSkus: number;
  lowStock: number;
  outOfStock: number;
  stockValuation: number;
  activeVendors: number;
  byCategory: BucketRow[];
  lowStockItems: { id: string; sku: string; name: string; currentStock: number; reorderLevel: number; unit: string; valuation: number }[];
  topVendors: { id: string; name: string; poCount: number; totalSpend: number }[];
};

export type ServiceReport = {
  totalTickets: number;
  openTickets: number;
  completedTickets: number;
  resolutionRate: number;
  byStatus: BucketRow[];
  byCategory: BucketRow[];
  byPriority: BucketRow[];
};

export type ReportsPayload = {
  range: ReportRange;
  since: string | null;
  sales: SalesReport;
  projects: ProjectsReport;
  finance: FinanceReport;
  subsidyLoans: SubsidyLoanReport;
  inventory: InventoryReport;
  service: ServiceReport;
};
