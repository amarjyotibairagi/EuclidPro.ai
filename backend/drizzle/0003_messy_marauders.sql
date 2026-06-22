CREATE TABLE "slide_blueprints" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"module_blueprint_id" text NOT NULL,
	"created_by_user_id" text,
	"status" text DEFAULT 'GENERATING' NOT NULL,
	"slides_json" text,
	"total_slide_count" integer,
	"rejection_notes" text,
	"ai_provider" text NOT NULL,
	"ai_model" text NOT NULL,
	"generation_count" integer DEFAULT 1 NOT NULL,
	"created_at" text NOT NULL,
	"updated_at" text NOT NULL
);
--> statement-breakpoint
CREATE INDEX "slide_blueprints_tenant_idx" ON "slide_blueprints" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "slide_blueprints_module_blueprint_idx" ON "slide_blueprints" USING btree ("module_blueprint_id");--> statement-breakpoint
CREATE INDEX "slide_blueprints_status_idx" ON "slide_blueprints" USING btree ("status");