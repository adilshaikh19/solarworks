"use client";

import { useResource } from "@/lib/use-resource";
import type { Option } from "../contacts/types";

/** Projects to pick from in task / work order / ticket forms (first 100). */
export function useProjectOptions(): Option[] {
  const { data } = useResource<{ items: { id: string; name: string }[] }>("/api/projects?pageSize=100");
  return (data?.items ?? []).map((p) => ({ value: p.id, label: p.name }));
}
