CREATE TYPE "public"."boq_status" AS ENUM('draft', 'review', 'approved', 'issued');--> statement-breakpoint
CREATE TABLE "boqs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"number" text NOT NULL,
	"project_id" uuid NOT NULL,
	"title" text DEFAULT 'Project BOQ' NOT NULL,
	"version" text DEFAULT 'v1.0' NOT NULL,
	"status" "boq_status" DEFAULT 'draft' NOT NULL,
	"revision_of" uuid,
	"items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"material_cost" numeric(14, 2) DEFAULT 0 NOT NULL,
	"wastage_cost" numeric(14, 2) DEFAULT 0 NOT NULL,
	"total_cost" numeric(14, 2) DEFAULT 0 NOT NULL,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "boqs" ADD CONSTRAINT "boqs_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boqs" ADD CONSTRAINT "boqs_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "boqs" ADD CONSTRAINT "boqs_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "boq_number_idx" ON "boqs" USING btree ("tenant_id","number");--> statement-breakpoint
CREATE INDEX "boq_project_idx" ON "boqs" USING btree ("project_id");