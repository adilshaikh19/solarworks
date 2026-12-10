"use client";

import { Download, FileText, Loader2, Trash2, UploadCloud } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ERPButton } from "@/components/common/erp-button";
import { FormAlert } from "@/components/form/form-alert";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn, formatDate } from "@/lib/utils";

export type FileItem = { id: string; name: string; size: number; createdAt: string };

type Props = {
  files: FileItem[];
  accept?: string;
  maxSizeLabel?: string;
  canUpload?: boolean;
  canDelete?: boolean;
  busy?: boolean;
  error?: string | null;
  onUpload: (file: File) => Promise<FileItem | void>;
  downloadHref: (file: FileItem) => string;
  onDelete?: (file: FileItem) => Promise<void>;
};

const formatSize = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.ceil(bytes / 1024))} KB`);

/** Reusable drag-and-drop upload zone + file list + post-upload action popup (Download / Delete). */
export function FileUploadZone({
  files,
  accept,
  maxSizeLabel = "10 MB",
  canUpload = false,
  canDelete = false,
  busy = false,
  error = null,
  onUpload,
  downloadHref,
  onDelete,
}: Props) {
  const [dragging, setDragging] = useState(false);
  const [activeFile, setActiveFile] = useState<FileItem | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file || busy) return;
    const uploaded = await onUpload(file);
    if (uploaded) setActiveFile(uploaded);
  }

  return (
    <div className="space-y-3.5">
      <FormAlert message={error} />

      {canUpload && (
        <label
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFile(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
            dragging ? "border-[#007aff] bg-blue-50/70" : "border-slate-300 bg-slate-50/60 hover:border-[#007aff]/60 hover:bg-blue-50/30",
            busy && "pointer-events-none opacity-60",
          )}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[#007aff]">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <UploadCloud className="h-5 w-5" />}
          </div>
          <p className="text-[13px] font-semibold text-slate-800">
            {busy ? "Uploading file..." : "Click to upload or drag & drop"}
          </p>
          <p className="text-[11px] text-slate-500">Max file size {maxSizeLabel}</p>
          <input
            type="file"
            accept={accept}
            disabled={busy}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              void handleFile(file);
            }}
          />
        </label>
      )}

      {files.length === 0 ? (
        <p className="py-2 text-center text-[12px] text-slate-400">No files uploaded yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {files.map((f) => (
            <li key={f.id}>
              <button
                type="button"
                onClick={() => setActiveFile(f)}
                className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText className="h-4 w-4 shrink-0 text-[#007aff]" />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-slate-800">{f.name}</p>
                    <p className="text-[11px] text-slate-400">
                      {formatSize(f.size)} · {formatDate(f.createdAt)}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-[#007aff]">Actions</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={activeFile !== null} onOpenChange={(open) => !open && setActiveFile(null)}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
              <FileText className="h-4 w-4 shrink-0 text-[#007aff]" />
              <span className="truncate">{activeFile?.name}</span>
            </DialogTitle>
            <DialogDescription className="text-[12px] text-slate-500">
              {activeFile ? `${formatSize(activeFile.size)} · Uploaded ${formatDate(activeFile.createdAt)}` : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2 flex-row gap-2 sm:justify-between">
            {canDelete && onDelete && activeFile ? (
              <ERPButton variant="danger" icon={Trash2} onClick={() => setConfirmDelete(true)} className="flex-1 sm:flex-none">
                Delete
              </ERPButton>
            ) : <span />}
            <div className="flex flex-1 gap-2 sm:flex-none">
              {activeFile && (
                <a
                  href={downloadHref(activeFile)}
                  download
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#007aff] px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-[#0069dc] sm:flex-none"
                >
                  <Download className="h-4 w-4" />
                  <span>Download</span>
                </a>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete file?"
        description={`Remove "${activeFile?.name}" permanently?`}
        confirmLabel="Delete"
        variant="danger"
        loading={busy}
        onConfirm={async () => {
          if (!activeFile || !onDelete) return;
          const target = activeFile;
          setConfirmDelete(false);
          setActiveFile(null);
          await onDelete(target);
        }}
      />
    </div>
  );
}
