"use client";

import type { Page } from "@/core/crud/pagination";
import { useResource } from "./use-resource";

type Params = Record<string, string | number | undefined>;

/** Paginated list from our API; blank params are dropped from the query string. */
export function useList<T>(url: string, params: Params) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)]),
  ).toString();
  return useResource<Page<T>>(`${url}?${query}`);
}
