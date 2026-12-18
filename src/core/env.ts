import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.string().url().default("http://localhost:3000"),
  RESEND_API_KEY: z.string().optional(),
  MAIL_FROM: z.string().optional(),
  /** Set to `false` on your own self-hosted copy to turn off the hosted 7-day trial. */
  TRIAL_ENFORCED: z.enum(["true", "false"]).default("true"),
  MAIL_WEBHOOK_URL: z.string().url().optional().or(z.literal("")),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

/** Validated environment, parsed lazily so `next build` never needs a database. */
export function getEnv(): Env {
  cached ??= schema.parse(process.env);
  return cached;
}
