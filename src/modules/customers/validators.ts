import { z } from "zod";
import { contactFields, csvOf, recordListQuerySchema } from "../contacts/validators";
import { CUSTOMER_STATUSES } from "./constants";

export const createCustomerSchema = z.object({ ...contactFields, status: z.enum(CUSTOMER_STATUSES).optional() });
export const updateCustomerSchema = createCustomerSchema.partial();
export const customersListQuerySchema = recordListQuerySchema.extend({ status: csvOf(z.enum(CUSTOMER_STATUSES)) });

export type CustomersListQuery = z.infer<typeof customersListQuerySchema>;
