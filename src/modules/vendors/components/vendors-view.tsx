"use client";

import { Truck } from "lucide-react";
import { useState } from "react";
import type { Column } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { toOptions } from "@/lib/format";
import { RecordFormDialog } from "@/modules/contacts/components/record-form-dialog";
import { RecordsView } from "@/modules/contacts/components/records-view";
import type { FieldDef } from "@/modules/contacts/types";
import { VENDOR_STATUSES } from "../schema";
import { VendorMobileCard, type Vendor } from "./vendor-mobile-card";

const STATUS = toOptions(VENDOR_STATUSES);

const FIELDS: FieldDef[] = [
  { name: "name", label: "Vendor Name", required: true },
  { name: "contactPerson", label: "Contact Person" },
  { name: "phone", label: "Phone", type: "tel" },
  { name: "email", label: "Email", type: "email" },
  { name: "state", label: "State", masterCategory: "state" },
  { name: "city", label: "City", masterCategory: "city", masterParentField: "state" },
  { name: "address", label: "Address", type: "textarea" },
  { name: "gstNumber", label: "GST Number" },
  { name: "categories", label: "Categories (comma separated)" },
  { name: "paymentTermsDays", label: "Payment Terms (days)", type: "number" },
  { name: "leadTimeDays", label: "Lead Time (days)", type: "number" },
  { name: "rating", label: "Rating (0-5)", type: "number" },
  { name: "status", label: "Status", options: STATUS },
  { name: "notes", label: "Notes", type: "textarea" },
];

const COLUMNS: Column<Vendor>[] = [
  {
    key: "name",
    header: "Vendor",
    render: (v) => (
      <div className="flex flex-col">
        <span className="font-semibold text-slate-900">{v.name}</span>
        <span className="text-[11px] text-slate-500">{v.categories || "--"}</span>
      </div>
    ),
  },
  {
    key: "contact",
    header: "Contact",
    render: (v) => (
      <div className="flex flex-col">
        <span className="text-slate-800">{v.contactPerson || "--"}</span>
        <span className="text-[11px] text-slate-500">{[v.phone, v.email].filter(Boolean).join(" • ")}</span>
      </div>
    ),
  },
  { key: "city", header: "City", render: (v) => v.city || "--" },
  { key: "terms", header: "Terms / Lead", render: (v) => `${v.paymentTermsDays}d / ${v.leadTimeDays}d` },
  { key: "rating", header: "Rating", render: (v) => (v.rating ? `${v.rating} / 5` : "--") },
  { key: "status", header: "Status", render: (v) => <StatusBadge status={v.status} /> },
];

export function VendorsView({ canCreate, canUpdate }: { canCreate: boolean; canUpdate: boolean }) {
  const [editing, setEditing] = useState<{ row: Vendor; refresh: () => void } | null>(null);
  return (
    <>
      <RecordsView<Vendor>
        icon={Truck}
        title="Vendors"
        singular="Vendor"
        slug="vendors"
        columns={COLUMNS}
        fields={FIELDS}
        filters={[{ name: "status", label: "Status", options: STATUS }]}
        canCreate={canCreate}
        onRowClick={canUpdate ? (row, refresh) => setEditing({ row, refresh }) : undefined}
        mobileCard={(vendor, ctx, refresh) => (
          <VendorMobileCard vendor={vendor} ctx={ctx} onClick={() => canUpdate && setEditing({ row: vendor, refresh })} />
        )}
      />
      {editing && (
        <RecordFormDialog
          noAssignee
          title={`Edit ${editing.row.name}`}
          endpoint="/api/vendors"
          fields={FIELDS}
          record={editing.row}
          onClose={() => setEditing(null)}
          onSaved={editing.refresh}
        />
      )}
    </>
  );
}
