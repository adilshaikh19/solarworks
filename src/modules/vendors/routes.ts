import { simpleRoutes } from "@/core/crud/simple-routes";
import { vendorsService } from "./service";
import { createVendorSchema, updateVendorSchema, vendorsListQuerySchema } from "./validators";

export const vendorsRoutes = simpleRoutes(vendorsService, { query: vendorsListQuerySchema, create: createVendorSchema, update: updateVendorSchema });
