import { ne } from "drizzle-orm";
import { createRepository } from "@/core/crud/repository";
import { createRecordService } from "../contacts/record-service";
import { inList } from "../contacts/validators";
import { customers } from "./schema";
import type { CustomersListQuery } from "./validators";

export const customersRepo = createRepository(customers, {
  searchColumns: [customers.name, customers.email, customers.phone, customers.city],
  sortable: { name: customers.name, createdAt: customers.createdAt },
  defaultSort: customers.createdAt,
});

export const customersService = createRecordService({
  resource: "customers",
  entity: "customer",
  label: "Customer",
  repo: customersRepo,
  // Engineers and supervisors need every customer for field work; executives see their own.
  seesAll: (role) => role !== "sales_executive",
  filter: (q: CustomersListQuery) => (q.status?.length ? inList(customers.status, q.status) : ne(customers.status, "archived")),
});
