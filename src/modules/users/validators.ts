import { z } from "zod";
import { listQuerySchema } from "@/core/crud/pagination";

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email"));
export const passwordSchema = z.string().min(8, "Use at least 8 characters").max(128);
export const nameSchema = z.string().trim().min(2, "Enter a name").max(80);
export const roleSlugSchema = z.string().trim().min(2, "Select a role").max(50);
export const permissionsSchema = z.array(z.string().trim().min(1).max(60)).max(200).nullable().optional();

export const createUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  role: roleSlugSchema,
  phone: z.string().trim().max(20).optional(),
  department: z.string().trim().max(60).optional(),
  permissions: permissionsSchema,
});

export const updateUserSchema = createUserSchema
  .omit({ email: true, password: true })
  .partial()
  .extend({ isActive: z.boolean().optional() });

export const resetPasswordSchema = z.object({ password: passwordSchema });

/** User list: shared pagination/search plus role and status filters. */
export const usersListQuerySchema = listQuerySchema.extend({
  role: roleSlugSchema.optional(),
  status: z.enum(["active", "disabled"]).optional(),
});

export const roleInputSchema = z.object({
  name: z.string().trim().min(2, "Enter role name").max(60),
  grants: z.array(z.string().trim().min(1).max(60)).max(200),
});

export type UsersListQuery = z.infer<typeof usersListQuerySchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
