import { recordRoutes } from "../contacts/routes";
import { customersService } from "./service";
import { createCustomerSchema, customersListQuerySchema, updateCustomerSchema } from "./validators";

export const customersRoutes = recordRoutes(customersService, {
  query: customersListQuerySchema,
  create: createCustomerSchema,
  update: updateCustomerSchema,
});
