CREATE TABLE "profiles" (
	"user_id" text PRIMARY KEY NOT NULL,
	"github_login" text NOT NULL,
	"is_public" boolean DEFAULT false NOT NULL,
	"weekly_goal" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "profiles_github_login_idx" ON "profiles" USING btree (lower("github_login"));