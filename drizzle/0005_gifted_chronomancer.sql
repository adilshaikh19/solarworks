CREATE TYPE "public"."project_status" AS ENUM('planning', 'procurement', 'installation', 'completed', 'on_hold', 'archived');--> statement-breakpoint
ALTER TYPE "public"."entity_type" ADD VALUE 'project';--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"name" text NOT NULL,
	"customer_id" uuid NOT NULL,
	"assigned_to" uuid,
	"status" "project_status" DEFAULT 'planning' NOT NULL,
	"system_size" text,
	"contract_value" numeric(14, 2) DEFAULT 0 NOT NULL,
	"module_type" text,
	"start_date" date,
	"end_date" date,
	"system_type" text,
	"panel_brand" text,
	"panel_wattage" integer,
	"total_panels" integer,
	"inverter_brand" text,
	"inverter_capacity" numeric(14, 2),
	"discom_name" text,
	"consumer_number" text,
	"sanctioned_load" numeric(14, 2),
	"net_metering_status" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "projects_tenant_status_idx" ON "projects" USING btree ("tenant_id","status");--> statement-breakpoint
CREATE INDEX "projects_customer_idx" ON "projects" USING btree ("customer_id");