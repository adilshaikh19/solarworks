import { cn } from "@/lib/utils";

type Props = {
  currentPage?: number;
  totalPages?: number;
  rowsPerPage?: number;
  rowsPerPageOptions?: number[];
  totalRecords?: number;
  onPageChange?: (page: number) => void;
  onRowsPerPageChange?: (size: number) => void;
};

const navButton =
  "rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40";

/** Footer bar for tables: rows-per-page picker plus Prev/Next. */
export function Pagination({
  currentPage = 1,
  totalPages = 1,
  rowsPerPage = 20,
  rowsPerPageOptions = [20, 100, 500, 2500],
  totalRecords = 0,
  onPageChange,
  onRowsPerPageChange,
}: Props) {
  const start = totalRecords === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1;
  const end = Math.min(currentPage * rowsPerPage, totalRecords);

  return (
    <footer className="flex shrink-0 select-none items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3.5 py-2 sm:px-5 sm:py-2.5">
      <div className="hidden items-center gap-2 sm:flex">
        <span className="text-[12px] font-medium text-slate-500">Rows per page:</span>
        <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-white p-0.5">
          {rowsPerPageOptions.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => onRowsPerPageChange?.(size)}
              className={cn(
                "rounded px-2 py-0.5 text-[11px] font-medium transition-colors",
                rowsPerPage === size ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100",
              )}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-1 items-center justify-between gap-2.5 sm:flex-initial sm:justify-end sm:gap-3">
        <span className="text-[12px] font-medium text-slate-500">
          {totalRecords > 0 ? (
            <>
              <span className="sm:hidden">{start}–{end} of {totalRecords}</span>
              <span className="hidden sm:inline">{`Showing ${start}–${end} of ${totalRecords} (Page ${currentPage} of ${totalPages})`}</span>
            </>
          ) : (
            "0 records"
          )}
        </span>
        <div className="flex items-center gap-1">
          <button type="button" className={navButton} disabled={currentPage <= 1} onClick={() => onPageChange?.(currentPage - 1)}>
            Prev
          </button>
          <button
            type="button"
            className={navButton}
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange?.(currentPage + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </footer>
  );
}
