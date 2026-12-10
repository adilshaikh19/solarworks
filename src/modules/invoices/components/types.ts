import type { Line } from "../calc";
import type { BillingSnapshot } from "../schema";

export type InvoiceRow = {
  id: string;
  number: string;
  projectId: string;
  projectName: string | null;
  customerId: string;
  type: string;
  status: string;
  issueDate: string;
  dueDate: string;
  items: Line[];
  subTotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  billing: BillingSnapshot;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PaymentRow = {
  id: string;
  amount: number;
  paymentDate: string;
  method: string;
  reference: string | null;
  notes: string | null;
};

export type Summary = { invoiced: number; collected: number; outstanding: number; receipts: number };
