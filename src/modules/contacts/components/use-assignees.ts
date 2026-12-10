"use client";

import { useResource } from "@/lib/use-resource";
import type { Option } from "../types";

export function useAssigneeOptions(): Option[] {
  const { data } = useResource<{ id: string; name: string }[]>("/api/assignees");
  return (data ?? []).map((u) => ({ value: u.id, label: u.name }));
}
