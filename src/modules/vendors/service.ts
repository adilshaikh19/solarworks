import { eq } from "drizzle-orm";
import { createRepository } from "@/core/crud/repository";
import { createSimpleService } from "@/core/crud/simple-service";
import { vendors } from "./schema";
import type { VendorsListQuery } from "./validators";

export const vendorsRepo = createRepository(vendors, {
  searchColumns: [vendors.name, vendors.contactPerson, vendors.city, vendors.categories],
  sortable: { name: vendors.name, createdAt: vendors.createdAt },
  defaultSort: vendors.createdAt,
});

export const vendorsService = createSimpleService({
  resource: "vendors",
  label: "Vendor",
  repo: vendorsRepo,
  filter: (q: VendorsListQuery) => (q.status ? eq(vendors.status, q.status) : undefined),
});
