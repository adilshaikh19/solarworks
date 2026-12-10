import { createRepository } from "@/core/crud/repository";
import { users } from "./schema";

export const usersRepo = createRepository(users, {
  searchColumns: [users.name, users.email],
  sortable: { name: users.name, email: users.email, role: users.role, createdAt: users.createdAt },
  defaultSort: users.createdAt,
});
