"use client";

import { useResource } from "@/lib/use-resource";
import type { Option } from "../../contacts/types";

/** Customers to pick from when creating a project (first 100, newest first). */
export function useCustomerOptions(): Option[] {
  const { data } = useResource<{ items: { id: string; name: string }[] }>("/api/customers?pageSize=100");
  return (data?.items ?? []).map((c) => ({ value: c.id, label: c.name }));
}
