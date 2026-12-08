CREATE TYPE "waitlist_role" AS ENUM('resident', 'society_admin', 'service_provider', 'shop_owner');--> statement-breakpoint
CREATE TYPE "waitlist_status" AS ENUM('pending', 'contacted', 'converted', 'rejected');--> statement-breakpoint
CREATE TABLE "waitlist_submissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"role" "waitlist_role" NOT NULL,
	"full_name" varchar(120) NOT NULL,
	"email" varchar(255) NOT NULL,
	"phone" varchar(20) NOT NULL,
	"city" varchar(100) NOT NULL,
	"locality" varchar(150),
	"society_name" varchar(150),
	"society_size" integer,
	"designation" varchar(100),
	"service_business_name" varchar(150),
	"service_categories" text[],
	"service_areas" text[],
	"shop_name" varchar(150),
	"business_category" varchar(100),
	"message" text,
	"consent" boolean DEFAULT false NOT NULL,
	"status" "waitlist_status" DEFAULT 'pending'::"waitlist_status" NOT NULL,
	"admin_notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP TABLE "users";--> statement-breakpoint
CREATE INDEX "waitlist_role_idx" ON "waitlist_submissions" ("role");--> statement-breakpoint
CREATE INDEX "waitlist_status_idx" ON "waitlist_submissions" ("status");--> statement-breakpoint
CREATE INDEX "waitlist_created_at_idx" ON "waitlist_submissions" ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "waitlist_role_email_unique" ON "waitlist_submissions" ("role","email");--> statement-breakpoint
CREATE UNIQUE INDEX "waitlist_role_phone_unique" ON "waitlist_submissions" ("role","phone");