import { Download } from "lucide-react";
import { ERPButton } from "./erp-button";

type Params = Record<string, string | number | undefined>;

/** Downloads the current list (same search and filters, every page) as a CSV file. */
export function ExportButton({ endpoint, params }: { endpoint: string; params?: Params }) {
  const query = new URLSearchParams(Object.entries({ ...params, format: "csv" }).filter(([k, v]) => v !== undefined && v !== "" && k !== "page" && k !== "pageSize").map(([k, v]) => [k, String(v)]));
  return (
    <a href={`${endpoint}?${query}`} download>
      <ERPButton variant="secondary" icon={Download} tabIndex={-1}>Export</ERPButton>
    </a>
  );
}
