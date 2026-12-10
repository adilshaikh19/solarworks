ALTER TABLE "leads" ADD COLUMN "property_type" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "grid_type" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "monthly_bill" numeric(12, 2);--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "sanctioned_load" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "roof_type" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "subsidy_required" boolean;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "discom" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "consumer_number" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "next_follow_up_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "notes" text;