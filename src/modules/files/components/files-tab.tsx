"use client";

import { useState } from "react";
import { FileUploadZone, type FileItem } from "@/components/common/file-upload-zone";
import { api } from "@/lib/api-client";
import { useResource } from "@/lib/use-resource";
import type { Parent } from "../../work/validators";
import { ALLOWED_TYPES } from "../constants";

type Props = { parent: Parent; canUpdate: boolean; onChanged: () => void };

const ACCEPT = Object.keys(ALLOWED_TYPES).map((ext) => `.${ext}`).join(",");

export function FilesTab({ parent, canUpdate, onChanged }: Props) {
  const url = `/api/files?${new URLSearchParams(parent)}`;
  const { data, refresh } = useResource<FileItem[]>(url);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File): Promise<FileItem | undefined> {
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch(url, { method: "POST", body });
      const json = (await res.json().catch(() => null)) as { data?: FileItem; error?: { message: string } } | null;
      if (!res.ok) throw new Error(json?.error?.message ?? "Upload failed");
      refresh();
      onChanged();
      return json?.data;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
      return undefined;
    } finally {
      setBusy(false);
    }
  }

  async function remove(file: FileItem) {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/files/${file.id}`, { method: "DELETE" });
      refresh();
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-5">
      <h2 className="text-[14px] font-semibold text-slate-900">Documents & Photos</h2>
      <FileUploadZone
        files={data ?? []}
        accept={ACCEPT}
        canUpload={canUpdate}
        canDelete={canUpdate}
        busy={busy}
        error={error}
        onUpload={upload}
        downloadHref={(f) => `/api/files/${f.id}`}
        onDelete={remove}
      />
    </section>
  );
}
