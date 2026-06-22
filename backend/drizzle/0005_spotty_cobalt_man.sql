CREATE TABLE "slide_runtimes" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"slide_blueprint_id" text NOT NULL,
	"status" text DEFAULT 'GENERATING' NOT NULL,
	"slides_json" text,
	"failure_message" text,
	"runtime_version" text DEFAULT '1.0.0' NOT NULL,
	"generated_at" text,
	"generation_model" text,
	"created_at" text NOT NULL,
	"updated_at" text NOT NULL
);
--> statement-breakpoint
CREATE INDEX "slide_runtimes_tenant_idx" ON "slide_runtimes" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "slide_runtimes_blueprint_idx" ON "slide_runtimes" USING btree ("slide_blueprint_id");--> statement-breakpoint
CREATE INDEX "slide_runtimes_status_idx" ON "slide_runtimes" USING btree ("status");