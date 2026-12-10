import type { LeadRow } from "./lead-config";

export type LeadStats = {
  total: number;
  pipelineValue: number;
  hotCount: number;
  siteVisitCount: number;
  wonCount: number;
};

/** Computes summary metrics for the visible/fetched leads set. */
export function computeLeadStats(rows: LeadRow[], total: number): LeadStats {
  let pipelineValue = 0;
  let hotCount = 0;
  let siteVisitCount = 0;
  let wonCount = 0;

  for (const l of rows) {
    const active = l.status !== "lost" && l.status !== "archived";
    if (active) pipelineValue += l.estimatedValue ?? 0;
    if (active && (l.priority === "urgent" || l.priority === "high")) hotCount++;
    if (l.status === "site-visit") siteVisitCount++;
    if (l.status === "won" || l.isConverted) wonCount++;
  }

  return { total, pipelineValue, hotCount, siteVisitCount, wonCount };
}

/** Formats a phone number into a WhatsApp deep link (defaults 10-digit numbers to +91). */
export function whatsappHref(phone?: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}`;
}

export function telHref(phone?: string | null): string | null {
  if (!phone) return null;
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned.length >= 7 ? `tel:${cleaned}` : null;
}
