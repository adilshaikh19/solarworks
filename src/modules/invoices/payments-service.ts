import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { errors } from "@/core/errors";
import { assertCan } from "@/core/rbac/can";
import type { Actor } from "@/core/rbac/roles";
import { activityService } from "../activity/service";
import { findInvoice, mine } from "./access";
import { round2, statusAfterPayment } from "./calc";
import { invoices, payments } from "./schema";
import type { PaymentInput } from "./validators";

export const paymentsService = {
  async forInvoice(actor: Actor, invoiceId: string) {
    assertCan(actor, "payments", "read");
    await findInvoice(actor, invoiceId);
    return getDb()
      .select()
      .from(payments)
      .where(and(eq(payments.tenantId, actor.tenantId), eq(payments.invoiceId, invoiceId)))
      .orderBy(desc(payments.paymentDate), desc(payments.createdAt));
  },

  /** Records a payment and moves the invoice to partially paid / paid, in one transaction. */
  async record(actor: Actor, invoiceId: string, input: PaymentInput) {
    assertCan(actor, "payments", "create");
    await findInvoice(actor, invoiceId); // visibility, before taking the lock

    return getDb().transaction(async (tx) => {
      const [invoice] = await tx.select().from(invoices).where(mine(actor, invoiceId)).for("update");
      if (!invoice) throw errors.notFound("Invoice not found");
      if (invoice.status === "draft") throw errors.badRequest("Issue the invoice before recording a payment");
      if (invoice.status === "void") throw errors.badRequest("Cannot receive payment for a void invoice");

      const amount = round2(input.amount);
      if (amount > round2(invoice.balanceDue)) throw errors.badRequest("Payment is more than the balance due");

      const paymentDate = input.paymentDate ?? new Date().toISOString().slice(0, 10);
      const amountPaid = round2(invoice.amountPaid + amount);
      const [payment] = await tx
        .insert(payments)
        .values({
          tenantId: actor.tenantId, invoiceId, projectId: invoice.projectId, customerId: invoice.customerId,
          amount, paymentDate, method: input.method, reference: input.reference, notes: input.notes, receivedBy: actor.userId,
        })
        .returning();
      const status = statusAfterPayment({ status: invoice.status, dueDate: invoice.dueDate, grandTotal: invoice.grandTotal, amountPaid });
      const [updated] = await tx
        .update(invoices)
        .set({ amountPaid, balanceDue: round2(invoice.grandTotal - amountPaid), status, paidAt: status === "paid" ? new Date() : null })
        .where(mine(actor, invoiceId))
        .returning();
      await activityService.log(
        actor,
        { entityType: "project", entityId: invoice.projectId, kind: "updated", body: `Payment of ${amount} recorded against ${invoice.number}` },
        tx,
      );
      return { payment: payment!, invoice: updated! };
    });
  },
};
