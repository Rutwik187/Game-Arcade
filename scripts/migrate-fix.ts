import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const sql = neon(process.env.DATABASE_URL!);

async function run() {
  console.log("Applying manual schema fixes...");
  try {
    // 1. Create Enums and Types
    await sql`CREATE TYPE "public"."pricing_type" AS ENUM('per_person', 'per_package', 'per_laps', 'per_minutes');`.catch(e => console.log("Ignore if exists:", e.message));
    await sql`ALTER TYPE "public"."activity_type" ADD VALUE 'vr_multiplayer';`.catch(e => console.log("Ignore if exists:", e.message));

    // 2. Create game_pricing
    await sql`CREATE TABLE IF NOT EXISTS "game_pricing" (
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
    );`.catch(e => console.log("Error creating game_pricing:", e.message));
    
    // 3. Drop tables
    await sql`DROP TABLE IF EXISTS "pricing" CASCADE;`.catch(e => console.log("Drop pricing:", e.message));
    await sql`DROP TABLE IF EXISTS "slot_blocks" CASCADE;`.catch(e => console.log("Drop slot_blocks:", e.message));
    await sql`DROP TABLE IF EXISTS "time_slots" CASCADE;`.catch(e => console.log("Drop time_slots:", e.message));

    // 4. Booking table changes
    await sql`DROP INDEX IF EXISTS "booking_slot_date_idx";`.catch(e => console.log("Drop index:", e.message));
    await sql`truncate table "bookings" cascade;`.catch(e => console.log("Truncating bookings", e.message));

    // Wait for the cascade drop FK before attempting to drop columns to prevent errors, though they should be gone
    await sql`ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "pricing_option_id" uuid NOT NULL;`.catch(e => console.log("Add col pricing_option_id:", e.message));
    await sql`ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "selected_option" text NOT NULL;`.catch(e => console.log("Add col selected_option:", e.message));
    await sql`ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "unit_price" numeric(10, 2) NOT NULL;`.catch(e => console.log("Add col unit_price:", e.message));
    
    // Attempting FK creation
    await sql`ALTER TABLE "game_pricing" ADD CONSTRAINT "game_pricing_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;`.catch(e => console.log("FK game_pricing:", e.message));
    await sql`ALTER TABLE "bookings" ADD CONSTRAINT "bookings_pricing_option_id_game_pricing_id_fk" FOREIGN KEY ("pricing_option_id") REFERENCES "public"."game_pricing"("id") ON DELETE no action ON UPDATE no action;`.catch(e => console.log("FK bookings:", e.message));

    await sql`CREATE INDEX IF NOT EXISTS "booking_pricing_date_idx" ON "bookings" USING btree ("pricing_option_id","booking_date");`.catch(e => console.log("Create index:", e.message));

    await sql`ALTER TABLE "bookings" DROP COLUMN IF EXISTS "time_slot_id";`.catch(e => console.log("Drop col time_slot_id:", e.message));
    await sql`ALTER TABLE "bookings" DROP COLUMN IF EXISTS "price_per_person";`.catch(e => console.log("Drop col price_per_person:", e.message));

    console.log("✅ Done.");
  } catch (error) {
    console.error("Critical error:", error);
  }
}

run();
