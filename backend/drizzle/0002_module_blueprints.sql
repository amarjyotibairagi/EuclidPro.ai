CREATE TABLE "module_blueprints" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"created_by_user_id" text,
	"title" text NOT NULL,
	"input_json" text NOT NULL,
	"blueprint_json" text NOT NULL,
	"ai_provider" text NOT NULL,
	"ai_model" text NOT NULL,
	"status" text DEFAULT 'Generated' NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE INDEX "module_blueprints_tenant_idx" ON "module_blueprints" USING btree ("tenant_id");
--> statement-breakpoint
CREATE INDEX "module_blueprints_created_idx" ON "module_blueprints" USING btree ("created_at");
