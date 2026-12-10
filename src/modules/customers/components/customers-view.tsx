"use client";

import { MessageCircle, Phone, Users } from "lucide-react";
import type { Column } from "@/components/common/data-table";
import { telHref, whatsappHref } from "@/modules/leads/components/lead-stats";
import { contactColumns, location, updatedColumn } from "../../contacts/components/contact-columns";
import { RecordsView } from "../../contacts/components/records-view";
import type { ContactRow } from "../../contacts/types";
import { CUSTOMER_FIELDS, CUSTOMER_STATUS_OPTIONS } from "./customer-config";
import { CustomerMobileCard } from "./customer-mobile-card";

const COLUMNS: Column<ContactRow>[] = [
  ...contactColumns<ContactRow>("Customer Name & Contact"),
  { key: "location", header: "Location", render: (c) => <span className="text-slate-600">{location(c)}</span> },
  updatedColumn<ContactRow>(),
  {
    key: "actions",
    header: "",
    align: "right",
    render: (c) => {
      const tel = telHref(c.phone);
      const wa = whatsappHref(c.phone);
      return (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          {tel && (
            <a href={tel} aria-label={`Call ${c.name}`} className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900">
              <Phone className="h-3.5 w-3.5" />
            </a>
          )}
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${c.name}`} className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100">
              <MessageCircle className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      );
    },
  },
];

export function CustomersView({ canCreate, canDelete }: { canCreate: boolean; canDelete: boolean }) {
  return (
    <RecordsView<ContactRow>
      icon={Users}
      title="Customers"
      singular="Customer"
      slug="customers"
      columns={COLUMNS}
      fields={CUSTOMER_FIELDS}
      filters={[{ name: "status", label: "Statuses", options: CUSTOMER_STATUS_OPTIONS }]}
      canCreate={canCreate}
      canDelete={canDelete}
      mobileCard={(customer, ctx) => <CustomerMobileCard customer={customer} ctx={ctx} />}
    />
  );
}
