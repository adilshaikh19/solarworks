"use client";

import { useEffect, useState } from "react";
import { api } from "./api-client";

type Result<T> = { key: string; data?: T; error?: string };

/** GET any of our API URLs (null = skip); refetches when the URL changes or `refresh()` is called. Keeps old data while loading. */
export function useResource<T>(url: string | null) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const key = `${url}#${version}`;

  useEffect(() => {
    if (url === null) return; // nothing to load
    let cancelled = false;
    api<T>(url)
      .then((data) => !cancelled && setResult({ key, data }))
      .catch((e: Error) => !cancelled && setResult({ key, error: e.message }));
    return () => {
      cancelled = true;
    };
  }, [url, key]);

  return {
    data: result?.data,
    error: result?.key === key ? result.error : undefined,
    loading: url !== null && result?.key !== key,
    refresh: () => setVersion((v) => v + 1),
  };
}
