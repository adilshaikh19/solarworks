ALTER TABLE "tenants" ADD COLUMN "capture_key_hash" text;--> statement-breakpoint
ALTER TABLE "tenants" ADD CONSTRAINT "tenants_capture_key_hash_unique" UNIQUE("capture_key_hash");