ALTER TABLE "service_requests" ALTER COLUMN "category" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "service_requests" ALTER COLUMN "category" SET DEFAULT 'Maintenance';--> statement-breakpoint
ALTER TABLE "service_requests" ALTER COLUMN "source" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "service_requests" ALTER COLUMN "source" SET DEFAULT 'Phone';--> statement-breakpoint
DROP TYPE "public"."service_category";--> statement-breakpoint
DROP TYPE "public"."service_source";