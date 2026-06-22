CREATE TABLE "assessment_templates" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"module_id" text,
	"pass_percentage" integer DEFAULT 80 NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_events" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text,
	"user_id" text,
	"actor_name" text NOT NULL,
	"action" text NOT NULL,
	"details" text NOT NULL,
	"category" text NOT NULL,
	"severity" text DEFAULT 'Info' NOT NULL,
	"timestamp" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certification_rules" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"validity_days" integer NOT NULL,
	"required_score" integer DEFAULT 80 NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "competencies" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"category" text NOT NULL,
	"level" text DEFAULT 'Core' NOT NULL,
	"status" text DEFAULT 'Active' NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "competency_mappings" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"job_role_id" text NOT NULL,
	"competency_id" text NOT NULL,
	"is_required" boolean DEFAULT true NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "compliance_records" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"user_id" text NOT NULL,
	"competency_id" text NOT NULL,
	"status" text NOT NULL,
	"last_assessed" text,
	"next_due" text,
	"score" integer,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "integration_configs" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"system_name" text NOT NULL,
	"type" text NOT NULL,
	"status" text DEFAULT 'Disconnected' NOT NULL,
	"sync_interval" text,
	"last_sync" text,
	"config_json" text,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "issued_certificates" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"user_id" text NOT NULL,
	"competency_id" text NOT NULL,
	"rule_id" text NOT NULL,
	"status" text DEFAULT 'Active' NOT NULL,
	"issue_date" text NOT NULL,
	"expiry_date" text NOT NULL,
	"revocation_reason" text,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "job_roles" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"code" text,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "module_questions" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"module_id" text NOT NULL,
	"question_text" text NOT NULL,
	"options_json" text NOT NULL,
	"correct_option_index" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "module_slides" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"module_id" text NOT NULL,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"order_index" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notification_records" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"user_id" text NOT NULL,
	"title" text NOT NULL,
	"message" text NOT NULL,
	"category" text NOT NULL,
	"priority" text DEFAULT 'Normal' NOT NULL,
	"status" text DEFAULT 'Unread' NOT NULL,
	"action_url" text,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notification_rules" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"trigger_type" text NOT NULL,
	"channel" text NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outbox_events" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text,
	"event_type" text NOT NULL,
	"payload_json" text NOT NULL,
	"status" text DEFAULT 'Pending' NOT NULL,
	"occurred_at" text NOT NULL,
	"processed_at" text
);
--> statement-breakpoint
CREATE TABLE "platform_users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"role" text NOT NULL,
	"status" text DEFAULT 'Active' NOT NULL,
	"created_at" text NOT NULL,
	CONSTRAINT "platform_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "report_runs" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"template_id" text NOT NULL,
	"name" text NOT NULL,
	"format" text NOT NULL,
	"status" text DEFAULT 'Completed' NOT NULL,
	"generated_at" text NOT NULL,
	"url" text,
	"filters_json" text
);
--> statement-breakpoint
CREATE TABLE "reviewers" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"name" text NOT NULL,
	"role" text NOT NULL,
	"active_assignments_count" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scheduled_assessments" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"template_id" text NOT NULL,
	"user_id" text NOT NULL,
	"reviewer_id" text,
	"scheduled_date" text NOT NULL,
	"status" text DEFAULT 'Scheduled' NOT NULL,
	"score" integer,
	"feedback" text,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sites" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"name" text NOT NULL,
	"location" text,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "teams" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tenant_settings" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"organization_name" text NOT NULL,
	"contact_email" text NOT NULL,
	"session_timeout_minutes" integer DEFAULT 30 NOT NULL,
	"require_mfa" boolean DEFAULT false NOT NULL,
	"password_complexity" text DEFAULT 'Medium' NOT NULL,
	"allowed_ip_ranges" text,
	"updated_at" text
);
--> statement-breakpoint
CREATE TABLE "tenants" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"industry" text NOT NULL,
	"slug" text NOT NULL,
	"status" text DEFAULT 'Onboarding' NOT NULL,
	"compliance_baseline_status" text DEFAULT 'None' NOT NULL,
	"created_at" text NOT NULL,
	"updated_at" text,
	CONSTRAINT "tenants_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "training_modules" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"category" text NOT NULL,
	"duration_minutes" integer DEFAULT 15 NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"employee_id" text NOT NULL,
	"status" text DEFAULT 'Active' NOT NULL,
	"role" text DEFAULT 'Learner' NOT NULL,
	"site_id" text,
	"job_role_id" text,
	"team_id" text,
	"work_area_id" text,
	"created_at" text NOT NULL,
	"updated_at" text
);
--> statement-breakpoint
CREATE TABLE "work_areas" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE INDEX "assessment_templates_tenant_idx" ON "assessment_templates" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "audit_events_tenant_idx" ON "audit_events" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "certification_rules_tenant_idx" ON "certification_rules" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "competencies_tenant_idx" ON "competencies" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "competency_mappings_tenant_idx" ON "competency_mappings" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "compliance_records_tenant_idx" ON "compliance_records" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "compliance_records_user_idx" ON "compliance_records" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "integration_configs_tenant_idx" ON "integration_configs" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "issued_certificates_tenant_idx" ON "issued_certificates" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "issued_certificates_user_idx" ON "issued_certificates" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "job_roles_tenant_idx" ON "job_roles" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "module_questions_tenant_idx" ON "module_questions" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "module_questions_module_idx" ON "module_questions" USING btree ("module_id");--> statement-breakpoint
CREATE INDEX "module_slides_tenant_idx" ON "module_slides" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "module_slides_module_idx" ON "module_slides" USING btree ("module_id");--> statement-breakpoint
CREATE INDEX "notification_records_tenant_idx" ON "notification_records" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "notification_records_user_idx" ON "notification_records" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "notification_rules_tenant_idx" ON "notification_rules" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "report_runs_tenant_idx" ON "report_runs" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "reviewers_tenant_idx" ON "reviewers" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "scheduled_assessments_tenant_idx" ON "scheduled_assessments" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "scheduled_assessments_user_idx" ON "scheduled_assessments" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sites_tenant_idx" ON "sites" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "teams_tenant_idx" ON "teams" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "tenant_settings_tenant_idx" ON "tenant_settings" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "training_modules_tenant_idx" ON "training_modules" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "training_modules_status_idx" ON "training_modules" USING btree ("status");--> statement-breakpoint
CREATE INDEX "users_tenant_idx" ON "users" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "users_status_idx" ON "users" USING btree ("status");--> statement-breakpoint
CREATE INDEX "work_areas_tenant_idx" ON "work_areas" USING btree ("tenant_id");