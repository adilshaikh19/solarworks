import { WORK_KINDS } from "@/modules/work/constants";
import type { Action } from "../rbac/roles";

/** Which work tabs a role may see/edit; passed from detail pages to the client. */
export function workAccess(may: (action: Action, on: string) => boolean) {
  const of = (kind: string) => ({ read: may("read", kind), create: may("create", kind), update: may("update", kind) });
  const kinds = [...WORK_KINDS, "proposals"] as const;
  return Object.fromEntries(kinds.map((k) => [k, of(k)])) as Record<(typeof kinds)[number], ReturnType<typeof of>>;
}
