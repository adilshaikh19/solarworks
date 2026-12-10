export type DashboardData = {
  leads?: { byStatus: { status: string; count: number; value: number }[]; open: number; pipelineValue: number; newThisMonth: number };
  projects?: {
    byStatus: { status: string; count: number }[]; active: number;
    recent: { id: string; name: string; status: string; systemSize: string | null; contractValue: number }[];
  };
  money?: {
    invoiced: number; collected: number; outstanding: number; overdueCount: number; overdueAmount: number;
    collectedByMonth: { month: string; total: number }[];
  };
  stock?: { items: number; low: number; lowItems: { id: string; name: string; stock: number; reorder: number; unit: string }[] };
  tasks?: { open: number; overdue: number; upcoming: { id: string; title: string; priority: string; status: string; dueDate: string | null }[] };
  service?: { open: number; urgent: number };
};
