import { getEnv } from "./env";

/**
 * Outgoing email delivery for password resets and notifications.
 * Supports Resend (`RESEND_API_KEY`), any custom HTTP webhook (`MAIL_WEBHOOK_URL`),
 * or falls back to server console logging when no provider is configured locally.
 */
export async function sendMail(message: { to: string; subject: string; text: string }): Promise<void> {
  const env = getEnv();
  const from = env.MAIL_FROM || "SolarWorks <onboarding@resend.dev>";

  if (env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [message.to], subject: message.subject, text: message.text }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Email delivery failed (${res.status}): ${body}`);
    }
    return;
  }

  if (env.MAIL_WEBHOOK_URL) {
    const res = await fetch(env.MAIL_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from, ...message }),
    });
    if (!res.ok) throw new Error(`Mail webhook failed (${res.status})`);
    return;
  }

  console.info(`[mail] to=${message.to} subject="${message.subject}"\n${message.text}`);
}
