"use client";

import { useState, type FormEvent } from "react";

/**
 * Shared form plumbing: collects FormData into a plain object, tracks
 * pending/error state and shows the thrown message. Every form uses this.
 */
export function useSubmit(action: (values: Record<string, string>, form: HTMLFormElement) => Promise<void>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setPending(true);
    setError(null);
    try {
      const entries = Object.fromEntries(new FormData(form)) as Record<string, string>;
      await action(entries, form);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setPending(false);
    }
  }

  return { submit, pending, error };
}
