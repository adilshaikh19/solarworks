ALTER TYPE "public"."entity_type" ADD VALUE 'survey';--> statement-breakpoint
ALTER TABLE "surveys" ADD COLUMN "shadow_free_area" double precision;--> statement-breakpoint
ALTER TABLE "surveys" ADD COLUMN "sanctioned_load" text;--> statement-breakpoint
ALTER TABLE "surveys" ADD COLUMN "cable_run_meters" double precision;--> statement-breakpoint
ALTER TABLE "surveys" ADD COLUMN "earthing_spot" text;--> statement-breakpoint
ALTER TABLE "surveys" ADD COLUMN "recommended_kw" double precision;--> statement-breakpoint
ALTER TABLE "surveys" ADD COLUMN "feasibility_status" text DEFAULT 'pending' NOT NULL;