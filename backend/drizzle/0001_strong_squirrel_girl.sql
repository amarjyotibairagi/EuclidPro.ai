CREATE TABLE "dev_login_accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"login_id" text NOT NULL,
	"password" text NOT NULL,
	"display_name" text NOT NULL,
	"role" text NOT NULL,
	"tenant_id" text,
	"user_id" text,
	"workspaces_json" text NOT NULL,
	"default_workspace" text NOT NULL,
	"default_page" text NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"created_at" text NOT NULL,
	CONSTRAINT "dev_login_accounts_login_id_unique" UNIQUE("login_id")
);
