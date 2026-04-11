CREATE TYPE "public"."pricing_type" AS ENUM('per_person', 'per_package', 'per_laps', 'per_minutes');--> statement-breakpoint
ALTER TYPE "public"."activity_type" ADD VALUE 'vr_multiplayer';--> statement-breakpoint
CREATE TABLE "game_pricing" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_id" uuid NOT NULL,
	"label" text NOT NULL,
	"pricing_type" "pricing_type" NOT NULL,
	"price" numeric(10, 2) NOT NULL,
	"quantity" integer,
	"duration_minutes" integer,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pricing" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "slot_blocks" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "time_slots" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "pricing" CASCADE;--> statement-breakpoint
DROP TABLE "slot_blocks" CASCADE;--> statement-breakpoint
DROP TABLE "time_slots" CASCADE;--> statement-breakpoint
ALTER TABLE "bookings" DROP CONSTRAINT "bookings_time_slot_id_time_slots_id_fk";
--> statement-breakpoint
DROP INDEX "booking_slot_date_idx";--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "pricing_option_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "selected_option" text NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "unit_price" numeric(10, 2) NOT NULL;--> statement-breakpoint
ALTER TABLE "game_pricing" ADD CONSTRAINT "game_pricing_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_pricing_option_id_game_pricing_id_fk" FOREIGN KEY ("pricing_option_id") REFERENCES "public"."game_pricing"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "booking_pricing_date_idx" ON "bookings" USING btree ("pricing_option_id","booking_date");--> statement-breakpoint
ALTER TABLE "bookings" DROP COLUMN "time_slot_id";--> statement-breakpoint
ALTER TABLE "bookings" DROP COLUMN "price_per_person";