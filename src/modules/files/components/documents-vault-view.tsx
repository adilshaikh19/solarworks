"use client";

import { Download, FileSpreadsheet, FileText, FolderOpen, HardDrive, Image as ImageIcon, Plus, RefreshCw, SlidersHorizontal, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { DataTable, type Column } from "@/components/common/data-table";
import { ERPButton } from "@/components/common/erp-button";
import { FilterPanel } from "@/components/common/filter-panel";
import { FilterSheet } from "@/components/common/filter-sheet";
import { KpiStrip, type KpiItem } from "@/components/common/kpi-strip";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { StatusBadge } from "@/components/common/status-badge";
import { api } from "@/lib/api-client";
import { useDebounced } from "@/lib/use-debounced";
import { useList } from "@/lib/use-list";
import { cn, formatDate } from "@/lib/utils";
import type { VaultFileRow } from "../vault";
import { UploadVaultDrawer } from "./upload-vault-drawer";

type VaultSummary = { totalFiles: number; totalBytes: number; projectFiles: number; pdfAndImages: number };

const formatBytes = (b: number) => (b >= 1024 * 1024 ? `${(b / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

function FileIcon({ mime }: { mime: string }) {
  if (mime.startsWith("image/")) return <ImageIcon className="h-4 w-4 text-violet-600" />;
  if (mime.includes("excel") || mime.includes("spreadsheet") || mime === "text/csv") return <FileSpreadsheet className="h-4 w-4 text-emerald-600" />;
  return <FileText className="h-4 w-4 text-[#007aff]" />;
}

const recordHref = (type: string, id: string) =>
  type === "project" ? `/dashboard/projects/${id}?tab=documents` : `/dashboard/${type}s/${id}`;

/** Company-wide Documents Vault across Projects, Customers, and Leads. */
export function DocumentsVaultView({ canUpload }: { canUpload: boolean }) {
  const [search, setSearch] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<VaultFileRow | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);

  const { data, loading, error, refresh } = useList<VaultFileRow>("/api/files/vault", {
    search: useDebounced(search),
    ...values,
    page,
    pageSize,
  });

  const summary = (data as (typeof data & { summary?: VaultSummary }) | undefined)?.summary;
  const activeFilterCount = Object.values(values).filter(Boolean).length;

  const filterDefs = [
    { name: "entityType", label: "Module", options: [{ value: "project", label: "Projects" }, { value: "customer", label: "Customers" }, { value: "lead", label: "Leads" }] },
    { name: "kind", label: "File Type", options: [{ value: "pdf", label: "PDF" }, { value: "image", label: "Images" }, { value: "sheet", label: "Spreadsheets" }, { value: "doc", label: "Word Docs" }] },
  ];

  const columns: Column<VaultFileRow>[] = [
    {
      key: "name",
      header: "Document",
      render: (f) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100"><FileIcon mime={f.mimeType} /></div>
          <span className="max-w-[260px] truncate font-medium text-slate-900">{f.name}</span>
        </div>
      ),
    },
    {
      key: "record",
      header: "Linked Record",
      render: (f) => <Link href={recordHref(f.entityType, f.entityId)} className="font-medium text-[#007aff] hover:underline">{f.entityName}</Link>,
    },
    { key: "entityType", header: "Module", render: (f) => <StatusBadge status={f.entityType} /> },
    { key: "size", header: "Size", align: "right", render: (f) => <span className="tabular-nums text-slate-600">{formatBytes(f.size)}</span> },
    { key: "uploader", header: "Uploaded By", render: (f) => <span className="text-slate-600">{f.uploaderName}</span> },
    { key: "date", header: "Uploaded On", render: (f) => <span className="text-slate-500">{formatDate(f.createdAt)}</span> },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (f) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <a href={`/api/files/${f.id}`} download className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50" aria-label="Download">
            <Download className="h-3.5 w-3.5" />
          </a>
          {canUpload && (
            <button type="button" onClick={() => setDeleting(f)} className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-rose-600 hover:bg-rose-50" aria-label="Delete">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const kpis: KpiItem[] = [
    { label: "Total Documents", value: summary?.totalFiles ?? 0, hint: "All uploaded files", icon: FolderOpen, tone: "teal" },
    { label: "Storage Used", value: formatBytes(summary?.totalBytes ?? 0), hint: "Across workspace", icon: HardDrive, tone: "blue" },
    { label: "Project Docs", value: summary?.projectFiles ?? 0, hint: "Site, BOM & approvals", icon: FileText, tone: "green" },
    { label: "PDFs & Images", value: summary?.pdfAndImages ?? 0, hint: "Drawings & photos", icon: ImageIcon, tone: "violet" },
  ];

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusyDelete(true);
    try {
      await api(`/api/files/${deleting.id}`, { method: "DELETE" });
      setDeleting(null);
      refresh();
    } finally {
      setBusyDelete(false);
    }
  };

  return (
    <div className="-m-4 flex min-h-0 flex-1 flex-col overflow-hidden bg-white lg:-m-6">
      <div className="border-b border-slate-200 bg-[#f8fafc] p-3">
        <KpiStrip items={kpis} />
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterOpen((o) => !o)}
            className={cn(
              "hidden h-8.5 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors lg:inline-flex",
              filterOpen ? "border-[#007aff]/40 bg-blue-50 text-[#007aff]" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filter</span>
            {activeFilterCount > 0 && <span className="rounded-full bg-[#007aff] px-1.5 text-[10px] font-semibold text-white">{activeFilterCount}</span>}
          </button>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {activeFilterCount > 0 && <span className="rounded-full bg-[#007aff] px-1.5 text-[10px] font-semibold text-white">{activeFilterCount}</span>}
          </button>
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search documents..." />
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <ERPButton variant="secondary" icon={RefreshCw} loading={loading} onClick={refresh} aria-label="Refresh" />
          {canUpload && <ERPButton icon={Plus} onClick={() => setUploading(true)}>Upload Document</ERPButton>}
        </div>
      </div>

      {error && <p className="px-5 py-3 text-[13px] font-medium text-destructive">{error}</p>}

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <FilterPanel
          open={filterOpen}
          filters={filterDefs}
          values={values}
          onFilter={(name, v) => { setValues((s) => ({ ...s, [name]: v })); setPage(1); }}
          onClear={() => { setSearch(""); setValues({}); setPage(1); }}
        />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <DataTable
            selectable={false}
            loading={loading && !data}
            columns={columns}
            data={data?.items ?? []}
            mobileCard={(f) => (
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100"><FileIcon mime={f.mimeType} /></div>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-slate-900">{f.name}</p>
                      <Link href={recordHref(f.entityType, f.entityId)} className="text-[11.5px] text-[#007aff]">{f.entityName}</Link>
                    </div>
                  </div>
                  <a href={`/api/files/${f.id}`} download className="rounded-md border border-slate-200 p-1.5 text-slate-600"><Download className="h-3.5 w-3.5" /></a>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                  <span>{formatBytes(f.size)} · {f.uploaderName}</span>
                  <span>{formatDate(f.createdAt)}</span>
                </div>
              </div>
            )}
          />
          <Pagination
            currentPage={page}
            totalPages={data?.pageCount ?? 1}
            rowsPerPage={pageSize}
            rowsPerPageOptions={[20, 50, 100]}
            totalRecords={data?.total ?? 0}
            onPageChange={setPage}
            onRowsPerPageChange={(size) => { setPageSize(size); setPage(1); }}
          />
        </div>
      </div>

      <FilterSheet open={sheetOpen} onOpenChange={setSheetOpen} filters={filterDefs} values={values} onFilter={(n, v) => { setValues((s) => ({ ...s, [n]: v })); setPage(1); }} onClear={() => { setSearch(""); setValues({}); setPage(1); }} />
      {uploading && <UploadVaultDrawer onClose={() => setUploading(false)} onUploaded={refresh} />}
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.name ?? "document"}?`}
        description="This permanently removes the file from storage."
        confirmLabel="Delete"
        variant="danger"
        loading={busyDelete}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
